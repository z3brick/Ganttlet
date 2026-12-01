const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text, check } = require("drizzle-orm/sqlite-core");

const taskTable = sqliteTable("TaskTable", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    WBS: text("WBS").notNull(),
    name: text("name").notNull(),
    resume: text("resume"),
    parent: integer("parent").references(() => taskTable.id,  { onDelete: 'cascade' }),
    state_id: integer("state_id").references(() => stateTable.id, { onDelete: 'cascade' }),
    period_id: integer("period_id").references(() => periodTable.id, { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelize.label_id)
});

const periodTable = sqliteTable("PeriodTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull(),
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' })
},
(periodTable) => [
    check("date_start_check", sql`${periodTable.start} < ${periodTable.end}`),
]);

const recurTaskPeriod = sqliteTable("recur_task_period", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull(),
    delay: integer("delay").notNull(),
    repetitions: integer("repetitions").notNull(),
    task_id: integer("task_id").references(() => task.id,  { onDelete: 'cascade' })
});

const labelTable = sqliteTable("LabelTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    color: text("color").notNull().default("#898989"),
});

const projectTable = sqliteTable("ProjectTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    resume: text("resume"),
    tasks: integer("tasks").references(() => taskTable.id,  { onDelete: 'cascade' }),
    state_id: integer("state_id").references(() => stateTable.id, { onDelete: 'cascade' }),
    isFav: integer("isFav", { mode: "boolean" }).notNull().default(false, { onDelete: 'cascade' }),
    period_id: integer("period_id").references(() => periodTable.id, { onDelete: 'cascade' }),
    date_start: integer("date_start", { mode: "timestamp" }).notNull(),
    date_end: integer("date_end", { mode: "timestamp" }).notNull(),
});

const stateTable = sqliteTable("StateTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
},
(periodTable) => [
    check("state_check_name", sql`${stateTable.name} == "planned" or "active" or "done"`),
]);

const labelizeTable = sqliteTable("LabelizeTable", {
    task_id: integer("task_id").references(() => taskTable.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelTable.id,  { onDelete: 'cascade' })
});

module.exports = { taskTable, periodTable, labelTable, projectTable, stateTable, labelizeTable };