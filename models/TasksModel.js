// /tasks

const db = require("../db");
const {
  taskTable,
  projectTable,
  labelTable,
  stateTable,
  labelizeTable,
  periodTable
} = require("../db/schema");
const { eq, and, isNull, like, inArray } = require("drizzle-orm");
const { alias } = require("drizzle-orm/sqlite-core");
const { getProject } = require("./ProjectsModel");
const { getState } = require("./StatesModel");

// alias which permits to make selfjoins
const parentTaskTable = alias(taskTable, "parentTaskTable");

// Utils --------------------------------------------------------

/**
 * Colonnes sélectionnées pour une tâche (partagées par toutes les lectures).
 */
const taskFields = {
  id: taskTable.id,
  name: taskTable.name,
  WBS: taskTable.WBS,
  resume: taskTable.resume,
  period_id: taskTable.period_id,
  periodStart: periodTable.start,
  periodEnd: periodTable.end,
  project_id: projectTable.id,
  projectName: projectTable.name,
  parent_id: parentTaskTable.id,
  parentName: parentTaskTable.name,
  label_id: labelTable.id,
  labelName: labelTable.name,
  state_id: stateTable.id,
  stateName: stateTable.name
};

/**
 * Requête de base (select + joins) pour lire des tâches.
 * Il reste à ajouter .where(...), .groupBy(...), .orderBy(...).
 */
function selectTasks() {
  return db.select(taskFields)
    .from(taskTable)
    .innerJoin(periodTable, eq(periodTable.id, taskTable.period_id))
    .innerJoin(projectTable, eq(projectTable.id, taskTable.project_id))
    .leftJoin(parentTaskTable, eq(parentTaskTable.id, taskTable.parent))
    .leftJoin(labelizeTable, eq(labelizeTable.task_id, taskTable.id))
    .leftJoin(labelTable, eq(labelTable.id, labelizeTable.label_id))
    .innerJoin(stateTable, eq(stateTable.id, taskTable.state_id));
}

/**
 * Organise un tableau ordonné de tâches en arborescence via leur WBS.
 * Fonctionne uniquement pour les tâches d'un seul projet.
 * Retourne le tableau des tâches racines, chacune avec ses `childs`.
 */
function arrangeTasks(tasks) {
  const byWbs = new Map(); // WBS -> tâche
  const roots = [];

  for (const task of tasks) {
    task.childs = [];
    byWbs.set(task.WBS, task);

    // WBS du parent attendu : "1.2.3" -> "1.2" (chaîne vide pour une racine)
    const parentWbs = task.WBS.split('.').slice(0, -1).join('.');
    const parent = byWbs.get(parentWbs);

    if (parent) {
      parent.childs.push(task);
    } else {
      roots.push(task);
    }
  }

  return roots;
}

/**
 * Calcule le prochain WBS libre dans une "couche" :
 * les enfants de `parentId` (ou les racines si null) d'un projet.
 *
 * Le dernier index est calculé numériquement (et non par tri de chaînes,
 * où "10" < "2"), et une couche vide donne "1" ou "<WBS parent>.1".
 */
async function getNextWbs(projectId, parentId) {
  let parentWbs = "";
  let layerCondition;

  if (parentId) {
    const parent = await getTask(parentId);
    parentWbs = parent[0].WBS;
    layerCondition = and(
      eq(taskTable.project_id, projectId),
      eq(taskTable.parent, parentId)
    );
  } else {
    layerCondition = and(
      eq(taskTable.project_id, projectId),
      isNull(taskTable.parent)
    );
  }

  const siblings = await db.select({ WBS: taskTable.WBS })
    .from(taskTable)
    .where(layerCondition);

  const lastIndex = siblings.reduce(
    (max, s) => Math.max(max, Number(s.WBS.split(".").at(-1))),
    0
  );

  return parentWbs ? `${parentWbs}.${lastIndex + 1}` : `${lastIndex + 1}`;
}

/**
 * Après le déplacement d'une tâche, réécrit le WBS (et éventuellement le
 * projet) de tous ses descendants : l'ancien préfixe est remplacé par le nouveau.
 */
async function rewriteDescendants(oldProjectId, oldWbs, newWbs, newProjectId) {
  const descendants = await db.select({ id: taskTable.id, WBS: taskTable.WBS })
    .from(taskTable)
    .where(and(
      eq(taskTable.project_id, oldProjectId),
      like(taskTable.WBS, `${oldWbs}.%`)
    ));

  for (const d of descendants) {
    await db.update(taskTable)
      .set({
        WBS: newWbs + d.WBS.slice(oldWbs.length),
        project_id: newProjectId
      })
      .where(eq(taskTable.id, d.id));
  }
}

/**
 * Transforme l'arborescence en liste à plat (parent puis sous-tâches),
 * triée numériquement par WBS ("2" avant "10").
 */
function flattenTasks(tasks) {
  return [...tasks]
    .sort((a, b) => a.WBS.localeCompare(b.WBS, undefined, { numeric: true }))
    .flatMap((task) => [task, ...flattenTasks(task.childs ?? [])]);
}

/**
 * Lit les dates du formulaire. La base impose start < end.
 */
function parseDates(data) {
  const start = new Date(data.dateStart);
  const end = new Date(data.dateEnd);

  if (isNaN(start) || isNaN(end) || start >= end) {
    throw new Error("Task dates are not valid ! (end must be after start)");
  }

  return { start, end };
}

// Labels --------------------------------------------------------

/** Tous les labels existants. */
async function getAllLabels() {
  return db.select().from(labelTable).orderBy(labelTable.name);
}

/**
 * Lit les labels cochés dans le formulaire (chaîne, tableau ou absent).
 * Retourne undefined si le champ est absent, sinon un tableau d'ids valides.
 */
async function parseLabelIds(value) {
  if (value === undefined) return undefined;

  const ids = [...new Set([].concat(value).filter((v) => v !== "").map(Number))];
  if (!ids.length) return [];

  const found = ids.every(Number.isInteger)
    ? await db.select({ id: labelTable.id }).from(labelTable).where(inArray(labelTable.id, ids))
    : [];

  if (found.length !== ids.length) {
    throw new Error("Task label is not valid !");
  }

  return ids;
}

/** Remplace les labels d'une tâche. */
async function setTaskLabels(taskId, labelIds) {
  await db.delete(labelizeTable).where(eq(labelizeTable.task_id, taskId));

  if (labelIds.length) {
    await db.insert(labelizeTable)
      .values(labelIds.map((label_id) => ({ task_id: taskId, label_id })));
  }
}

/** Ajoute à chaque tâche son tableau `labels`. */
async function addLabels(tasks) {
  if (!tasks.length) return tasks;

  const rows = await db.select({
      task_id: labelizeTable.task_id,
      id: labelTable.id,
      name: labelTable.name,
      color: labelTable.color
    })
    .from(labelizeTable)
    .innerJoin(labelTable, eq(labelTable.id, labelizeTable.label_id))
    .where(inArray(labelizeTable.task_id, tasks.map((t) => t.id)))
    .orderBy(labelTable.name);

  for (const task of tasks) {
    task.labels = rows.filter((r) => r.task_id === task.id);
  }

  return tasks;
}

// Create --------------------------------------------------------

async function insertTask(newTask) {
  // check if name is not empty
  if (!newTask.name.trim().length){
      throw new Error("Task name is empty !");
  }

  // check if parent is valid
  // -- Throw error if parent is not valid (not null and not already in db)
  if (newTask.parent && !( (await getTask(newTask.parent)).length) ) {
    throw new Error("Task parent is not valid !");
  }

  // check if project is valid
  // -- Throw error if project is not valid (not null and not already in db)
  if (newTask.project_id && !( (await getProject(newTask.project_id)).length) ) {
    throw new Error("Task project is not valid !");
  }

  // check if labels are valid
  const labelIds = await parseLabelIds(newTask.label_ids);

  // check if state is valid
  // -- Throw error if state is not valid (not null and not already in db)
  if (newTask.state_id && !( (await getState(newTask.state_id)).length) ) {
    throw new Error("Task state is not valid !");
  }

  const dates = parseDates(newTask);

  // calculate WBS
  const wbs = await getNextWbs(
    parseInt(newTask.project_id),
    newTask.parent ? parseInt(newTask.parent) : null
  );

  // create the period first, to get its id
  const [period] = await db.insert(periodTable)
    .values(dates)
    .returning({ id: periodTable.id });

  const [task] = await db.insert(taskTable).values({
    WBS: wbs,
    name: newTask.name,
    resume: newTask.resume,
    project_id: newTask.project_id,
    parent: newTask.parent ? parseInt(newTask.parent) : null,
    state_id: newTask.state_id,
    period_id: period.id
  }).returning({ id: taskTable.id });

  if (labelIds) {
    await setTaskLabels(task.id, labelIds);
  }
}

// Read --------------------------------------------------------

/**
  Works only with a selected project.

  Returns an array of tasks ordered by wbs.
*/
async function getAllTasks(projectId) {
  if (!projectId) {
    return [];
  }

  const tasks = await selectTasks()
    .where( eq(taskTable.project_id, projectId) )
    .groupBy(taskTable.id)
    .orderBy(taskTable.WBS);

  return arrangeTasks(await addLabels(tasks));
}

// TODO Add childs -> get all tasks puis récupérer dans l'arborescence
async function getTask(req) {
  if (!Number.isInteger(parseInt(req))) {
    throw new Error("Task id is not valid");
  }
  const tasks = await selectTasks()
    .where( eq(taskTable.id, parseInt(req)) )
    .groupBy(taskTable.id);
  return addLabels(tasks);
}

/**
 * Get all substacks of parent
 *
 * Parent : id, if null : root
 */
async function getAllSubtasks(parent) {
  if (parent) {
    const subtasks = await selectTasks()
      .where( eq( taskTable.parent, parent ) )
      .orderBy( taskTable.WBS );
    return arrangeTasks(subtasks);
  }

  const subtasks = await selectTasks()
    .where( isNull( taskTable.parent ) )
    .orderBy( taskTable.WBS );

  return arrangeTasks(subtasks);
}

// Update --------------------------------------------------------

async function updateTask(id, newTask) {
  id = parseInt(id);
 
  // check if name is not empty
  if (!newTask.name.trim().length){
      throw new Error("Task name is empty !");
  }
 
  // check that the task exists
  const [oldTask] = await getTask(id);
  if (!oldTask) {
    throw new Error("Task is not valid !");
  }
 
  // check if parent is valid
  // -- Throw error if parent is not valid (not null and not already in db)
  if (newTask.parent && !( (await getTask(parseInt(newTask.parent))).length) ) {
    throw new Error("Task parent is not valid !");
  }
 
  // check if project is valid
  // -- Throw error if project is not valid (not null and not already in db)
  if (newTask.project_id && !( (await getProject(parseInt(newTask.project_id))).length ) ) {
    throw new Error("Task project is not valid !");
  }
 
  // check if labels are valid
  const labelIds = await parseLabelIds(newTask.label_ids);
 
  // check if state is valid
  // -- Throw error if state is not valid (not null and not already in db)
  if (newTask.state_id && !( ( await getState(parseInt(newTask.state_id))).length ) ) {
    throw new Error("Task state is not valid !");
  }
 
  // Valeurs normalisées (le formulaire envoie des chaînes)
  const newParent  = newTask.parent ? parseInt(newTask.parent) : null;
  const newProject = newTask.project_id ? parseInt(newTask.project_id) : oldTask.project_id;
  const oldParent  = oldTask.parent_id ?? null;
  const oldProject = oldTask.project_id;
  const oldWbs     = oldTask.WBS;
 
  // A task can't be its own parent, nor a child of one of its descendants
  if (newParent) {
    const [parent] = await getTask(newParent);
 
    if (newParent === id || parent.WBS.startsWith(oldWbs + ".")) {
      throw new Error("Task parent can't be the task itself or one of its subtasks !");
    }
    if (parent.project_id !== newProject) {
      throw new Error("Task parent must belong to the same project !");
    }
  }
 
  const newState  = newTask.state_id  ? parseInt(newTask.state_id)  : oldTask.state_id;
  const dates = parseDates(newTask);
 
  // Only keep what really changed
  const changes = {};
 
  if (newTask.name !== oldTask.name) {
    changes.name = newTask.name;
  }
 
  // null and "" are considered equal (an empty form field)
  if (newTask.resume !== undefined && (newTask.resume ?? "") !== (oldTask.resume ?? "")) {
    changes.resume = newTask.resume;
  }
 
  if (newState !== oldTask.state_id) {
    changes.state_id = newState;
  }
 
  // calculate WBS : only if the task changes layer (parent or project)
  const hasMoved = newParent !== oldParent || newProject !== oldProject;
  let wbs = oldWbs;
 
  if (hasMoved) {
    wbs = await getNextWbs(newProject, newParent);
 
    changes.WBS = wbs;
    changes.project_id = newProject;
    changes.parent = newParent;
  }
 
  // the dates are stored in the period table
  await db.update(periodTable)
    .set(dates)
    .where( eq(periodTable.id, oldTask.period_id) );

  if (labelIds) {
    await setTaskLabels(id, labelIds);
  }

  // nothing changed : no query
  if (Object.keys(changes).length > 0) {
    await db.update(taskTable)
          .set(changes)
          .where( eq(taskTable.id, id) );
  }
 
  // the whole subtree follows its moved parent
  if (hasMoved) {
    await rewriteDescendants(oldProject, oldWbs, wbs, newProject);
  }
 
  return newProject;
}

// Delete --------------------------------------------------------

/**
 * Delete by id
 */
async function deleteTask(id) {
  // get proj
  const task = await getTask(id);

  // delete by id
  await db.delete(taskTable).where( eq(taskTable.id, id) )

  return task[0].project_id;
}

module.exports = {  insertTask,
                    getAllTasks,
                    getTask,
                    getAllSubtasks,
                    flattenTasks,
                    getAllLabels,
                    updateTask,
                    deleteTask };