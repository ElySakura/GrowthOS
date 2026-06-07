CREATE TABLE `tracking_diagnostics` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text,
	`project_id` text,
	`tracking_key_id` text,
	`key_prefix` text,
	`status` text NOT NULL,
	`reason` text NOT NULL,
	`event_count` integer DEFAULT 0 NOT NULL,
	`page_origin` text,
	`metadata` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tracking_key_id`) REFERENCES `tracking_keys`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `tracking_diagnostics_project_created_idx` ON `tracking_diagnostics` (`project_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `tracking_diagnostics_key_prefix_idx` ON `tracking_diagnostics` (`key_prefix`);
