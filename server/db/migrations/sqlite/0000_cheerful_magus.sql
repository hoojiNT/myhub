CREATE TABLE `articles` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`content` text,
	`url` text NOT NULL,
	`image_url` text,
	`author` text,
	`published_at` integer NOT NULL,
	`fetched_at` integer DEFAULT (unixepoch()) NOT NULL,
	`category_id` text,
	`tags` text DEFAULT '[]',
	`is_read` integer DEFAULT false NOT NULL,
	`is_saved` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `articles_url_unique` ON `articles` (`url`);--> statement-breakpoint
CREATE INDEX `articles_source_idx` ON `articles` (`source_id`);--> statement-breakpoint
CREATE INDEX `articles_published_idx` ON `articles` (`published_at`);--> statement-breakpoint
CREATE INDEX `articles_category_idx` ON `articles` (`category_id`);--> statement-breakpoint
CREATE INDEX `articles_fetched_idx` ON `articles` (`fetched_at`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`color` text DEFAULT '#6b7280',
	`icon` text DEFAULT 'newspaper',
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `rss_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`site_url` text,
	`category_id` text,
	`description` text,
	`icon_url` text,
	`is_active` integer DEFAULT true NOT NULL,
	`is_ai_suggested` integer DEFAULT false NOT NULL,
	`last_fetched_at` integer,
	`fetch_interval_minutes` integer DEFAULT 10 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rss_sources_url_unique` ON `rss_sources` (`url`);--> statement-breakpoint
CREATE INDEX `sources_active_idx` ON `rss_sources` (`is_active`);--> statement-breakpoint
CREATE INDEX `sources_category_idx` ON `rss_sources` (`category_id`);