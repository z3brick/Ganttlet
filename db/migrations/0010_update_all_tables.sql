CREATE TABLE `TaskTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`WBS` text NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`parent` integer,
	`state_id` integer,
	`period_id` integer,
	FOREIGN KEY (`parent`) REFERENCES `TaskTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`state_id`) REFERENCES `StateTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`period_id`) REFERENCES `PeriodTable`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `PeriodTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start` integer NOT NULL,
	CONSTRAINT "date_start_check" CHECK("PeriodTable"."start" < )
);
--> statement-breakpoint
CREATE TABLE `LabelTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`color` text DEFAULT '#898989' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ProjectTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`tasks` integer,
	`state_id` integer,
	`isFav` integer DEFAULT false NOT NULL,
	`period_id` integer,
	FOREIGN KEY (`tasks`) REFERENCES `TaskTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`state_id`) REFERENCES `StateTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`period_id`) REFERENCES `PeriodTable`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `StateTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT "state_check_name" CHECK("StateTable"."name" == "planned" or "active" or "done")
);
--> statement-breakpoint
CREATE TABLE `LabelizeTable` (
	`task_id` integer,
	`label_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `TaskTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`label_id`) REFERENCES `LabelTable`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
DROP TABLE `task`;--> statement-breakpoint
DROP TABLE `task_period`;--> statement-breakpoint
DROP TABLE `recur_task_period`;--> statement-breakpoint
DROP TABLE `label`;--> statement-breakpoint
DROP TABLE `project`;--> statement-breakpoint
DROP TABLE `state`;--> statement-breakpoint
DROP TABLE `labelize`;