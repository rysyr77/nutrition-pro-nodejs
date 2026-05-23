import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Home, Trash2, Calendar, TrendingUp, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

/**
 * صفحة السجل والتاريخ
 * تعرض جميع التحليلات السابقة للمستخدم
 * يمكن للمستخدم مراجعة التحليلات القديمة والاطلاع على تقدمه الصحي
 */
export default function History() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  // جلب السجل عند تحميل الصفحة
  useEffect(() => {
    loadAnalysisHistory();
  }, []);

  /**
   * دالة جلب سجل التحليلات
   */
  const loadAnalysisHistory = async () => {
    setLoading(true);
    try {
      // هنا يتم استدعاء API لجلب السجل
      // const result = await trpc.food.getAnalysisHistory.useQuery({ limit: 50 });
      
      // بيانات وهمية للعرض (سيتم استبدالها بالبيانات الحقيقية)
      const mockData = [
        {
          id: 1,
          foodName: "تفاح أحمر",
          healthScore: 95,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
          containsDangerousIngredients: 0,
          containsAllergens: 0,
        },
        {
          id: 2,
          foodName: "برجر دجاج",
          healthScore: 65,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
          containsDangerousIngredients: 1,
          containsAllergens: 0,
        },
        {
          id: 3,
          foodName: "سلطة خضراء",
          healthScore: 90,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
          containsDangerousIngredients: 0,
          containsAllergens: 0,
        },
      ];
      setAnalyses(mockData);
    } catch (error) {
      console.error("خطأ في جلب السجل:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * دالة حذف تحليل
   */
  const handleDelete = (id: number) => {
    setAnalyses(analyses.filter((a) => a.id !== id));
  };

  /**
   * دالة تصفية التحليلات
   */
  const getFilteredAnalyses = () => {
    switch (filter) {
      case "healthy":
        return analyses.filter((a) => a.healthScore >= 80);
      case "caution":
        return analyses.filter((a) => a.healthScore >= 50 && a.healthScore < 80);
      case "dangerous":
        return analyses.filter((a) => a.healthScore < 50);
      case "allergens":
        return analyses.filter((a) => a.containsAllergens === 1);
      default:
        return analyses;
    }
  };

  const filteredAnalyses = getFilteredAnalyses();

  // حساب الإحصائيات
  const stats = {
    total: analyses.length,
    averageScore:
      analyses.length > 0
        ? Math.round(
            analyses.reduce((sum, a) => sum + a.healthScore, 0) / analyses.length
          )
        : 0,
    healthy: analyses.filter((a) => a.healthScore >= 80).length,
    withAllergens: analyses.filter((a) => a.containsAllergens === 1).length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل السجل...</p>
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
          <h1 className="text-xl font-bold text-gray-900">سجل التحليلات</h1>
        </div>
      </nav>

      {/* المحتوى الرئيسي */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* إجمالي التحليلات */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">إجمالي التحليلات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
            </CardContent>
          </Card>

          {/* متوسط درجة الصحة */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">متوسط درجة الصحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.averageScore}</div>
            </CardContent>
          </Card>

          {/* الأغذية الصحية */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">أغذية صحية</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-700">{stats.healthy}</div>
            </CardContent>
          </Card>

          {/* الأغذية مع حساسيات */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">مع حساسيات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{stats.withAllergens}</div>
            </CardContent>
          </Card>
        </div>

        {/* الأتابس للتصفية */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>السجل الكامل</CardTitle>
            <CardDescription>
              عرض جميع التحليلات السابقة مع إمكانية التصفية
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all">الكل ({analyses.length})</TabsTrigger>
                <TabsTrigger value="healthy">صحي ({stats.healthy})</TabsTrigger>
                <TabsTrigger value="caution">حذر</TabsTrigger>
                <TabsTrigger value="dangerous">خطير</TabsTrigger>
                <TabsTrigger value="allergens">حساسيات ({stats.withAllergens})</TabsTrigger>
              </TabsList>

              {/* محتوى الأتابس */}
              <TabsContent value={filter} className="mt-6">
                {filteredAnalyses.length > 0 ? (
                  <div className="space-y-4">
                    {filteredAnalyses.map((analysis) => (
                      <div
                        key={analysis.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          {/* معلومات التحليل */}
                          <div className="flex-1">
                            <div className="flex items-center gap-4 mb-3">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {analysis.foodName}
                              </h3>
                              
                              {/* درجة الصحة */}
                              <div className="flex items-center gap-2">
                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full transition-all ${
                                      analysis.healthScore >= 80
                                        ? "bg-green-600"
                                        : analysis.healthScore >= 50
                                        ? "bg-yellow-600"
                                        : "bg-red-600"
                                    }`}
                                    style={{ width: `${analysis.healthScore}%` }}
                                  ></div>
                                </div>
                                <span className="font-bold text-gray-900">
                                  {analysis.healthScore}/100
                                </span>
                              </div>
                            </div>

                            {/* التاريخ والتنبيهات */}
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(analysis.createdAt).toLocaleDateString("ar-SA")}
                              </span>
                              
                              {analysis.containsDangerousIngredients > 0 && (
                                <span className="flex items-center gap-1 text-red-600">
                                  <AlertTriangle className="w-4 h-4" />
                                  مواد ضارة
                                </span>
                              )}
                              
                              {analysis.containsAllergens > 0 && (
                                <span className="flex items-center gap-1 text-orange-600">
                                  <AlertTriangle className="w-4 h-4" />
                                  حساسيات
                                </span>
                              )}
                            </div>
                          </div>

                          {/* الأزرار */}
                          <div className="flex gap-2 mr-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/analysis?food=${analysis.foodName}`)}
                            >
                              عرض التفاصيل
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDelete(analysis.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      لا توجد تحليلات بهذا المعيار
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* زر العودة */}
        <div className="text-center">
          <Button 
            onClick={() => navigate("/")}
            className="bg-green-600 hover:bg-green-700"
          >
            تحليل غذاء جديد
          </Button>
        </div>
      </div>
    </div>
  );
}
