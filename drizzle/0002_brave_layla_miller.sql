CREATE TABLE `celebrities` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(128) NOT NULL,
	`primaryCountryCode` varchar(8) NOT NULL,
	`bio` text NOT NULL,
	`badge` varchar(128) NOT NULL,
	`availableWorldwide` int NOT NULL DEFAULT 1,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `celebrities_id` PRIMARY KEY(`id`)
);
