const db = require("../db");
const {
  periodTable,
} = require("../db/schema");
const { eq } = require("drizzle-orm");

// ------------------------------------------------------- Periods -------------------------------------------------------

// Create --------------------------------------------------------
async function insertPeriod(newPeriod) {
    // check if period is valid
    if (newPeriod.start >= newPeriod.end) {
        throw new Error("Period dates are not valid !");
    }
    
    await db.insert(periodTable).values({start: newPeriod.start, end: newPeriod.end});
}

// Read --------------------------------------------------------
async function getPeriod(req) {
    let period;
    if (Number.isInteger(parseInt(req))) {
        period = await db.select().from(periodTable).where(eq(period.id, req));
        return period;
    }
    else {
        throw new Error("Period id is not valid");
    }
}

// Update --------------------------------------------------------
// TODO TEST IT
async function updatePeriod(req, newPeriod) {
    // check if new dates are valid
    if (newPeriod.start >= newPeriod.end) {
        throw new Error("Period dates are not valid !");
    }

    // update by id
    if (Number.isInteger(req)) {
        await db.update(periodTable)
            .set({ start: newPeriod.start, end: newPeriod.end })
            .where( eq(period.id, req) )
            .returning();
    }
}

// Delete --------------------------------------------------------
// TODO TEST IT
async function deletePeriod(req) {
    // delete by id
    if (Number.isInteger(req)) {
        await db.delete(periodTable)
            .where( eq(period.id, req) )
            .returning();
    }
}

module.exports = {  insertPeriod, 
                    getPeriod, 
                    getPeriodOfProject, 
                    getPeriodOfTask,
                    updatePeriod, 
                    deletePeriod };