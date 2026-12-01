PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_task` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`WBS` text NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`parent` integer,
	`label_id` integer,
	FOREIGN KEY (`parent`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`label_id`) REFERENCES `labelize`(`label_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_task`("id", "WBS", "name", "resume", "parent", "label_id") SELECT "id", "WBS", "name", "resume", "parent", "label_id" FROM `task`;--> statement-breakpoint
DROP TABLE `task`;--> statement-breakpoint
ALTER TABLE `__new_task` RENAME TO `task`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_task_period` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start` integer NOT NULL,
	`end` integer NOT NULL,
	`task_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_task_period`("id", "start", "end", "task_id") SELECT "id", "start", "end", "task_id" FROM `task_period`;--> statement-breakpoint
DROP TABLE `task_period`;--> statement-breakpoint
ALTER TABLE `__new_task_period` RENAME TO `task_period`;--> statement-breakpoint
CREATE TABLE `__new_recur_task_period` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start` integer NOT NULL,
	`end` integer NOT NULL,
	`delay` integer NOT NULL,
	`repetitions` integer NOT NULL,
	`task_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_recur_task_period`("id", "start", "end", "delay", "repetitions", "task_id") SELECT "id", "start", "end", "delay", "repetitions", "task_id" FROM `recur_task_period`;--> statement-breakpoint
DROP TABLE `recur_task_period`;--> statement-breakpoint
ALTER TABLE `__new_recur_task_period` RENAME TO `recur_task_period`;--> statement-breakpoint
CREATE TABLE `__new_project` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`date_start` integer NOT NULL,
	`date_end` integer NOT NULL,
	`tasks` integer,
	`isFav` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`tasks`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_project`("id", "name", "resume", "date_start", "date_end", "tasks", "isFav") SELECT "id", "name", "resume", "date_start", "date_end", "tasks", "isFav" FROM `project`;--> statement-breakpoint
DROP TABLE `project`;--> statement-breakpoint
ALTER TABLE `__new_project` RENAME TO `project`;--> statement-breakpoint
CREATE TABLE `__new_state` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`task_id` integer,
	`project_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `project`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_state`("id", "name", "task_id", "project_id") SELECT "id", "name", "task_id", "project_id" FROM `state`;--> statement-breakpoint
DROP TABLE `state`;--> statement-breakpoint
ALTER TABLE `__new_state` RENAME TO `state`;--> statement-breakpoint
CREATE TABLE `__new_labelize` (
	`task_id` integer,
	`label_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`label_id`) REFERENCES `label`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_labelize`("task_id", "label_id") SELECT "task_id", "label_id" FROM `labelize`;--> statement-breakpoint
DROP TABLE `labelize`;--> statement-breakpoint
ALTER TABLE `__new_labelize` RENAME TO `labelize`;