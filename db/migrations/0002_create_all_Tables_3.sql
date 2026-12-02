PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_ProjectTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`state_id` integer,
	`isFav` integer DEFAULT false NOT NULL,
	`period_id` integer,
	FOREIGN KEY (`state_id`) REFERENCES `StateTable`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`period_id`) REFERENCES `PeriodTable`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_ProjectTable`("id", "name", "resume", "state_id", "isFav", "period_id") SELECT "id", "name", "resume", "state_id", "isFav", "period_id" FROM `ProjectTable`;--> statement-breakpoint
DROP TABLE `ProjectTable`;--> statement-breakpoint
ALTER TABLE `__new_ProjectTable` RENAME TO `ProjectTable`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
ALTER TABLE `TaskTable` ADD `project_id` integer REFERENCES ProjectTable(id) ON UPDATE NO ACTION ON DELETE CASCADE;
