CREATE TABLE `project` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`resume` text,
	`date_start` integer NOT NULL,
	`date_end` integer NOT NULL,
	`tasks` integer,
	`isFav` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`tasks`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE no action
);
