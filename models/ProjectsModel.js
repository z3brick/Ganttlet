// TODO ADD DATES
const db = require("../db");
const {
  project,
} = require("../db/schema");
const { eq } = require("drizzle-orm");

// Create --------------------------------------------------------
async function insertProject(newProject) {
    // check if name is not null
    if (!newProject.name.trim().length){
        throw new Error("Name is null ! ");
    }

    // TODO check if period is valid

    await db.insert(project).values({
      name: newProject.name, 
      resume: newProject.resume,
      stateId: newProject.state,
      dateStart: newProject.dateStart,
      dateEnd: newProject.dateEnd,
      isFav: newProject.isFav
    });
}

// Read --------------------------------------------------------
async function getAllProjects() {
    const projects = await db.select().from(project);
    return projects;
}

async function getProject(req) {
    let projects;
    if (Number.isInteger(parseInt(req))) {
        projects = await db.select().from(project).where(eq(project.id, req));
    }
    else {
        projects = await db.select().from(project).where(eq(project.name, req));
    }
    return projects;
}

// Update --------------------------------------------------------
// TODO TEST IT
async function updateProject(req, newProject) {

    // update by id
    if (Number.isInteger(req)) {
        await db.update(project)
            .set({ name: newProject.name, color: newProject.color })
            .where( eq(project.id, req) )
            .returning();
    }
    // update by name
    else {
        await db.update(project)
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
        await db.delete(project)
            .where( eq(project.id, req) )
            .returning();
    }
    // delete by name
    else {
        await db.delete(project)
            .where( eq(project.name, req) )
            .returning();
    }
}

module.exports = {  insertProject, 
                    getAllProjects, 
                    getProject, 
                    updateProject, 
                    deleteProject };