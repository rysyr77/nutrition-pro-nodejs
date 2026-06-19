import { eq, like, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InsertUser, users, foods, ingredients, allergies, analyses, userPreferences, ingredientAllergies } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _client: ReturnType<typeof postgres> | null = null;

/**
 * الحصول على اتصال قاعدة البيانات
 * يتم إنشاء الاتصال مرة واحدة فقط (Lazy loading)
 */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _client = postgres(process.env.DATABASE_URL);
      _db = drizzle(_client);
    } catch (error) {
      console.warn("[Database] فشل الاتصال بقاعدة البيانات:", error);
      _db = null;
      _client = null;
    }
  }
  return _db;
}

/**
 * إدراج أو تحديث بيانات المستخدم
 * يتم استدعاء هذه الدالة عند تسجيل دخول المستخدم
 */
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("معرّف المستخدم (openId) مطلوب");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن تحديث المستخدم: قاعدة البيانات غير متاحة");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    // PostgreSQL: استخدم ON CONFLICT بدلاً من onDuplicateKeyUpdate
    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] فشل تحديث بيانات المستخدم:", error);
    throw error;
  }
}

/**
 * الحصول على بيانات المستخدم من معرّفه
 * يتم استدعاء هذه الدالة للتحقق من بيانات المستخدم
 */
export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب المستخدم: قاعدة البيانات غير متاحة");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * البحث عن الأغذية بالاسم
 * يتم استدعاء هذه الدالة عند البحث عن غذاء معين
 * @param query - اسم الغذاء المراد البحث عنه (عربي أو إنجليزي)
 * @returns قائمة الأغذية المطابقة
 */
export async function searchFoods(query: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن البحث: قاعدة البيانات غير متاحة");
    return [];
  }

  try {
    // البحث في الاسم العربي والإنجليزي
    const results = await db
      .select()
      .from(foods)
      .where(
        and(
          // البحث في الاسم العربي أو الإنجليزي
          like(foods.nameAr, `%${query}%`)
        )
      )
      .limit(10);

    return results;
  } catch (error) {
    console.error("[Database] خطأ في البحث عن الأغذية:", error);
    return [];
  }
}

/**
 * الحصول على بيانات غذاء محددة
 * @param foodId - معرّف الغذاء
 * @returns بيانات الغذاء الكاملة
 */
export async function getFoodById(foodId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب الغذاء: قاعدة البيانات غير متاحة");
    return null;
  }

  try {
    const result = await db.select().from(foods).where(eq(foods.id, foodId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] خطأ في جلب بيانات الغذاء:", error);
    return null;
  }
}

/**
 * الحصول على جميع المكونات
 * يتم استدعاء هذه الدالة لجلب قائمة المكونات المتاحة
 * @returns قائمة جميع المكونات
 */
export async function getAllIngredients() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب المكونات: قاعدة البيانات غير متاحة");
    return [];
  }

  try {
    const results = await db.select().from(ingredients);
    return results;
  } catch (error) {
    console.error("[Database] خطأ في جلب المكونات:", error);
    return [];
  }
}

/**
 * الحصول على المكون من معرّفه
 * @param ingredientId - معرّف المكون
 * @returns بيانات المكون
 */
export async function getIngredientById(ingredientId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب المكون: قاعدة البيانات غير متاحة");
    return null;
  }

  try {
    const result = await db.select().from(ingredients).where(eq(ingredients.id, ingredientId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] خطأ في جلب بيانات المكون:", error);
    return null;
  }
}

/**
 * الحصول على جميع الحساسيات المعروفة
 * @returns قائمة الحساسيات
 */
export async function getAllAllergies() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب الحساسيات: قاعدة البيانات غير متاحة");
    return [];
  }

  try {
    const results = await db.select().from(allergies);
    return results;
  } catch (error) {
    console.error("[Database] خطأ في جلب الحساسيات:", error);
    return [];
  }
}

/**
 * الحصول على الحساسيات المرتبطة بمكون معين
 * @param ingredientId - معرّف المكون
 * @returns قائمة الحساسيات المرتبطة بهذا المكون
 */
export async function getAllergiesByIngredient(ingredientId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب الحساسيات: قاعدة البيانات غير متاحة");
    return [];
  }

  try {
    const results = await db
      .select()
      .from(ingredientAllergies)
      .where(eq(ingredientAllergies.ingredientId, ingredientId));
    return results;
  } catch (error) {
    console.error("[Database] خطأ في جلب الحساسيات:", error);
    return [];
  }
}

/**
 * حفظ نتيجة التحليل في قاعدة البيانات
 * يتم استدعاء هذه الدالة بعد تحليل الغذاء
 * @param analysis - بيانات التحليل المراد حفظها
 * @returns معرّف التحليل المحفوظ
 */
export async function saveAnalysis(analysis: {
  userId: number;
  foodId?: number;
  foodName: string;
  imageUrl?: string;
  analysisResult: string;
  healthScore?: number;
  containsDangerousIngredients?: number;
  containsAllergens?: number;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن حفظ التحليل: قاعدة البيانات غير متاحة");
    return null;
  }

  try {
    const result = await db.insert(analyses).values({
      userId: analysis.userId,
      foodId: analysis.foodId,
      foodName: analysis.foodName,
      imageUrl: analysis.imageUrl,
      analysisResult: analysis.analysisResult,
      healthScore: analysis.healthScore,
      containsDangerousIngredients: analysis.containsDangerousIngredients,
      containsAllergens: analysis.containsAllergens,
    });
    return result;
  } catch (error) {
    console.error("[Database] خطأ في حفظ التحليل:", error);
    return null;
  }
}

/**
 * الحصول على سجل التحليلات السابقة للمستخدم
 * @param userId - معرّف المستخدم
 * @param limit - عدد النتائج المراد جلبها
 * @returns قائمة التحليلات السابقة
 */
export async function getUserAnalyses(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب التحليلات: قاعدة البيانات غير متاحة");
    return [];
  }

  try {
    const results = await db
      .select()
      .from(analyses)
      .where(eq(analyses.userId, userId))
      .limit(limit);
    return results;
  } catch (error) {
    console.error("[Database] خطأ في جلب التحليلات:", error);
    return [];
  }
}

/**
 * الحصول على أو إنشاء تفضيلات المستخدم
 * @param userId - معرّف المستخدم
 * @returns بيانات التفضيلات
 */
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن جلب التفضيلات: قاعدة البيانات غير متاحة");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] خطأ في جلب التفضيلات:", error);
    return null;
  }
}

/**
 * تحديث تفضيلات المستخدم
 * @param userId - معرّف المستخدم
 * @param preferences - التفضيلات المراد تحديثها
 */
export async function updateUserPreferences(
  userId: number,
  preferences: {
    personalAllergies?: string;
    favoriteFood?: string;
    healthGoals?: string;
    dailyCalorieTarget?: number;
  }
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] لا يمكن تحديث التفضيلات: قاعدة البيانات غير متاحة");
    return;
  }

  try {
    // التحقق من وجود تفضيلات سابقة
    const existing = await getUserPreferences(userId);
    
    if (existing) {
      // تحديث التفضيلات الموجودة
      await db
        .update(userPreferences)
        .set(preferences)
        .where(eq(userPreferences.userId, userId));
    } else {
      // إنشاء تفضيلات جديدة
      await db.insert(userPreferences).values({
        userId,
        ...preferences,
      });
    }
  } catch (error) {
    console.error("[Database] خطأ في تحديث التفضيلات:", error);
  }
}
