CREATE TABLE `document_server_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`internal_url` text,
	`callback_url` text,
	`secret` text NOT NULL,
	`updated_by` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `app_sessions` ADD `administrator` integer DEFAULT false NOT NULL;