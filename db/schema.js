const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text } = require("drizzle-orm/sqlite-core");

const TaskTable = sqliteTable("tasks", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    wbs: text("wbs").notNull(),
    name: text("name").notNull(),
    resume: text("resume"),
    parent: integer("parent_id").references(() => TaskTable.id)
});

module.exports = { TaskTable };