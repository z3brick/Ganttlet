const { sql } = require("drizzle-orm");
const { sqliteTable, integer, text, index, primaryKey } = require("drizzle-orm/sqlite-core");

// ---------- Entités simples ----------

const state = sqliteTable("state", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
});

const label = sqliteTable("label", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  color: text("color"),
});

const project = sqliteTable("project", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  resume: text("resume"),
  state: text("state"),
  dateStart: integer("date_start", { mode: "timestamp" }),
  dateEnd: integer("date_end", { mode: "timestamp" }),
  isFav: integer("is_fav", { mode: "boolean" }).notNull().default(false),
});

// ---------- Task ----------

const task = sqliteTable(
  "task",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    wbs: text("wbs"),
    name: text("name").notNull(),
    resume: text("resume"),

    // Possess (1,1) : une tâche appartient à exactement un projet
    projectId: integer("project_id")
      .notNull()
      .references(() => project.id, { 
        onDelete: "cascade" 
    }),

    // HasState (1,1) : une tâche a exactement un état
    stateId: integer("state_id")
      .notNull()
      .references(() => state.id),

    // IsParent (0,1) : auto-référence
    parentId: integer("parent_id").references(() => task.id, {
      onDelete: "cascade",
    }),
  },
  (t) => [
    index("task_project_idx").on(t.projectId),
    index("task_parent_idx").on(t.parentId),
  ]
);

// ---------- Périodes ----------

// Programs (1,1)-(0,n) : une tâche a plusieurs périodes
const taskPeriod = sqliteTable("task_period", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  start: integer("start", { mode: "timestamp" }).notNull(),
  end: integer("end", { mode: "timestamp" }).notNull(),
  taskId: integer("task_id")
    .notNull()
    .references(() => task.id, { onDelete: "cascade" }),
});

// Reccurs (1,1)-(0,1) : une tâche a au plus une récurrence -> unique
const recurTaskPeriod = sqliteTable("recur_task_period", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  start: integer("start", { mode: "timestamp" }).notNull(),
  end: integer("end", { mode: "timestamp" }),
  delay: integer("delay").notNull(),
  repetitions: integer("repetitions"),
  taskId: integer("task_id")
    .notNull()
    .unique()
    .references(() => task.id, { onDelete: "cascade" }),
});

// ---------- Labelize (0,n)-(0,n) : table de jointure ----------

const taskLabel = sqliteTable(
  "task_label",
  {
    taskId: integer("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    labelId: integer("label_id")
      .notNull()
      .references(() => label.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.labelId] })]
);

module.exports = {state, label, project, task, taskPeriod, recurTaskPeriod, taskLabel };

// ---------- Relations (pour l'API de requêtes relationnelles) ----------
/*
export const projectRelations = relations(project, ({ many }) => ({
  tasks: many(task),
}));

export const stateRelations = relations(state, ({ many }) => ({
  tasks: many(task),
}));

export const labelRelations = relations(label, ({ many }) => ({
  taskLabels: many(taskLabel),
}));

export const taskRelations = relations(task, ({ one, many }) => ({
  project: one(project, { fields: [task.projectId], references: [project.id] }),
  state: one(state, { fields: [task.stateId], references: [state.id] }),
  parent: one(task, {
    fields: [task.parentId],
    references: [task.id],
    relationName: "parent_children",
  }),
  children: many(task, { relationName: "parent_children" }),
  periods: many(taskPeriod),
  recurrence: one(recurTaskPeriod),
  taskLabels: many(taskLabel),
}));

export const taskPeriodRelations = relations(taskPeriod, ({ one }) => ({
  task: one(task, { fields: [taskPeriod.taskId], references: [task.id] }),
}));

export const recurTaskPeriodRelations = relations(recurTaskPeriod, ({ one }) => ({
  task: one(task, { fields: [recurTaskPeriod.taskId], references: [task.id] }),
}));

export const taskLabelRelations = relations(taskLabel, ({ one }) => ({
  task: one(task, { fields: [taskLabel.taskId], references: [task.id] }),
  label: one(label, { fields: [taskLabel.labelId], references: [label.id] }),
}));*/