import { getAllIngredients, getAllAllergies, getAllergiesByIngredient } from "./db";

/**
 * ملف المساعدات للتحليل الصحي
 * يحتوي على دوال لتحليل المكونات والتنبيهات والبدائل الصحية
 */

/**
 * واجهة لنتيجة التحليل الصحي
 */
export interface HealthAnalysisResult {
  // درجة الصحة الكلية (0-100)
  healthScore: number;
  
  // قائمة المكونات الآمنة
  safeIngredients: Array<{
    name: string;
    reason: string;
  }>;
  
  // قائمة المكونات التي تحتاج حذر
  cautionIngredients: Array<{
    name: string;
    reason: string;
    recommendation: string;
  }>;
  
  // قائمة المكونات الخطيرة
  dangerousIngredients: Array<{
    name: string;
    reason: string;
    warning: string;
  }>;
  
  // قائمة المواد المسببة للحساسية
  allergens: Array<{
    name: string;
    symptoms: string;
  }>;
  
  // البدائل الصحية المقترحة
  healthyAlternatives: Array<{
    original: string;
    suggestion: string;
    benefits: string;
  }>;
  
  // الملخص النهائي
  summary: string;
}

/**
 * قاعدة بيانات البدائل الصحية
 * تحتوي على البدائل المقترحة للمكونات الضارة
 */
const healthyAlternativesDatabase = {
  // السكريات
  "السكر الأبيض": [
    { name: "العسل", benefits: "طاقة طبيعية وفيتامينات" },
    { name: "الستيفيا", benefits: "بدون سعرات حرارية" },
    { name: "شراب القيقب", benefits: "معادن طبيعية" },
  ],
  
  // الملح
  "الملح": [
    { name: "ملح البحر", benefits: "معادن أكثر" },
    { name: "ملح الهيمالايا", benefits: "معادن نادرة" },
  ],
  
  // الدهون المشبعة
  "الزيوت المهدرجة": [
    { name: "زيت الزيتون", benefits: "دهون صحية" },
    { name: "زيت جوز الهند", benefits: "دهون طبيعية" },
  ],
  
  // الألوان الصناعية
  "الألوان الصناعية": [
    { name: "الألوان الطبيعية", benefits: "آمنة وصحية" },
    { name: "الفواكه المجففة", benefits: "ألوان طبيعية" },
  ],
  
  // المحليات الصناعية
  "الأسبارتام": [
    { name: "العسل", benefits: "طاقة طبيعية" },
    { name: "الستيفيا", benefits: "بدون آثار جانبية" },
  ],
};

/**
 * دالة تحليل المكونات بشكل شامل
 * تقوم بفحص كل مكون وإعطاء درجة صحية شاملة
 * @param ingredients - قائمة المكونات
 * @returns نتيجة التحليل الصحي الكاملة
 */
export async function analyzeHealthComprehensive(
  ingredients: string[]
): Promise<HealthAnalysisResult> {
  const allIngredients = await getAllIngredients();
  const allAllergies = await getAllAllergies();

  const result: HealthAnalysisResult = {
    healthScore: 100,
    safeIngredients: [],
    cautionIngredients: [],
    dangerousIngredients: [],
    allergens: [],
    healthyAlternatives: [],
    summary: "",
  };

  // تحليل كل مكون
  for (const ingredientName of ingredients) {
    // البحث عن المكون في قاعدة البيانات
    const found = allIngredients.find(
      (ing) =>
        ing.nameAr.toLowerCase().includes(ingredientName.toLowerCase()) ||
        ing.nameEn.toLowerCase().includes(ingredientName.toLowerCase())
    );

    if (found) {
      // تصنيف المكون حسب مستوى الأمان
      if (found.safetyLevel === "safe") {
        result.safeIngredients.push({
          name: found.nameAr,
          reason: found.description || "مكون آمن وصحي",
        });
      } else if (found.safetyLevel === "caution") {
        result.cautionIngredients.push({
          name: found.nameAr,
          reason: found.reason || "يجب استهلاكه باعتدال",
          recommendation: "استخدم بكميات محدودة",
        });
        result.healthScore -= 10;
      } else if (found.safetyLevel === "dangerous") {
        result.dangerousIngredients.push({
          name: found.nameAr,
          reason: found.reason || "مادة ضارة",
          warning: "⚠️ يُنصح بتجنب هذا المكون",
        });
        result.healthScore -= 25;
      }

      // التحقق من الحساسيات
      if (found.isCausesAllergy) {
        const allergyRelations = await getAllergiesByIngredient(found.id);
        for (const relation of allergyRelations) {
          const allergyData = allAllergies.find(
            (a) => a.id === relation.allergyId
          );
          if (allergyData) {
            result.allergens.push({
              name: allergyData.nameAr,
              symptoms: allergyData.description || "قد تسبب حساسية",
            });
          }
        }
      }

      // البحث عن بدائل صحية
      const alternatives = healthyAlternativesDatabase[found.nameAr as keyof typeof healthyAlternativesDatabase];
      if (alternatives) {
        for (const alt of alternatives) {
          result.healthyAlternatives.push({
            original: found.nameAr,
            suggestion: alt.name,
            benefits: alt.benefits,
          });
        }
      }
    }
  }

  // التأكد من أن درجة الصحة لا تقل عن 0
  result.healthScore = Math.max(0, result.healthScore);

  // إنشاء ملخص نهائي
  result.summary = generateHealthSummary(result);

  return result;
}

/**
 * دالة توليد ملخص صحي
 * تقوم بإنشاء ملخص نصي للنتيجة
 */
function generateHealthSummary(analysis: HealthAnalysisResult): string {
  let summary = "";

  // إذا كانت درجة الصحة عالية
  if (analysis.healthScore >= 80) {
    summary = "✅ هذا الطعام صحي جداً وآمن للاستهلاك";
  } else if (analysis.healthScore >= 60) {
    summary = "⚠️ هذا الطعام معقول، لكن يحتوي على بعض المكونات التي تحتاج حذر";
  } else if (analysis.healthScore >= 40) {
    summary = "⚠️ هذا الطعام يحتوي على مكونات ضارة، يُنصح بتقليل الاستهلاك";
  } else {
    summary = "❌ هذا الطعام يحتوي على مكونات خطيرة، يُنصح بتجنبه";
  }

  // إضافة معلومات إضافية
  if (analysis.dangerousIngredients.length > 0) {
    summary += ` | تم اكتشاف ${analysis.dangerousIngredients.length} مادة ضارة`;
  }

  if (analysis.allergens.length > 0) {
    summary += ` | قد يحتوي على ${analysis.allergens.length} مادة مسببة للحساسية`;
  }

  if (analysis.healthyAlternatives.length > 0) {
    summary += ` | هناك ${analysis.healthyAlternatives.length} بديل صحي متاح`;
  }

  return summary;
}

/**
 * دالة للحصول على التنبيهات الفورية
 * تُرجع قائمة بالتنبيهات الهامة
 */
export function getInstantAlerts(analysis: HealthAnalysisResult): string[] {
  const alerts: string[] = [];

  // تنبيهات المكونات الخطيرة
  if (analysis.dangerousIngredients.length > 0) {
    alerts.push(
      `⚠️ تحذير: تم اكتشاف ${analysis.dangerousIngredients.length} مادة ضارة: ${analysis.dangerousIngredients.map((i) => i.name).join(", ")}`
    );
  }

  // تنبيهات الحساسيات
  if (analysis.allergens.length > 0) {
    alerts.push(
      `🚨 تحذير الحساسية: قد يحتوي على: ${analysis.allergens.map((a) => a.name).join(", ")}`
    );
  }

  // تنبيهات المكونات التي تحتاج حذر
  if (analysis.cautionIngredients.length > 0) {
    alerts.push(
      `⚠️ حذر: يحتوي على مكونات تحتاج استهلاك معتدل: ${analysis.cautionIngredients.map((i) => i.name).join(", ")}`
    );
  }

  // تنبيه إذا كانت درجة الصحة منخفضة جداً
  if (analysis.healthScore < 30) {
    alerts.push(
      "❌ تحذير: درجة الصحة منخفضة جداً، يُنصح بتجنب هذا الطعام"
    );
  }

  return alerts;
}

/**
 * دالة للحصول على التوصيات الصحية
 */
export function getHealthRecommendations(analysis: HealthAnalysisResult): string[] {
  const recommendations: string[] = [];

  // توصيات بناءً على درجة الصحة
  if (analysis.healthScore >= 80) {
    recommendations.push("✅ يمكنك استهلاك هذا الطعام بحرية");
  } else if (analysis.healthScore >= 60) {
    recommendations.push("⚠️ يمكنك استهلاك هذا الطعام بحذر وباعتدال");
  } else {
    recommendations.push("❌ يُنصح بتقليل استهلاك هذا الطعام");
  }

  // توصيات بناءً على البدائل الصحية
  if (analysis.healthyAlternatives.length > 0) {
    recommendations.push(
      `💡 جرب البدائل الصحية: ${analysis.healthyAlternatives.map((a) => a.suggestion).join(", ")}`
    );
  }

  // توصيات بناءً على المكونات الآمنة
  if (analysis.safeIngredients.length > 0) {
    recommendations.push(
      `✅ يحتوي على مكونات صحية: ${analysis.safeIngredients.slice(0, 3).map((i) => i.name).join(", ")}`
    );
  }

  return recommendations;
}

/**
 * دالة لحساب درجة الصحة بناءً على المعلومات الغذائية
 * @param calories - السعرات الحرارية
 * @param protein - البروتين
 * @param fat - الدهون
 * @param carbs - الكربوهيدرات
 * @param fiber - الألياف
 * @returns درجة الصحة من 0 إلى 100
 */
export function calculateNutritionScore(
  calories: number,
  protein: number,
  fat: number,
  carbs: number,
  fiber: number
): number {
  let score = 100;

  // خصم للسعرات الحرارية العالية
  if (calories > 300) score -= 10;
  if (calories > 500) score -= 10;

  // خصم للدهون العالية
  if (fat > 15) score -= 10;
  if (fat > 25) score -= 10;

  // خصم للكربوهيدرات العالية
  if (carbs > 40) score -= 5;
  if (carbs > 60) score -= 5;

  // إضافة نقاط للبروتين
  if (protein > 5) score += 5;
  if (protein > 10) score += 5;

  // إضافة نقاط للألياف
  if (fiber > 3) score += 10;
  if (fiber > 5) score += 10;

  // التأكد من أن الدرجة بين 0 و 100
  return Math.max(0, Math.min(100, score));
}
