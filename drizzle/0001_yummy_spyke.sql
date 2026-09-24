CREATE TABLE `applicants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicantUid` varchar(64) NOT NULL,
	`fullName` varchar(255),
	`email` varchar(320) NOT NULL,
	`phone` varchar(64),
	`countryCode` varchar(8) NOT NULL DEFAULT 'US',
	`countryName` varchar(128) NOT NULL DEFAULT 'United States',
	`currencyCode` varchar(8) NOT NULL DEFAULT 'USD',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applicants_id` PRIMARY KEY(`id`),
	CONSTRAINT `applicants_applicantUid_unique` UNIQUE(`applicantUid`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referenceId` varchar(64) NOT NULL,
	`applicantId` int NOT NULL,
	`type` enum('FAN_CARD_APPLICATION','MEET_AND_GREET') NOT NULL,
	`status` enum('pending','under_review','approved','rejected','completed') NOT NULL DEFAULT 'pending',
	`fanCardTier` enum('PREMIUM','STANDARD','VIP'),
	`fanCardId` varchar(64),
	`celebrityId` varchar(64),
	`celebrityName` varchar(255),
	`celebrityCategory` varchar(128),
	`meetAndGreetPackage` varchar(128),
	`countryCode` varchar(8) NOT NULL,
	`currencyCode` varchar(8) NOT NULL,
	`baseAmountUsd` decimal(10,2) NOT NULL,
	`convertedAmount` decimal(12,2) NOT NULL,
	`applicantNotes` text,
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`),
	CONSTRAINT `applications_referenceId_unique` UNIQUE(`referenceId`)
);
--> statement-breakpoint
CREATE TABLE `fan_cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fanCardId` varchar(64) NOT NULL,
	`applicantId` int NOT NULL,
	`holderName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`tier` enum('PREMIUM','STANDARD','VIP') NOT NULL,
	`status` enum('pending','active','expired','revoked') NOT NULL DEFAULT 'pending',
	`countryCode` varchar(8) NOT NULL,
	`issuedAt` timestamp,
	`expiresAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fan_cards_id` PRIMARY KEY(`id`),
	CONSTRAINT `fan_cards_fanCardId_unique` UNIQUE(`fanCardId`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`applicantId` int NOT NULL,
	`sender` enum('applicant','admin') NOT NULL,
	`senderName` varchar(128),
	`messageText` text NOT NULL,
	`isRead` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`paymentReference` varchar(64) NOT NULL,
	`applicationId` int NOT NULL,
	`applicantId` int NOT NULL,
	`purpose` enum('FAN_CARD','MEET_AND_GREET') NOT NULL,
	`method` enum('BANK_TRANSFER','CRYPTOCURRENCY') NOT NULL,
	`status` enum('pending','submitted','confirmed','failed','rejected') NOT NULL DEFAULT 'pending',
	`baseAmountUsd` decimal(10,2) NOT NULL,
	`currency` varchar(16) NOT NULL,
	`amountCharged` decimal(14,4) NOT NULL,
	`cryptoAsset` varchar(16),
	`cryptoNetwork` varchar(64),
	`cryptoWalletAddress` varchar(255),
	`txHash` varchar(255),
	`bankName` varchar(128),
	`accountHolder` varchar(128),
	`accountNumber` varchar(128),
	`routingSwift` varchar(128),
	`payerReference` varchar(128),
	`submittedAt` timestamp,
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_paymentReference_unique` UNIQUE(`paymentReference`)
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(64) NOT NULL,
	`value` text NOT NULL,
	`description` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_settings_key_unique` UNIQUE(`key`)
);
