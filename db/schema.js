const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text, check } = require("drizzle-orm/sqlite-core");

const taskTable = sqliteTable("taskTable", {
    id: integer("id").primaryKey().autoIncrement(true),
    WBS: text("WBS").notNull(),
    name: text("name").notNull(),
    resume: text("resume"),
    parent: integer("parent").references(() => taskTable.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelizeTable.label_id)
});

const periodTable = sqliteTable("periodTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull(),
    task_id: integer("task_id").references(() => taskTable.id,  { onDelete: 'cascade' }),
    project_id: integer("project_id").references(() => projectTable.id,  { onDelete: 'cascade' })
});


const labelTable = sqliteTable("labelTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    color: text("color").notNull().default("#898989"),
    task_id: integer("task_id").references(() => labelizeTable.task_id)
});

const projectTable = sqliteTable("projectTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    resume: text("resume"),
    tasks: integer("tasks").references(() => taskTable.id,  { onDelete: 'cascade' }),
    isFav: integer("isFav", { mode: "boolean" }).notNull().default(false),
});

const stateTable = sqliteTable("stateTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull().check("state_check_name", sql`${stateTable.name} == "planned" or "active" or "done"`),
    task_id: integer("task_id").references(() => taskTable.id,  { onDelete: 'cascade' }),
    project_id: integer("project_id").references(() => projectTable.id,  { onDelete: 'cascade' })
});

const labelizeTable = sqliteTable("labelizeTable", {
    task_id: integer("task_id").references(() => taskTable.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelTable.id,  { onDelete: 'cascade' })
});

module.exports = { taskTable, periodTable, labelTable, projectTable, stateTable, labelizeTable };