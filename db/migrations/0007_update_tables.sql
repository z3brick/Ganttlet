PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_label` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`color` text DEFAULT '#898989' NOT NULL,
	`task_id` integer,
	FOREIGN KEY (`task_id`) REFERENCES `labelize`(`task_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_label`("id", "name", "color", "task_id") SELECT "id", "name", "color", "task_id" FROM `label`;--> statement-breakpoint
DROP TABLE `label`;--> statement-breakpoint
ALTER TABLE `__new_label` RENAME TO `label`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
ALTER TABLE `task` ADD `label_id` integer REFERENCES labelize(label_id);