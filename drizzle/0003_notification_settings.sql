CREATE TABLE IF NOT EXISTS `notification_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`weekly_reports` integer DEFAULT true NOT NULL,
	`tracking_stopped` integer DEFAULT true NOT NULL,
	`cvr_drop` integer DEFAULT true NOT NULL,
	`form_dropoff` integer DEFAULT true NOT NULL,
	`tracking_stopped_hours` integer DEFAULT 24 NOT NULL,
	`min_baseline_pv` integer DEFAULT 100 NOT NULL,
	`min_current_pv` integer DEFAULT 30 NOT NULL,
	`cvr_drop_ratio` text DEFAULT '0.5' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `notification_settings_project_idx` ON `notification_settings` (`project_id`);
