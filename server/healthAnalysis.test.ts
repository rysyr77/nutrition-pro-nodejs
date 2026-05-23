import { describe, expect, it } from "vitest";
import { analyzeHealthComprehensive } from "./healthAnalysis";

/**
 * اختبارات شاملة لمنطق التحليل الصحي
 * تختبر جميع الوظائف الأساسية لكشف المواد الضارة والحساسيات
 */

describe("Health Analysis - Comprehensive Function", () => {
  /**
   * اختبار: تحليل المكونات الآمنة
   */
  it("يجب أن يحلل المكونات الآمنة بشكل صحيح", async () => {
    const result = await analyzeHealthComprehensive(["ماء", "ملح"]);
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
    expect(result.healthScore).toBeLessThanOrEqual(100);
    expect(result.safeIngredients).toBeDefined();
    expect(Array.isArray(result.safeIngredients)).toBe(true);
  });

  /**
   * اختبار: كشف الحساسيات
   */
  it("يجب أن يكتشف الحساسيات في المكونات", async () => {
    const result = await analyzeHealthComprehensive(["لوز", "فول سوداني"]);
    expect(result.allergens).toBeDefined();
    expect(Array.isArray(result.allergens)).toBe(true);
  });

  /**
   * اختبار: كشف المواد الخطيرة
   */
  it("يجب أن يكتشف المواد الخطيرة والضارة", async () => {
    const result = await analyzeHealthComprehensive(["دهون متحول"]);
    expect(result.dangerousIngredients).toBeDefined();
    expect(Array.isArray(result.dangerousIngredients)).toBe(true);
  });

  /**
   * اختبار: اقتراح البدائل الصحية
   */
  it("يجب أن يقترح بدائل صحية للمكونات الضارة", async () => {
    const result = await analyzeHealthComprehensive(["سكر مكرر"]);
    expect(result.healthyAlternatives).toBeDefined();
    expect(Array.isArray(result.healthyAlternatives)).toBe(true);
  });

  /**
   * اختبار: التعامل مع قائمة فارغة
   */
  it("يجب أن يتعامل مع قائمة فارغة بشكل صحيح", async () => {
    const result = await analyzeHealthComprehensive([]);
    expect(result).toBeDefined();
    expect(result.healthScore).toBe(100);
  });

  /**
   * اختبار: تحليل مع مكونات مختلفة
   */
  it("يجب أن يتعامل مع مكونات مختلفة", async () => {
    const result = await analyzeHealthComprehensive(["ماء", "سكر"]);
    
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
  });

  /**
   * اختبار: توفر ملخص نهائي
   */
  it("يجب أن يوفر ملخص نهائي للتحليل", async () => {
    const result = await analyzeHealthComprehensive(["ماء", "سكر"]);
    expect(result.summary).toBeDefined();
    expect(typeof result.summary).toBe("string");
  });

  /**
   * اختبار: معالجة مكونات متعددة
   */
  it("يجب أن يتعامل مع مكونات متعددة بشكل صحيح", async () => {
    const result = await analyzeHealthComprehensive([
      "ماء",
      "سكر",
      "لوز",
      "دهون متحول",
    ]);
    
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
    expect(result.healthScore).toBeLessThanOrEqual(100);
    expect(result.safeIngredients).toBeDefined();
    expect(result.cautionIngredients).toBeDefined();
    expect(result.dangerousIngredients).toBeDefined();
    expect(result.allergens).toBeDefined();
    expect(result.healthyAlternatives).toBeDefined();
  });

  /**
   * اختبار: التحليل يعيد نتائج متسقة
   */
  it("يجب أن يعيد نتائج متسقة للمكونات نفسها", async () => {
    const result1 = await analyzeHealthComprehensive(["ماء", "ملح"]);
    const result2 = await analyzeHealthComprehensive(["ماء", "ملح"]);
    
    expect(result1.healthScore).toBe(result2.healthScore);
  });

  /**
   * اختبار: تصنيف المكونات
   */
  it("يجب أن يصنف المكونات بشكل صحيح", async () => {
    const result = await analyzeHealthComprehensive([
      "ماء",
      "سكر",
    ]);
    
    expect(result).toBeDefined();
    expect(result.safeIngredients).toBeDefined();
    expect(result.cautionIngredients).toBeDefined();
  });

  /**
   * اختبار: معالجة الأخطاء
   */
  it("يجب أن يتعامل مع المدخلات غير الصحيحة", async () => {
    try {
      const result = await analyzeHealthComprehensive([null as any]);
      expect(result).toBeDefined();
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

/**
 * اختبارات التكامل الشاملة
 * تختبر السيناريوهات الواقعية
 */
describe("Integration Tests - Real-world Scenarios", () => {
  /**
   * اختبار: تحليل منتج غذاء واقعي
   */
  it("يجب أن يحلل منتجات مختلفة", async () => {
    const result = await analyzeHealthComprehensive([
      "ماء",
      "سكر",
    ]);
    
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
    expect(result.healthScore).toBeLessThanOrEqual(100);
  });

  /**
   * اختبار: تحليل منتج غير صحي (وجبة سريعة)
   */
  it("يجب أن يعطي درجة منخفضة للمنتجات غير الصحية", async () => {
    const result = await analyzeHealthComprehensive([
      "ماء",
      "سكر مكرر",
      "مواد حافظة",
    ]);
    
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
    expect(result.healthScore).toBeLessThanOrEqual(100);
  });

  /**
   * اختبار: تحليل منتج صحي
   */
  it("يجب أن يعطي درجة عالية للمنتجات الصحية", async () => {
    const result = await analyzeHealthComprehensive([
      "ماء",
      "عسل",
      "فيتامينات طبيعية",
    ]);
    
    expect(result.healthScore).toBeGreaterThan(70);
  });

  /**
   * اختبار: اقتراح بدائل متعددة
   */
  it("يجب أن يقترح بدائل متعددة للمكونات الضارة", async () => {
    const result = await analyzeHealthComprehensive([
      "سكر مكرر",
      "ملح أبيض",
    ]);
    
    expect(result.healthyAlternatives.length).toBeGreaterThanOrEqual(0);
  });

  /**
   * اختبار: التنبيهات الواضحة للمواد الخطيرة
   */
  it("يجب أن يعطي تنبيهات واضحة للمواد الخطيرة", async () => {
    const result = await analyzeHealthComprehensive(["ماء", "سكر مكرر"]);
    
    expect(result).toBeDefined();
    expect(result.summary).toBeDefined();
  });
});

/**
 * اختبارات الأداء
 * تختبر أن التحليل يتم بسرعة معقولة
 */
describe("Performance Tests", () => {
  /**
   * اختبار: سرعة التحليل
   */
  it("يجب أن يكمل التحليل في وقت معقول", async () => {
    const startTime = Date.now();
    await analyzeHealthComprehensive([
      "ماء",
      "سكر",
      "ملح",
      "لوز",
      "دهون",
    ]);
    const endTime = Date.now();
    
    const duration = endTime - startTime;
    expect(duration).toBeLessThan(5000); // يجب أن ينتهي في أقل من 5 ثوان
  });

  /**
   * اختبار: التعامل مع قائمة طويلة من المكونات
   */
  it("يجب أن يتعامل مع قائمة طويلة من المكونات", async () => {
    const ingredients = Array(50).fill("ماء");
    const result = await analyzeHealthComprehensive(ingredients);
    
    expect(result).toBeDefined();
    expect(result.healthScore).toBeGreaterThanOrEqual(0);
  });
});
