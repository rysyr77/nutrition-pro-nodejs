import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, AlertCircle, Droplets, Flame, Leaf, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";

/**
 * صفحة التحليل - تعرض نتائج التحليل الكاملة للغذاء
 * تحتوي على:
 * - المعلومات الغذائية الكاملة
 * - المكونات والمواد الضارة
 * - تنبيهات الحساسية
 * - البدائل الصحية المقترحة
 */
export default function Analysis() {
  const [, navigate] = useLocation();
  const [foodName, setFoodName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // الحصول على معاملات البحث من URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const food = params.get("food");
    const image = params.get("image");

    if (food) {
      setFoodName(decodeURIComponent(food));
      // هنا يتم استدعاء API للبحث عن الغذاء
      performAnalysis(decodeURIComponent(food));
    } else if (image) {
      setImageUrl(decodeURIComponent(image));
      // هنا يتم استدعاء API لتحليل الصورة
      analyzeImage(decodeURIComponent(image));
    }
  }, []);

  /**
   * دالة البحث والتحليل
   * تقوم بالبحث عن الغذاء في قاعدة البيانات وجلب المعلومات
   */
  const performAnalysis = async (food: string) => {
    setLoading(true);
    try {
      // هنا يتم استدعاء API للبحث
      // const result = await trpc.food.search.useQuery({ query: food });
      
      // بيانات وهمية للعرض (سيتم استبدالها بالبيانات الحقيقية)
      const mockData = {
        name: food,
        calories: 95,
        protein: 0.5,
        fat: 0.3,
        carbohydrates: 25,
        fiber: 4.4,
        healthScore: 85,
        ingredients: [
          { name: "ماء", safety: "safe" },
          { name: "ألياف", safety: "safe" },
          { name: "سكريات طبيعية", safety: "caution" }
        ],
        allergens: [],
        dangerousIngredients: [],
        alternatives: []
      };
      setAnalysisData(mockData);
    } catch (error) {
      console.error("خطأ في التحليل:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * دالة تحليل الصورة
   * تقوم بإرسال الصورة إلى API الذكاء الاصطناعي للتحليل
   */
  const analyzeImage = async (image: string) => {
    setLoading(true);
    try {
      // هنا يتم استدعاء API لتحليل الصورة باستخدام الذكاء الاصطناعي
      // const result = await trpc.food.analyzeImage.useMutation({ image });
      
      // بيانات وهمية للعرض
      const mockData = {
        name: "الطعام المكتشف من الصورة",
        calories: 150,
        protein: 10,
        fat: 5,
        carbohydrates: 20,
        fiber: 3,
        healthScore: 70,
        ingredients: [],
        allergens: [],
        dangerousIngredients: [],
        alternatives: []
      };
      setAnalysisData(mockData);
    } catch (error) {
      console.error("خطأ في تحليل الصورة:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحليل الطعام...</p>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Button 
            variant="outline" 
            onClick={() => navigate("/")}
            className="mb-8"
          >
            <Home className="w-4 h-4 mr-2" />
            العودة للرئيسية
          </Button>
          <Card className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">لم يتم العثور على بيانات للتحليل</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white" dir="rtl">
      {/* شريط التنقل */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate("/")}
          >
            <Home className="w-4 h-4 mr-2" />
            الرئيسية
          </Button>
          <h1 className="text-xl font-bold text-gray-900">نتائج التحليل</h1>
        </div>
      </nav>

      {/* المحتوى الرئيسي */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* رأس التحليل */}
        <Card className="mb-8 shadow-lg border-0">
          <CardHeader>
            <CardTitle className="text-3xl">{analysisData.name}</CardTitle>
            <CardDescription>
              تحليل شامل للمعلومات الغذائية والمكونات
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* درجة الصحة */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-700">درجة الصحة</span>
                <span className="text-3xl font-bold text-green-600">{analysisData.healthScore}/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-600 h-4 rounded-full transition-all"
                  style={{ width: `${analysisData.healthScore}%` }}
                ></div>
              </div>
            </div>

            {/* التنبيهات */}
            {analysisData.dangerousIngredients && analysisData.dangerousIngredients.length > 0 && (
              <Alert className="bg-red-50 border-red-200 mb-6">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  تحذير: تم اكتشاف {analysisData.dangerousIngredients.length} مادة ضارة في هذا الطعام
                </AlertDescription>
              </Alert>
            )}

            {analysisData.allergens && analysisData.allergens.length > 0 && (
              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  تحذير: قد يحتوي على مواد مسببة للحساسية
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* الأتابس للمعلومات المختلفة */}
        <Tabs defaultValue="nutrition" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="nutrition">المعلومات الغذائية</TabsTrigger>
            <TabsTrigger value="ingredients">المكونات</TabsTrigger>
            <TabsTrigger value="allergens">الحساسيات</TabsTrigger>
            <TabsTrigger value="alternatives">البدائل</TabsTrigger>
          </TabsList>

          {/* تاب المعلومات الغذائية */}
          <TabsContent value="nutrition">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* السعرات الحرارية */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-500" />
                    السعرات الحرارية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">
                    {analysisData.calories}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">سعرة حرارية لكل 100 جرام</p>
                </CardContent>
              </Card>

              {/* البروتين */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    البروتين
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {analysisData.protein}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">جرام لكل 100 جرام</p>
                </CardContent>
              </Card>

              {/* الدهون */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-green-500" />
                    الدهون
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {analysisData.fat}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">جرام لكل 100 جرام</p>
                </CardContent>
              </Card>

              {/* الكربوهيدرات */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">الكربوهيدرات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-yellow-600">
                    {analysisData.carbohydrates}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">جرام لكل 100 جرام</p>
                </CardContent>
              </Card>

              {/* الألياف */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">الألياف</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-700">
                    {analysisData.fiber}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">جرام لكل 100 جرام</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* تاب المكونات */}
          <TabsContent value="ingredients">
            <Card>
              <CardHeader>
                <CardTitle>المكونات المكتشفة</CardTitle>
              </CardHeader>
              <CardContent>
                {analysisData.ingredients && analysisData.ingredients.length > 0 ? (
                  <div className="space-y-3">
                    {analysisData.ingredients.map((ingredient: any, index: number) => (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <span className="font-medium text-gray-900">{ingredient.name}</span>
                        {ingredient.safety === "safe" && (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        )}
                        {ingredient.safety === "caution" && (
                          <AlertCircle className="w-5 h-5 text-yellow-600" />
                        )}
                        {ingredient.safety === "dangerous" && (
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">لم يتم اكتشاف مكونات محددة</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* تاب الحساسيات */}
          <TabsContent value="allergens">
            <Card>
              <CardHeader>
                <CardTitle>المواد المسببة للحساسية</CardTitle>
              </CardHeader>
              <CardContent>
                {analysisData.allergens && analysisData.allergens.length > 0 ? (
                  <div className="space-y-3">
                    {analysisData.allergens.map((allergen: any, index: number) => (
                      <Alert key={index} className="bg-red-50 border-red-200">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-red-800">
                          {allergen}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">لا توجد مواد معروفة مسببة للحساسية</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* تاب البدائل */}
          <TabsContent value="alternatives">
            <Card>
              <CardHeader>
                <CardTitle>البدائل الصحية المقترحة</CardTitle>
              </CardHeader>
              <CardContent>
                {analysisData.alternatives && analysisData.alternatives.length > 0 ? (
                  <div className="space-y-3">
                    {analysisData.alternatives.map((alternative: any, index: number) => (
                      <div 
                        key={index}
                        className="p-4 bg-green-50 border border-green-200 rounded-lg"
                      >
                        <p className="font-semibold text-gray-900 mb-2">
                          بدل {alternative.original}
                        </p>
                        <p className="text-green-800">
                          جرب: {alternative.suggestion}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">لا توجد بدائل مقترحة</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* أزرار العمل */}
        <div className="flex gap-4 mt-8 justify-center">
          <Button 
            onClick={() => navigate("/")}
            className="bg-green-600 hover:bg-green-700"
          >
            تحليل غذاء آخر
          </Button>
          <Button variant="outline">
            حفظ النتيجة
          </Button>
        </div>
      </div>
    </div>
  );
}
