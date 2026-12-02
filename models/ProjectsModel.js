// TODO ADD DATES
const db = require("../db");
const {
  projectTable,
} = require("../db/schema");
const { eq } = require("drizzle-orm");
const { getState } = require("./StatesModel");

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

    await db.insert(projectTable).values({
      name: newProject.name, 
      resume: newProject.resume,
      state_id: newProject.state_id,
      period_id: newProject.period_id,
      isFav: newProject.isFav
    });
}

// Read --------------------------------------------------------
async function getAllProjects() {
    const projects = await db.select().from(projectTable);
    return projects;
}

async function getProject(req) {
    if (Number.isInteger(parseInt(req))) {
        const project = await db.select().from(projectTable).where(eq(projectTable.id, req));
        return project;
    }
    else {
        throw new Error("Project id is not valid");
    }
}

async function getFavProjects() {
    const projects = await db.select().from(projectTable).where( eq(projectTable.isFav, true) );
    return projects;
}

// Update --------------------------------------------------------
// TODO TEST IT
async function updateProject(req, newProject) {
  // check if name is not null
  if (!newProject.name.trim().length){
      throw new Error("Name is null ! ");
  }

  // check if state is valid
  // -- Throw error if state is not valid (not null and not already in db)
  if (newProject.state_id && !( (await getState(newProject.state_id)).length) ) {
    throw new Error("Project state is not valid !");
  }

    await db.update(projectTable)
            .set({
            name: newProject.name, 
            resume: newProject.resume,
            state_id: newProject.state_id,
            period_id: newProject.period_id,
            isFav: newProject.isFav
            })
            .where(eq(projectTable.id, req));
}

// Delete --------------------------------------------------------
// TODO TEST IT
async function deleteProject(req) {

    await db.delete(projectTable)
        .where( eq(projectTable.id, req) )
}

module.exports = {  insertProject, 
                    getAllProjects, 
                    getProject, 
                    getFavProjects,
                    updateProject, 
                    deleteProject };