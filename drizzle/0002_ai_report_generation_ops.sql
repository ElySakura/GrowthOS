ALTER TABLE `ai_reports` ADD `status` text DEFAULT 'completed' NOT NULL;
ALTER TABLE `ai_reports` ADD `prompt_version` text DEFAULT 'growthos-ai-report-v1' NOT NULL;
ALTER TABLE `ai_reports` ADD `retry_count` integer DEFAULT 0 NOT NULL;
ALTER TABLE `ai_reports` ADD `error_message` text;
ALTER TABLE `ai_reports` ADD `aggregate_payload_hash` text;
ALTER TABLE `ai_reports` ADD `generated_at` text;
