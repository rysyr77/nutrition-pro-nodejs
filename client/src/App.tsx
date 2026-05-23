import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Analysis from "./pages/Analysis";
import History from "./pages/History";

function Router() {
  // تحديد المسارات المتاحة في التطبيق
  return (
    <Switch>
      {/* الصفحة الرئيسية - تحتوي على واجهة البحث والتحليل */}
      <Route path={"/"} component={Home} />
      
      {/* صفحة التحليل - تعرض نتائج تحليل الغذاء التفصيلية */}
      <Route path={"/analysis"} component={Analysis} />
      
      {/* صفحة السجل والتاريخ - تعرض جميع التحليلات السابقة */}
      <Route path={"/history"} component={History} />
      
      {/* صفحة الخطأ 404 */}
      <Route path={"/404"} component={NotFound} />
      
      {/* المسار الافتراضي للصفحات غير الموجودة */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
