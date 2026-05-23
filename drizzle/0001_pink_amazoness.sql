CREATE TABLE `allergies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`description` text,
	`icon` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `allergies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`foodId` int,
	`foodName` varchar(255) NOT NULL,
	`imageUrl` varchar(500),
	`analysisResult` text NOT NULL,
	`healthScore` int,
	`containsDangerousIngredients` int DEFAULT 0,
	`containsAllergens` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `foods` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`description` text,
	`calories` int NOT NULL,
	`protein` int NOT NULL,
	`fat` int NOT NULL,
	`carbohydrates` int NOT NULL,
	`fiber` int NOT NULL DEFAULT 0,
	`sodium` int NOT NULL DEFAULT 0,
	`calcium` int NOT NULL DEFAULT 0,
	`iron` int NOT NULL DEFAULT 0,
	`vitaminC` int NOT NULL DEFAULT 0,
	`vitaminA` int NOT NULL DEFAULT 0,
	`imageUrl` varchar(500),
	`category` varchar(100) NOT NULL,
	`isHealthy` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `foods_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `healthy_alternatives` (
	`id` int AUTO_INCREMENT NOT NULL,
	`originalIngredientId` int NOT NULL,
	`alternativeIngredientId` int NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `healthy_alternatives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ingredient_allergies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ingredientId` int NOT NULL,
	`allergyId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ingredient_allergies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ingredients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`description` text,
	`safetyLevel` enum('safe','caution','dangerous') NOT NULL,
	`reason` text,
	`isCausesAllergy` int DEFAULT 0,
	`isToxic` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ingredients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`personalAllergies` text,
	`favoriteFood` text,
	`healthGoals` text,
	`dailyCalorieTarget` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_preferences_userId_unique` UNIQUE(`userId`)
);
