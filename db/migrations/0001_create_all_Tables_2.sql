PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_PeriodTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start` integer NOT NULL,
	`end` integer NOT NULL,
	CONSTRAINT "date_start_check" CHECK("__new_PeriodTable"."start" < "__new_PeriodTable"."end")
);
--> statement-breakpoint
INSERT INTO `__new_PeriodTable`("id", "start", "end") SELECT "id", "start", "end" FROM `PeriodTable`;--> statement-breakpoint
DROP TABLE `PeriodTable`;--> statement-breakpoint
ALTER TABLE `__new_PeriodTable` RENAME TO `PeriodTable`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_StateTable` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT "state_check_name" CHECK("__new_StateTable"."name" IN ('planned', 'active', 'done'))
);
--> statement-breakpoint
INSERT INTO `__new_StateTable`("id", "name") SELECT "id", "name" FROM `StateTable`;--> statement-breakpoint
DROP TABLE `StateTable`;--> statement-breakpoint
ALTER TABLE `__new_StateTable` RENAME TO `StateTable`;