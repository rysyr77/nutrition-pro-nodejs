CREATE TABLE "allergies" (
	"id" serial PRIMARY KEY NOT NULL,
	"nameAr" varchar(255) NOT NULL,
	"nameEn" varchar(255) NOT NULL,
	"description" text,
	"icon" varchar(100),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "analyses" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"foodId" integer,
	"foodName" varchar(255) NOT NULL,
	"imageUrl" varchar(500),
	"analysisResult" text NOT NULL,
	"healthScore" integer,
	"containsDangerousIngredients" integer DEFAULT 0,
	"containsAllergens" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "foods" (
	"id" serial PRIMARY KEY NOT NULL,
	"nameAr" varchar(255) NOT NULL,
	"nameEn" varchar(255) NOT NULL,
	"description" text,
	"calories" integer NOT NULL,
	"protein" integer NOT NULL,
	"fat" integer NOT NULL,
	"carbohydrates" integer NOT NULL,
	"fiber" integer DEFAULT 0 NOT NULL,
	"sodium" integer DEFAULT 0 NOT NULL,
	"calcium" integer DEFAULT 0 NOT NULL,
	"iron" integer DEFAULT 0 NOT NULL,
	"vitaminC" integer DEFAULT 0 NOT NULL,
	"vitaminA" integer DEFAULT 0 NOT NULL,
	"imageUrl" varchar(500),
	"category" varchar(100) NOT NULL,
	"isHealthy" integer DEFAULT 1,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "healthy_alternatives" (
	"id" serial PRIMARY KEY NOT NULL,
	"originalIngredientId" integer NOT NULL,
	"alternativeIngredientId" integer NOT NULL,
	"description" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingredient_allergies" (
	"id" serial PRIMARY KEY NOT NULL,
	"ingredientId" integer NOT NULL,
	"allergyId" integer NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" serial PRIMARY KEY NOT NULL,
	"nameAr" varchar(255) NOT NULL,
	"nameEn" varchar(255) NOT NULL,
	"description" text,
	"safetyLevel" "safetyLevel" NOT NULL,
	"reason" text,
	"isCausesAllergy" integer DEFAULT 0,
	"isToxic" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"personalAllergies" text,
	"favoriteFood" text,
	"healthGoals" text,
	"dailyCalorieTarget" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_preferences_userId_unique" UNIQUE("userId")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" "role" DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
