const db = require("../db");
const {
  labelTable,
} = require("../db/schema");
const { eq } = require("drizzle-orm");

// Create --------------------------------------------------------
async function insertLabel(newLabel) {
    // check if name is not null
    if (!newLabel.name.trim().length){
        throw new Error("Name is null ! ");
    }
    // check if color is valid
    let Reg_Exp = /(^#[0-9A-F]{6}$)|(^#[0-9A-F]{3}$)/i;

    if (!Reg_Exp.test(newLabel.color)) {
        throw new Error("Color not supported by CSS !");
    }
    await db.insert(labelTable).values({name: newLabel.name, color: newLabel.color});
}

// Read --------------------------------------------------------
async function getAllLabels() {
    const labels = await db.select().from(labelTable);
    return labels;
}

async function getLabel(req) {
    let label;
    if (Number.isInteger(parseInt(req))) {
        label = await db.select().from(labelTable).where(eq(labelTable.id, req));
    }
    else {
        label = await db.select().from(labelTable).where(eq(labelTable.name, req));
    }
    return label;
}

// Update --------------------------------------------------------
// TODO TEST IT
async function updateLabel(req, newLabel) {

    // update by id
    if (Number.isInteger(req)) {
        await db.update(labelTable)
            .set({ name: newLabel.name, color: newLabel.color })
            .where( eq(labelTable.id, req) )
            .returning();
    }
    // update by name
    else {
        await db.update(labelTable)
            .set({ name: newLabel.name, color: newLabel.color })
            .where( eq(labelTable.name, req) )
            .returning();
    }
}

// Delete --------------------------------------------------------
// TODO TEST IT
async function deleteLabel(req) {

    // delete by id
    if (Number.isInteger(req)) {
        await db.delete(labelTable)
            .where( eq(labelTable.id, req) )
            .returning();
    }
    // delete by name
    else {
        await db.delete(labelTable)
            .where( eq(labelTable.name, req) )
            .returning();
    }
}

module.exports = {  insertLabel, 
                    getAllLabels, 
                    getLabel, 
                    updateLabel, 
                    deleteLabel };