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
    await db.update(labelTable)
        .set({ name: newLabel.name, color: newLabel.color })
        .where( eq(labelTable.id, req) )
}

// Delete --------------------------------------------------------
// TODO TEST IT
async function deleteLabel(req) {
    await db.delete(labelTable)
        .where( eq(labelTable.id, req) )
}

module.exports = {  insertLabel, 
                    getAllLabels, 
                    getLabel, 
                    updateLabel, 
                    deleteLabel };