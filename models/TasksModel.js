// /tasks

// TODO ADD DATES
const db = require("../db");
const {
  task,
  project,
  label,
  state,
  taskLabel
} = require("../db/schema");
const { eq, isNull } = require("drizzle-orm");
const { alias } = require("drizzle-orm/sqlite-core");
const { getProject } = require("./ProjectsModel");
const { getLabel } = require("./LabelsModel");

// Utils --------------------------------------------------------

/**
 * Return string wbs from array v_wbs
 */
function writeWBS(v_wbs) {
  let str_wbs = "";

  for (let index = 0; index < v_wbs.length-1; index++) {
    str_wbs += v_wbs[index] + ".";
  }

  str_wbs += v_wbs.at(-1);

  return str_wbs;
}

/**
 * Return new str WBS from a str last wbs -> ++last WBS
 */
function calcWBS(lastWbs) {
  let v_wbs = lastWbs.split(".");

  v_wbs[v_wbs.length-1] = Number(v_wbs[v_wbs.length-1])+1;

  return writeWBS(v_wbs);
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
    byWbs.set(task.wbs, task);

    // WBS du parent attendu : "1.2.3" -> "1.2" (chaîne vide pour une racine)
    const parentWbs = task.wbs.split('.').slice(0, -1).join('.');
    const parent = byWbs.get(parentWbs);

    if (parent) {
      parent.childs.push(task);
    } else {
      roots.push(task);
    }
  }

  return roots;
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
  if (newTask.project && !( (await getProject(newTask.project)).length) ) {
    throw new Error("Task project is not valid !");
  }  

  // check if label is valid
  // -- Throw error if label is not valid (not null and not already in db)
  if (newTask.label && !( (await getLabel(newTask.label)).length) ) {
    throw new Error("Task label is not valid !");
  }

  // TODO check if period is valid

  // calculate WBS
  let wbs = "";
  let lastWbs = "";
  
  // TODO : check with group if we can add the int root to Task table, more efficient than parsing ? 
  let layer;
  if (newTask.parent) {
    layer = await getAllSubtasks(newTask.parent);
  } else {
    layer = await getAllSubtasks();
  }

  lastWbs = getLastTaskOfLayer(layer).wbs;

  // -- Set WBS
  wbs = calcWBS(lastWbs);

  await db.insert(task).values({
    name: newTask.name, 
    wbs: wbs,
    resume: newTask.resume,
    projectId: newTask.project,
    parentId: newTask.parent,
    labelId: newTask.label
  });
}

// Read --------------------------------------------------------

/**
  Works only with a selected project.

  Returns an array of tasks ordered by wbs.
*/
async function getAllTasks(projectId) {
  let tasks;
  // self join => needs to create an alias
  const parentTaskTable = alias(task, "parentTaskTable");

  if (projectId) {
    tasks = await 
      db.select({
        id: task.id,
        name: task.name,
        wbs: task.wbs,
        resume: task.resume,
        // TODO add period
        projectId: project.id,
        projectName: project.name,
        parentId: parentTaskTable.id,
        parentName: parentTaskTable.name,
        labelId: label.id,
        labelName: label.name,
        stateId: state.id,
        stateName: state.name
        })
      .from(task)
      //.innerJoin(period, eq(period.taskId, task.id))
      .innerJoin(project, eq(project.id, task.projectId))
      .leftJoin(parentTaskTable, eq(parentTaskTable.id, task.parentId))
      .leftJoin(taskLabel, eq(taskLabel.taskId, task.id))
      .leftJoin(label, eq(label.id, taskLabel.labelId))
      .innerJoin(state, eq(state.id, task.stateId))
      .where( eq(task.projectId, projectId) )
      .groupBy(task.id)
      .orderBy(task.wbs);
  }
  return arrangeTasks(tasks);
}

// TODO Add childs -> get all tasks puis récupérer dans l'arborescence
async function getTask(req) {
  let tasks;
  if (Number.isInteger(parseInt(req))) {
      tasks = await db.select().from(task).where(eq(task.id, req));
  }
  else {
      tasks = await db.select().from(task).where(eq(task.name, req));
  }
  return tasks;
}

/**
 * Get all substacks of parent
 * 
 * Parent : id, if null : root
 */
async function getAllSubtasks(parent) {
  if (parent) {
    const subtasks = await db.select().from(task)
                .where( eq( task.parentId, parent ) );
    
    return subtasks;
  }
  else {
    const subtasks = await db.select().from(task)
                  .where(isNull(task.parentId));
    return subtasks;
  }
}

/**
 * Get last task on wbs layer : array of tasks
 */
function getLastTaskOfLayer(layer) {
  // init lastTask to first element of layer array
  let lastTask = layer[0];
  let lastTaskIndex = Number(layer[0].wbs.split(".").at(-1));

  for (let i = 1; i < layer.length; i++) {
    const curTask = layer[i];
    const curTaskIndex = Number(curTask.wbs.split(".").at(-1)); 

    if (curTaskIndex > lastTaskIndex) {
      lastTask = curTask;
      lastTaskIndex = curTaskIndex;
    }
  }
  return lastTask;
}

// Update --------------------------------------------------------

// TODO TEST IT
async function updateTask(req, newTask) {
  // check if parent is valid
  // -- Throw error if parent is not valid (not null and not already in db)
  if (newTask.parent && !( (await getTask(newTask.parent)).length) ) {
    throw new Error("Task parent is not valid !");
  }

  // check if project is valid
  // -- Throw error if project is not valid (not null and not already in db)
  if (newTask.project && !( (await getProject(newTask.project)).length) ) {
    throw new Error("Task project is not valid !");
  }  

  // check if label is valid
  // -- Throw error if label is not valid (not null and not already in db)
  if (newTask.label && !( (await getLabel(newTask.label)).length) ) {
    throw new Error("Task label is not valid !");
  }

  // update by id
  if (Number.isInteger(req)) {
      await db.update(task)
          .set({ name: newTask.name, color: newTask.color })
          .where( eq(task.id, req) )
          .returning();
  }
  // update by name
  else {
      await db.update(task)
          .set({ name: newTask.name, color: newTask.color })
          .where( eq(task.name, req) )
          .returning();
  }
}

// Delete --------------------------------------------------------

// TODO TEST IT
async function deleteTask(req) {
  // delete by id
  if (Number.isInteger(req)) {
      await db.delete(task)
          .where( eq(task.id, req) )
          .returning();
  }
  // delete by name
  else {
      await db.delete(task)
          .where( eq(task.name, req) )
          .returning();
  }
}

module.exports = {  insertTask, 
                    getAllTasks, 
                    getTask,
                    getAllSubtasks,
                    updateTask, 
                    deleteTask };