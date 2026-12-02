// TODO ADD DATES
const db = require("../db");
const {
  projectTable,
} = require("../db/schema");
const { eq } = require("drizzle-orm");

// Create --------------------------------------------------------
async function insertProject(newProject) {
    // check if name is not null
    if (!newProject.name.trim().length){
        throw new Error("Name is null ! ");
    }

    // TODO check if period is valid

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

// Update --------------------------------------------------------
// TODO TEST IT
async function updateProject(req, newProject) {

    // update by id
    if (Number.isInteger(req)) {
        await db.update(projectTable)
            .set({ name: newProject.name, color: newProject.color })
            .where( eq(project.id, req) )
            .returning();
    }
    // update by name
    else {
        await db.update(projectTable)
            .set({ name: newProject.name, color: newProject.color })
            .where( eq(project.name, req) )
            .returning();
    }
}

// Delete --------------------------------------------------------
// TODO TEST IT
async function deleteProject(req) {

    // delete by id
    if (Number.isInteger(req)) {
        await db.delete(projectTable)
            .where( eq(project.id, req) )
            .returning();
    }
    // delete by name
    else {
        await db.delete(projectTable)
            .where( eq(project.name, req) )
            .returning();
    }
}

module.exports = {  insertProject, 
                    getAllProjects, 
                    getProject, 
                    updateProject, 
                    deleteProject };