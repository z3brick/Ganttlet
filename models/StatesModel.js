const db = require("../db");
const {
  stateTable,
} = require("../db/schema");
const { eq } = require("drizzle-orm");

// Create --------------------------------------------------------
async function insertState(newState) {
    // check if name is not null
    if (!newState.name.trim().length){
        throw new Error("Name is null ! ");
    }
    await db.insert(stateTable).values({name: newState.name});
}

// Read --------------------------------------------------------
async function getAllStates() {
    const states = await db.select().from(stateTable);
    return states;
}

async function getState(req) {
    let state;
    if (Number.isInteger(parseInt(req))) {
        state = await db.select().from(stateTable).where(eq(stateTable.id, req));
    }
    else {
        throw new Error("State id is not valid");
    }
    return state;
}

// Update --------------------------------------------------------

async function updateState(req, newState) {
    // update by id
    if (Number.isInteger(parseInt(req))) {
        await db.update(stateTable)
            .set({ name: newState.name, color: newState.color })
            .where( eq(stateTable.id, req) )
            .returning();
    }
    else {
        throw new Error("State id is not valid");
    }
}

// Delete --------------------------------------------------------

async function deleteState(req) {
    // delete by id
    if (Number.isInteger(parseInt(req))) {
        await db.delete(stateTable)
            .where( eq(stateTable.id, req) )
            .returning();
    }
    else {
        throw new Error("State id is not valid");
    }
}

module.exports = {  insertState, 
                    getAllStates, 
                    getState, 
                    updateState, 
                    deleteState };