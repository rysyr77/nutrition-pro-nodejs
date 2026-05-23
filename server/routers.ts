import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  searchFoods,
  getFoodById,
  getAllIngredients,
  getIngredientById,
  getAllAllergies,
  getAllergiesByIngredient,
  saveAnalysis,
  getUserAnalyses,
  getUserPreferences,
  updateUserPreferences,
} from "./db";
import { invokeLLM } from "./_core/llm";

/**
 * تعريف API للبحث والتحليل
 * يحتوي على جميع الإجراءات المتعلقة بتحليل الأغذية
 */
const foodRouter = router({
  /**
   * البحث عن الأغذية
   * يتم استدعاء هذا الإجراء عند البحث عن غذاء معين
   * @param query - اسم الغذاء المراد البحث عنه
   * @returns قائمة الأغذية المطابقة
   */
  search: publicProcedure
    .input(z.object({ query: z.string().min(1) }))
    .query(async ({ input }) => {
      try {
        const results = await searchFoods(input.query);
        return {
          success: true,
          data: results,
          count: results.length,
        };
      } catch (error) {
        console.error("خطأ في البحث:", error);
        return {
          success: false,
          data: [],
          count: 0,
          error: "فشل البحث",
        };
      }
    }),

  /**
   * الحصول على بيانات غذاء محددة
   * @param foodId - معرّف الغذاء
   * @returns بيانات الغذاء الكاملة
   */
  getById: publicProcedure
    .input(z.object({ foodId: z.number() }))
    .query(async ({ input }) => {
      try {
        const food = await getFoodById(input.foodId);
        if (!food) {
          return {
            success: false,
            data: null,
            error: "لم يتم العثور على الغذاء",
          };
        }
        return {
          success: true,
          data: food,
        };
      } catch (error) {
        console.error("خطأ في جلب الغذاء:", error);
        return {
          success: false,
          data: null,
          error: "فشل جلب بيانات الغذاء",
        };
      }
    }),

  /**
   * تحليل الصورة باستخدام الذكاء الاصطناعي
   * يتم استدعاء هذا الإجراء عند رفع صورة غذاء
   * @param imageUrl - رابط الصورة
   * @returns نتائج التحليل
   */
  analyzeImage: protectedProcedure
    .input(z.object({ imageUrl: z.string().url() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // استدعاء الذكاء الاصطناعي لتحليل الصورة
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "أنت خبير تغذية. حلل الصورة المرفقة واستخرج اسم الطعام والمكونات المرئية. أرجع النتيجة بصيغة JSON.",
            },
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: {
                    url: input.imageUrl,
                  },
                },
                {
                  type: "text",
                  text: "ما هو هذا الطعام؟ وما هي المكونات التي تراها؟",
                },
              ],
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "food_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  foodName: {
                    type: "string",
                    description: "اسم الطعام المكتشف",
                  },
                  ingredients: {
                    type: "array",
                    items: { type: "string" },
                    description: "قائمة المكونات المرئية",
                  },
                  confidence: {
                    type: "number",
                    description: "درجة الثقة في التحليل (0-100)",
                  },
                },
                required: ["foodName", "ingredients", "confidence"],
                additionalProperties: false,
              },
            },
          },
        });

        // استخراج النتيجة من استجابة LLM
        const messageContent = response.choices[0].message.content;
        const contentString = typeof messageContent === 'string' 
          ? messageContent 
          : JSON.stringify(messageContent);
        const analysisResult = JSON.parse(contentString || "{}");

        // البحث عن الغذاء في قاعدة البيانات
        const foodResults = await searchFoods(analysisResult.foodName);
        const matchedFood = foodResults[0];

        return {
          success: true,
          data: {
            foodName: analysisResult.foodName,
            ingredients: analysisResult.ingredients,
            confidence: analysisResult.confidence,
            matchedFood: matchedFood || null,
          },
        };
      } catch (error) {
        console.error("خطأ في تحليل الصورة:", error);
        return {
          success: false,
          data: null,
          error: "فشل تحليل الصورة",
        };
      }
    }),

  /**
   * تحليل المكونات والحصول على المعلومات الصحية
   * @param ingredients - قائمة المكونات
   * @returns نتائج التحليل الصحي
   */
  analyzeIngredients: publicProcedure
    .input(z.object({ ingredients: z.array(z.string()) }))
    .query(async ({ input }) => {
      try {
        const allIngredients = await getAllIngredients();
        const allAllergies = await getAllAllergies();

        // تحليل كل مكون
        const analysis = {
          safeIngredients: [] as any[],
          cautionIngredients: [] as any[],
          dangerousIngredients: [] as any[],
          allergens: [] as any[],
          healthScore: 100,
        };

        for (const ingredientName of input.ingredients) {
          // البحث عن المكون في قاعدة البيانات
          const found = allIngredients.find(
            (ing) =>
              ing.nameAr.includes(ingredientName) ||
              ing.nameEn.includes(ingredientName)
          );

          if (found) {
            // تصنيف المكون حسب مستوى الأمان
            if (found.safetyLevel === "safe") {
              analysis.safeIngredients.push(found);
            } else if (found.safetyLevel === "caution") {
              analysis.cautionIngredients.push(found);
              analysis.healthScore -= 10;
            } else if (found.safetyLevel === "dangerous") {
              analysis.dangerousIngredients.push(found);
              analysis.healthScore -= 20;
            }

            // التحقق من الحساسيات
            if (found.isCausesAllergy) {
              const allergyRelations = await getAllergiesByIngredient(found.id);
              for (const relation of allergyRelations) {
                const allergyData = allAllergies.find(
                  (a) => a.id === relation.allergyId
                );
                if (allergyData && !analysis.allergens.find((a) => a.id === allergyData.id)) {
                  analysis.allergens.push(allergyData);
                }
              }
            }
          }
        }

        // التأكد من أن درجة الصحة لا تقل عن 0
        analysis.healthScore = Math.max(0, analysis.healthScore);

        return {
          success: true,
          data: analysis,
        };
      } catch (error) {
        console.error("خطأ في تحليل المكونات:", error);
        return {
          success: false,
          data: null,
          error: "فشل تحليل المكونات",
        };
      }
    }),

  /**
   * حفظ نتيجة التحليل
   * يتم استدعاء هذا الإجراء بعد انتهاء التحليل
   */
  saveAnalysis: protectedProcedure
    .input(
      z.object({
        foodId: z.number().optional(),
        foodName: z.string(),
        imageUrl: z.string().optional(),
        analysisResult: z.string(),
        healthScore: z.number().optional(),
        containsDangerousIngredients: z.number().optional(),
        containsAllergens: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await saveAnalysis({
          userId: ctx.user.id,
          ...input,
        });

        return {
          success: true,
          data: result,
        };
      } catch (error) {
        console.error("خطأ في حفظ التحليل:", error);
        return {
          success: false,
          data: null,
          error: "فشل حفظ التحليل",
        };
      }
    }),

  /**
   * الحصول على سجل التحليلات السابقة
   */
  getAnalysisHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input, ctx }) => {
      try {
        const analyses = await getUserAnalyses(ctx.user.id, input.limit);
        return {
          success: true,
          data: analyses,
        };
      } catch (error) {
        console.error("خطأ في جلب السجل:", error);
        return {
          success: false,
          data: [],
          error: "فشل جلب السجل",
        };
      }
    }),
});

/**
 * API التفضيلات الشخصية
 */
const preferencesRouter = router({
  /**
   * الحصول على تفضيلات المستخدم
   */
  get: protectedProcedure.query(async ({ ctx }) => {
    try {
      const preferences = await getUserPreferences(ctx.user.id);
      return {
        success: true,
        data: preferences,
      };
    } catch (error) {
      console.error("خطأ في جلب التفضيلات:", error);
      return {
        success: false,
        data: null,
        error: "فشل جلب التفضيلات",
      };
    }
  }),

  /**
   * تحديث تفضيلات المستخدم
   */
  update: protectedProcedure
    .input(
      z.object({
        personalAllergies: z.string().optional(),
        favoriteFood: z.string().optional(),
        healthGoals: z.string().optional(),
        dailyCalorieTarget: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        await updateUserPreferences(ctx.user.id, input);
        return {
          success: true,
        };
      } catch (error) {
        console.error("خطأ في تحديث التفضيلات:", error);
        return {
          success: false,
          error: "فشل تحديث التفضيلات",
        };
      }
    }),
});

/**
 * تعريف جميع الـ APIs الرئيسية
 */
export const appRouter = router({
  // API النظام
  system: systemRouter,

  // API المصادقة
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // API الأغذية والتحليل
  food: foodRouter,

  // API التفضيلات
  preferences: preferencesRouter,
});

export type AppRouter = typeof appRouter;
