const db = require("../db");
const {
  projectTable,
  periodTable,
  stateTable,
  taskTable,
} = require("../db/schema");
const { eq, not } = require("drizzle-orm");
const { getState } = require("./StatesModel");

/**
 * Selected columns
 */
const projectFields = {
  id: projectTable.id,
  name: projectTable.name,
  resume: projectTable.resume,
  period_id: projectTable.period_id,
  periodStart: periodTable.start,
  periodEnd: periodTable.end,
  state_id: stateTable.id,
  stateName: stateTable.name,
  isFav: projectTable.isFav
};

// Create --------------------------------------------------------
async function insertProject(newProject) {
  // check if name is not null
  if (!newProject.name.trim().length){
      throw new Error("Name is null ! ");
  }

  // check if state is valid
  // -- Throw error if state is not valid (not null and not already in db)
  if (newProject.state_id && !( (await getState(newProject.state_id)).length) ) {
    throw new Error("Project state is not valid !");
  }
  
    const [period] = await db.insert(periodTable)
    .values({
      start: new Date(newProject.dateStart),
      end: new Date(newProject.dateEnd)
    })
    .returning({ id: periodTable.id });

    await db.insert(projectTable).values({
      name: newProject.name, 
      resume: newProject.resume,
      state_id: newProject.state,
      period_id: period.id,
      isFav: 0
    });
}

// Read --------------------------------------------------------
async function getAllProjects() {
    const projects = await 
      db.select(projectFields)
      .from(projectTable)
      .innerJoin(stateTable, eq(stateTable.id, projectTable.state_id))
      .innerJoin(periodTable, eq(periodTable.id, projectTable.period_id))
      .groupBy(projectTable.id);
    return projects;
}

async function getProject(req) {
    if (Number.isInteger(parseInt(req))) {
        const project = await 
          db.select(projectFields)
          .from(projectTable)
          .innerJoin(stateTable, eq(stateTable.id, projectTable.state_id))
          .innerJoin(periodTable, eq(periodTable.id, projectTable.period_id))
          .where(eq(projectTable.id, req))
          .groupBy(projectTable.id);
        return project;
    }
    else {
        throw new Error("Project id is not valid");
    }
}

async function getFavProjects() {
    const projects = await db.select(projectFields)
    .from(projectTable)
    .innerJoin(stateTable, eq(stateTable.id, projectTable.state_id))
    .innerJoin(periodTable, eq(periodTable.id, projectTable.period_id))
    .where( eq(projectTable.isFav, true) );
    return projects;
}

// Update --------------------------------------------------------

async function updateProject(id, data) {
  if (!data.name?.trim()) {
    throw new Error("Name is null ! ");
  }

  if (data.state && !(await getState(data.state)).length) {
    throw new Error("Project state is not valid !");
  }

  const start = new Date(data.dateStart);
  const end = new Date(data.dateEnd);
  if (isNaN(start) || isNaN(end) || end < start) {
    throw new Error("Project dates are not valid !");
  }

  const [project] = await db.select({ period_id: projectTable.period_id })
    .from(projectTable)
    .where(eq(projectTable.id, id));

  if (!project) {
    throw new Error("Project not found !");
  }

  await db.update(periodTable)
    .set({ start, end })
    .where(eq(periodTable.id, project.period_id));

  await db.update(projectTable)
    .set({ name: data.name.trim(), resume: data.resume, state_id: data.state })
    .where(eq(projectTable.id, id));
}

async function toggleFav(id) {
  await db.update(projectTable)
    .set({ isFav: not(projectTable.isFav) })
    .where(eq(projectTable.id, id));
}

// Delete --------------------------------------------------------

async function deleteProject(req) {

    await db.delete(projectTable)
        .where( eq(projectTable.id, req) )
}

const toInputDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
};

module.exports = {  insertProject, 
                    getAllProjects, 
                    getProject, 
                    getFavProjects,
                    updateProject, 
                    toggleFav,
                    toInputDate,
                    deleteProject };