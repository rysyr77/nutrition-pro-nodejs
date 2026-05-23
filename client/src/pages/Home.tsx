import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Apple, Camera, Search, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

/**
 * الصفحة الرئيسية لتطبيق نوتري سكان برو
 * تحتوي على واجهة البحث والتحليل الرئيسية
 * تدعم البحث عن الأغذية ورفع الصور للتحليل
 */
export default function Home() {
  // الحصول على معلومات المستخدم الحالي
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  // حالة البحث عن الأغذية
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("search");

  // معالج البحث عن الغذاء
  const handleSearch = () => {
    if (searchQuery.trim()) {
      // الانتقال إلى صفحة النتائج مع اسم الغذاء
      navigate(`/analysis?food=${encodeURIComponent(searchQuery)}`);
    }
  };

  // معالج رفع الصورة
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // يتم معالجة الصورة وإرسالها للتحليل
      const reader = new FileReader();
      reader.onload = (event) => {
        // يتم تمرير الصورة إلى صفحة التحليل
        navigate(`/analysis?image=${encodeURIComponent(event.target?.result as string)}`);
      };
      reader.readAsDataURL(file);
    }
  };

  // إذا كان المستخدم غير مسجل دخول، عرض صفحة الترحيب
  if (!isAuthenticated && !loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center" dir="rtl">
        <div className="text-center max-w-md">
          <Apple className="w-16 h-16 text-green-600 mx-auto mb-6" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">نوتري سكان برو</h1>
          <p className="text-gray-600 mb-8">محلل الأغذية الذكي - اكتشف صحة طعامك بسهولة</p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg"
          >
            تسجيل الدخول
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white" dir="rtl">
      {/* شريط التنقل */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Apple className="w-6 h-6 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">نوتري سكان برو</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline"
              onClick={() => navigate("/history")}
            >
              السجل
            </Button>
            <span className="text-sm text-gray-600">{user?.name}</span>
          </div>
        </div>
      </nav>

      {/* المحتوى الرئيسي */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* العنوان الرئيسي */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">حلل طعامك الآن</h2>
          <p className="text-xl text-gray-600">اكتشف المعلومات الغذائية والتنبيهات الصحية بسهولة</p>
        </div>

        {/* نموذج البحث والتحليل */}
        <Card className="max-w-2xl mx-auto mb-12">
          <CardHeader>
            <CardTitle>ابدأ التحليل</CardTitle>
            <CardDescription>ابحث عن غذاء أو رفع صورة للتحليل الفوري</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="search">البحث</TabsTrigger>
                <TabsTrigger value="image">رفع صورة</TabsTrigger>
              </TabsList>

              {/* تبويب البحث */}
              <TabsContent value="search" className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="ابحث عن اسم الغذاء..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSearch}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    بحث
                  </Button>
                </div>
              </TabsContent>

              {/* تبويب رفع الصورة */}
              <TabsContent value="image" className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">اسحب صورة الطعام هنا أو اضغط للاختيار</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <Button 
                    onClick={() => document.getElementById("image-upload")?.click()}
                    variant="outline"
                  >
                    اختر صورة
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* الميزات الرئيسية */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* الميزة الأولى */}
          <Card>
            <CardHeader>
              <TrendingUp className="w-8 h-8 text-green-600 mb-2" />
              <CardTitle>درجة الصحة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">احصل على درجة صحية شاملة لكل غذاء من 0 إلى 100</p>
            </CardContent>
          </Card>

          {/* الميزة الثانية */}
          <Card>
            <CardHeader>
              <AlertCircle className="w-8 h-8 text-red-600 mb-2" />
              <CardTitle>التنبيهات الذكية</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">تنبيهات فورية عن المواد الضارة والحساسيات</p>
            </CardContent>
          </Card>

          {/* الميزة الثالثة */}
          <Card>
            <CardHeader>
              <Zap className="w-8 h-8 text-yellow-600 mb-2" />
              <CardTitle>البدائل الصحية</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">اقتراحات لبدائل صحية للمكونات الضارة</p>
            </CardContent>
          </Card>
        </div>

        {/* الإحصائيات السريعة */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">500+</div>
                <p className="text-sm text-gray-600">أغذية في قاعدة البيانات</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">1000+</div>
                <p className="text-sm text-gray-600">مكون غذائي</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">50+</div>
                <p className="text-sm text-gray-600">نوع حساسية</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">100+</div>
                <p className="text-sm text-gray-600">بديل صحي</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
