CREATE TABLE `task` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`WBS` text NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`parent` integer,
	FOREIGN KEY (`parent`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
DROP TABLE `tasks`;