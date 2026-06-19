import { integer, pgEnum, pgTable, text, timestamp, varchar, serial } from "drizzle-orm/pg-core";

/**
 * تعريف Enum للأدوار (مستخدم عادي أو مسؤول)
 */
const roleEnum = pgEnum("role", ["user", "admin"]);

/**
 * تعريف Enum لمستويات الأمان
 */
const safetyLevelEnum = pgEnum("safetyLevel", ["safe", "caution", "dangerous"]);

/**
 * جدول المستخدمين - يحتوي على معلومات المستخدمين الذين يستخدمون التطبيق
 * يتم ربط جميع البيانات الأخرى بهذا الجدول عبر معرّف المستخدم
 */
export const users = pgTable("users", {
  /**
   * معرّف فريد للمستخدم - يتم إنشاؤه تلقائياً من قبل قاعدة البيانات
   * يُستخدم كمفتاح أساسي لربط البيانات الأخرى
   */
  id: serial("id").primaryKey(),
  
  /**
   * معرّف Manus OAuth الفريد - يتم الحصول عليه من خلال عملية تسجيل الدخول
   * يكون فريداً لكل مستخدم ولا يمكن تكراره
   */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  
  // اسم المستخدم
  name: text("name"),
  
  // بريد المستخدم الإلكتروني
  email: varchar("email", { length: 320 }),
  
  // طريقة تسجيل الدخول (Manus OAuth)
  loginMethod: varchar("loginMethod", { length: 64 }),
  
  // دور المستخدم (مستخدم عادي أو مسؤول)
  role: roleEnum("role").default("user").notNull(),
  
  // تاريخ إنشاء الحساب
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  
  // تاريخ آخر تحديث للحساب
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  
  // تاريخ آخر دخول للمستخدم
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * جدول الأغذية - يحتوي على معلومات جميع الأغذية المتاحة في النظام
 * يتم البحث فيه عند إدخال اسم الغذاء أو عند تحليل صورة
 * يحتوي على المعلومات الغذائية الكاملة لكل غذاء
 */
export const foods = pgTable("foods", {
  // معرّف فريد للغذاء
  id: serial("id").primaryKey(),
  
  // اسم الغذاء بالعربية (مثل: تفاح، برتقال، دجاج مشوي)
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  
  // اسم الغذاء بالإنجليزية (للبحث والمرجعية الدولية)
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  
  // وصف تفصيلي للغذاء
  description: text("description"),
  
  // السعرات الحرارية لكل 100 جرام من الغذاء
  calories: integer("calories").notNull(),
  
  // كمية البروتين بالجرام (لكل 100 جرام)
  protein: integer("protein").notNull(),
  
  // كمية الدهون بالجرام (لكل 100 جرام)
  fat: integer("fat").notNull(),
  
  // كمية الكربوهيدرات بالجرام (لكل 100 جرام)
  carbohydrates: integer("carbohydrates").notNull(),
  
  // كمية الألياف بالجرام (لكل 100 جرام)
  fiber: integer("fiber").notNull().default(0),
  
  // كمية الصوديوم بالملليجرام (لكل 100 جرام)
  sodium: integer("sodium").notNull().default(0),
  
  // كمية الكالسيوم بالملليجرام (لكل 100 جرام)
  calcium: integer("calcium").notNull().default(0),
  
  // كمية الحديد بالملليجرام (لكل 100 جرام)
  iron: integer("iron").notNull().default(0),
  
  // كمية فيتامين C بالملليجرام (لكل 100 جرام)
  vitaminC: integer("vitaminC").notNull().default(0),
  
  // كمية فيتامين A بالميكروجرام (لكل 100 جرام)
  vitaminA: integer("vitaminA").notNull().default(0),
  
  // رابط صورة الغذاء (يتم تخزينها في S3)
  imageUrl: varchar("imageUrl", { length: 500 }),
  
  // تصنيف الغذاء (فواكه، خضروات، لحوم، ألبان، حبوب، إلخ)
  category: varchar("category", { length: 100 }).notNull(),
  
  // هل الغذاء يُعتبر صحياً (1 = صحي، 0 = غير صحي)
  isHealthy: integer("isHealthy").default(1),
  
  // تاريخ إضافة الغذاء إلى قاعدة البيانات
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  
  // تاريخ آخر تحديث لمعلومات الغذاء
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Food = typeof foods.$inferSelect;
export type InsertFood = typeof foods.$inferInsert;

/**
 * جدول المكونات - يحتوي على المكونات الفردية التي قد تكون موجودة في الأغذية
 * يُستخدم لتحليل المكونات والكشف عن المواد الضارة والحساسيات
 * مثل: السكر، الملح، الزيوت المهدرجة، الألوان الصناعية، إلخ
 */
export const ingredients = pgTable("ingredients", {
  // معرّف فريد للمكون
  id: serial("id").primaryKey(),
  
  // اسم المكون بالعربية (مثل: سكر، ملح، زيت نخيل)
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  
  // اسم المكون بالإنجليزية (للمرجعية الدولية)
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  
  // وصف تفصيلي للمكون وآثاره الصحية
  description: text("description"),
  
  /**
   * مستوى الأمان للمكون:
   * - safe: آمن تماماً للاستهلاك
   * - caution: يجب استهلاكه بحذر وباعتدال
   * - dangerous: خطير ويجب تجنبه قدر الإمكان
   */
  safetyLevel: safetyLevelEnum("safetyLevel").notNull(),
  
  // سبب عدم الأمان (إن وجد) - شرح تفصيلي للمخاطر الصحية
  reason: text("reason"),
  
  // هل يسبب حساسية (1 = نعم، 0 = لا)
  isCausesAllergy: integer("isCausesAllergy").default(0),
  
  // هل المكون سام أو ضار (1 = نعم، 0 = لا)
  isToxic: integer("isToxic").default(0),
  
  // تاريخ إضافة المكون إلى قاعدة البيانات
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  
  // تاريخ آخر تحديث لمعلومات المكون
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = typeof ingredients.$inferInsert;

/**
 * جدول الحساسيات - يحتوي على أنواع الحساسيات المختلفة
 * يُستخدم لتنبيه المستخدم عند وجود مادة قد تسبب حساسية
 * مثل: الفول السوداني، الجلوتين، اللاكتوز، المحار، إلخ
 */
export const allergies = pgTable("allergies", {
  // معرّف فريد للحساسية
  id: serial("id").primaryKey(),
  
  // اسم الحساسية بالعربية (مثل: حساسية الفول السوداني)
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  
  // اسم الحساسية بالإنجليزية
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  
  // وصف تفصيلي للحساسية وأعراضها
  description: text("description"),
  
  // أيقونة أو رمز للحساسية (للعرض في الواجهة)
  icon: varchar("icon", { length: 100 }),
  
  // تاريخ إضافة الحساسية إلى النظام
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Allergy = typeof allergies.$inferSelect;
export type InsertAllergy = typeof allergies.$inferInsert;

/**
 * جدول ربط المكونات بالحساسيات
 * يحدد أي مكون يسبب أي حساسية
 * مثال: المكون "الفول السوداني" يسبب "حساسية الفول السوداني"
 */
export const ingredientAllergies = pgTable("ingredient_allergies", {
  // معرّف فريد للعلاقة
  id: serial("id").primaryKey(),
  
  // معرّف المكون (مفتاح أجنبي يشير إلى جدول المكونات)
  ingredientId: integer("ingredientId").notNull(),
  
  // معرّف الحساسية (مفتاح أجنبي يشير إلى جدول الحساسيات)
  allergyId: integer("allergyId").notNull(),
  
  // تاريخ إضافة العلاقة
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type IngredientAllergy = typeof ingredientAllergies.$inferSelect;
export type InsertIngredientAllergy = typeof ingredientAllergies.$inferInsert;

/**
 * جدول البدائل الصحية
 * يحتوي على البدائل الصحية للمكونات الضارة
 * يُستخدم لاقتراح بدائل صحية للمستخدم عند اكتشاف مكون ضار
 * مثال: بدل السكر الأبيض → استخدم العسل أو الستيفيا
 */
export const healthyAlternatives = pgTable("healthy_alternatives", {
  // معرّف فريد للبديل
  id: serial("id").primaryKey(),
  
  // معرّف المكون الأصلي (الضار) - مفتاح أجنبي
  originalIngredientId: integer("originalIngredientId").notNull(),
  
  // معرّف البديل الصحي - مفتاح أجنبي
  alternativeIngredientId: integer("alternativeIngredientId").notNull(),
  
  // وصف البديل والفوائد الصحية له
  description: text("description"),
  
  // تاريخ إضافة البديل
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HealthyAlternative = typeof healthyAlternatives.$inferSelect;
export type InsertHealthyAlternative = typeof healthyAlternatives.$inferInsert;

/**
 * جدول التحليلات - يحتوي على سجل جميع التحليلات التي قام بها المستخدمون
 * يُستخدم لعرض السجل والإحصائيات وتتبع تاريخ البحث
 * يساعد المستخدم على مراجعة التحليلات السابقة
 */
export const analyses = pgTable("analyses", {
  // معرّف فريد للتحليل
  id: serial("id").primaryKey(),
  
  // معرّف المستخدم الذي قام بالتحليل (مفتاح أجنبي)
  userId: integer("userId").notNull(),
  
  // معرّف الغذاء (إن كان معروفاً في قاعدة البيانات)
  foodId: integer("foodId"),
  
  // اسم الغذاء المدخل من قبل المستخدم
  foodName: varchar("foodName", { length: 255 }).notNull(),
  
  // رابط صورة الغذاء (إن تم رفع صورة للتحليل)
  imageUrl: varchar("imageUrl", { length: 500 }),
  
  /**
   * النتيجة الكاملة للتحليل (JSON)
   * يحتوي على:
   * - قائمة المكونات المكتشفة
   * - درجة الأمان لكل مكون
   * - المكونات الضارة (إن وجدت)
   * - المواد المسببة للحساسية (إن وجدت)
   * - البدائل الصحية المقترحة
   */
  analysisResult: text("analysisResult").notNull(),
  
  // درجة الصحة الكلية (من 0 إلى 100)
  healthScore: integer("healthScore"),
  
  // هل يحتوي على مواد ضارة (1 = نعم، 0 = لا)
  containsDangerousIngredients: integer("containsDangerousIngredients").default(0),
  
  // هل يحتوي على مواد قد تسبب حساسية (1 = نعم، 0 = لا)
  containsAllergens: integer("containsAllergens").default(0),
  
  // تاريخ إجراء التحليل
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = typeof analyses.$inferInsert;

/**
 * جدول تفضيلات المستخدم
 * يحتوي على التفضيلات الشخصية لكل مستخدم
 * مثل: الحساسيات الشخصية، الأغذية المفضلة، الأهداف الصحية
 */
export const userPreferences = pgTable("user_preferences", {
  // معرّف فريد للتفضيل
  id: serial("id").primaryKey(),
  
  // معرّف المستخدم (مفتاح أجنبي)
  userId: integer("userId").notNull().unique(),
  
  // الحساسيات الشخصية للمستخدم (JSON - قائمة معرفات الحساسيات)
  personalAllergies: text("personalAllergies"),
  
  // الأغذية المفضلة (JSON - قائمة معرفات الأغذية)
  favoriteFood: text("favoriteFood"),
  
  // الأهداف الصحية (JSON - مثل: فقدان الوزن، زيادة العضلات)
  healthGoals: text("healthGoals"),
  
  // السعرات الحرارية اليومية المستهدفة
  dailyCalorieTarget: integer("dailyCalorieTarget"),
  
  // تاريخ إنشاء التفضيلات
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  
  // تاريخ آخر تحديث للتفضيلات
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;
