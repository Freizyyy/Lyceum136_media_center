CREATE TABLE `articleLikes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`articleId` int NOT NULL,
	`userId` int,
	`ipHash` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `articleLikes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `articleViews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`articleId` int NOT NULL,
	`userId` int,
	`ipHash` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `articleViews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vkPostId` varchar(100),
	`titleRu` varchar(500) NOT NULL,
	`titleEn` varchar(500),
	`contentRu` text NOT NULL,
	`contentEn` text,
	`excerptRu` varchar(500),
	`excerptEn` varchar(500),
	`categoryId` int,
	`authorId` int,
	`featuredImage` varchar(500),
	`viewCount` int DEFAULT 0,
	`likeCount` int DEFAULT 0,
	`isFeatured` boolean DEFAULT false,
	`isPublished` boolean DEFAULT true,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_vkPostId_unique` UNIQUE(`vkPostId`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`nameRu` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`descriptionRu` text,
	`descriptionEn` text,
	`color` varchar(7) DEFAULT '#000000',
	`icon` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`articleId` int NOT NULL,
	`type` enum('image','video') NOT NULL,
	`url` varchar(500) NOT NULL,
	`thumbnailUrl` varchar(500),
	`title` varchar(255),
	`caption` text,
	`order` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vkSyncLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lastSyncTime` timestamp,
	`postsProcessed` int DEFAULT 0,
	`status` enum('success','failed','pending') DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vkSyncLogs_id` PRIMARY KEY(`id`)
);
