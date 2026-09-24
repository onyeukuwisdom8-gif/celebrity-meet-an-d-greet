ALTER TABLE `fan_cards` ADD `fanCardUrl` varchar(512);--> statement-breakpoint
ALTER TABLE `fan_cards` ADD `verificationToken` varchar(96);--> statement-breakpoint
ALTER TABLE `fan_cards` ADD `qrCodeDataUrl` text;--> statement-breakpoint
ALTER TABLE `fan_cards` ADD `artworkUrl` varchar(512);--> statement-breakpoint
ALTER TABLE `fan_cards` ADD CONSTRAINT `fan_cards_verificationToken_unique` UNIQUE(`verificationToken`);