const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text, check } = require("drizzle-orm/sqlite-core");

const taskTable = sqliteTable("TaskTable", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    WBS: text("WBS").notNull(),
    name: text("name").notNull(),
    resume: text("resume"),
    project_id: integer("project_id").references(() => projectTable.id, { onDelete: 'cascade' }),
    parent: integer("parent").references(() => taskTable.id,  { onDelete: 'cascade' }),
    state_id: integer("state_id").references(() => stateTable.id, { onDelete: 'cascade' }),
    period_id: integer("period_id").references(() => periodTable.id, { onDelete: 'cascade' })
});

const periodTable = sqliteTable("PeriodTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    start: integer("start", { mode: "timestamp" }).notNull(),
    end: integer("end", { mode: "timestamp" }).notNull()
},
(periodTable) => [
    check("date_start_check", sql`${periodTable.start} < ${periodTable.end}`),
]);


const labelTable = sqliteTable("LabelTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    color: text("color").notNull().default("#898989"),
});

const projectTable = sqliteTable("ProjectTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
    resume: text("resume"),
    state_id: integer("state_id").references(() => stateTable.id, { onDelete: 'cascade' }),
    isFav: integer("isFav", { mode: "boolean" }).notNull().default(false),
    period_id: integer("period_id").references(() => periodTable.id, { onDelete: 'cascade' })
});

const stateTable = sqliteTable("StateTable", {
    id: integer("id").primaryKey({ autoIncrement: true}),
    name: text("name").notNull(),
},
(stateTable) => [
    check("state_check_name", sql`${stateTable.name} IN ('planned', 'active', 'done')`),
]);

const labelizeTable = sqliteTable("LabelizeTable", {
    task_id: integer("task_id").references(() => taskTable.id,  { onDelete: 'cascade' }),
    label_id: integer("label_id").references(() => labelTable.id,  { onDelete: 'cascade' })
});

module.exports = { taskTable, periodTable, labelTable, projectTable, stateTable, labelizeTable};