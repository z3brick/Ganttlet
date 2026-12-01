const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text } = require("drizzle-orm/sqlite-core");

const task = sqliteTable("task", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    WBS: text("WBS").notNull(),
    name: text("name").notNull(),
    resume: text("resume"),
    parent: integer("parent").references(() => task.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelize.label_id)
});

const taskPeriod = sqliteTable("task_period", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull(),
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' })
});

const recurTaskPeriod = sqliteTable("recur_task_period", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull(),
    delay: integer("delay").notNull(),
    repetitions: integer("repetitions").notNull(),
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' })
});

const label = sqliteTable("label", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    color: text("color").notNull().default("#898989"),
    task_id: integer("task_id").references(() => labelize.task_id)
});

const project = sqliteTable("project", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    resume: text("resume"),
    date_start: integer("date_start", { mode: "timestamp" }).notNull(),
    date_end: integer("date_end", { mode: "timestamp" }).notNull(),
    tasks: integer("tasks").references(() => task.id,  { onDelete: 'cascade' }),
    isFav: integer("isFav", { mode: "boolean" }).notNull().default(false),
});

const state = sqliteTable("state", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' }),
    project_id: integer("project_id").references(() => project.id,  { onDelete: 'cascade' })
});

const labelize = sqliteTable("labelize", {
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => label.id,  { onDelete: 'cascade' })
});

module.exports = { task, taskPeriod, recurTaskPeriod, label, project, state, labelize };