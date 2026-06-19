# 🎯 مخططات UML المتقدمة
## نظام التغذية الذكي المتطور (NutriScan Pro)

---

## 1️⃣ مخطط الحالات الاستخدامية (Use Case Diagram)

```mermaid
graph TB
    User["👤 المستخدم"]
    Doctor["👨‍⚕️ الدكتور"]
    Admin["👨‍💼 المدير"]
    System["🖥️ النظام"]
    
    User -->|تسجيل الدخول| System
    User -->|البحث عن الأغذية| System
    User -->|رفع صورة الطعام| System
    User -->|عرض النتائج| System
    User -->|عرض السجل| System
    User -->|حفظ التفضيلات| System
    
    Doctor -->|تسجيل الدخول| System
    Doctor -->|عرض المرضى| System
    Doctor -->|متابعة التغذية| System
    Doctor -->|إضافة التنبيهات| System
    Doctor -->|إرسال التوصيات| System
    
    Admin -->|تسجيل الدخول| System
    Admin -->|إدارة المستخدمين| System
    Admin -->|إدارة الأطباء| System
    Admin -->|إدارة الأمراض| System
    Admin -->|عرض الإحصائيات| System
```

---

## 2️⃣ مخطط الفئات (Class Diagram)

```mermaid
classDiagram
    class User {
        -id: int
        -openId: string
        -name: string
        -email: string
        -role: Role
        -createdAt: Date
        +login()
        +logout()
        +updateProfile()
        +getAnalysisHistory()
    }
    
    class Analysis {
        -id: int
        -userId: int
        -foodId: int
        -foodName: string
        -imageUrl: string
        -analysisResult: JSON
        -healthScore: int
        -containsDangerousIngredients: boolean
        -containsAllergens: boolean
        +getHealthScore()
        +getAlerts()
        +getRecommendations()
        +getAlternatives()
    }
    
    class Food {
        -id: int
        -nameAr: string
        -nameEn: string
        -description: string
        -calories: int
        -protein: int
        -fat: int
        -carbohydrates: int
        -fiber: int
        +getHealthScore()
        +getAllergens()
        +getDangerousIngredients()
    }
    
    class Disease {
        -id: int
        -nameAr: string
        -nameEn: string
        -description: string
        -forbiddenFoods: Food[]
        +getForbiddenFoods()
        +getWarnings()
    }
    
    class Alert {
        -id: int
        -userId: int
        -analysisId: int
        -type: AlertType
        -message: string
        -severity: Severity
        +sendNotification()
    }
    
    class Recommendation {
        -id: int
        -userId: int
        -type: string
        -content: string
        -createdAt: Date
        +getRecommendations()
    }
    
    User "1" --> "*" Analysis: يمتلك
    Analysis "1" --> "1" Food: يحلل
    Food "*" --> "*" Disease: يحتوي على
    User "1" --> "*" Alert: يتلقى
    User "1" --> "*" Recommendation: يتلقى
```

---

## 3️⃣ مخطط التسلسل (Sequence Diagram)

```mermaid
sequenceDiagram
    participant User as المستخدم
    participant Frontend as الواجهة الأمامية
    participant Backend as الخادم
    participant AI as الذكاء الاصطناعي
    participant Database as قاعدة البيانات
    
    User->>Frontend: رفع صورة الطعام
    Frontend->>Backend: إرسال الصورة
    Backend->>AI: تحليل الصورة
    AI-->>Backend: نتائج التحليل
    Backend->>Database: البحث عن الغذاء
    Database-->>Backend: بيانات الغذاء
    Backend->>Backend: حساب درجة الصحة
    Backend->>Backend: كشف الحساسيات
    Backend->>Backend: اقتراح البدائل
    Backend-->>Frontend: النتائج الكاملة
    Frontend-->>User: عرض النتائج
```

---

## 4️⃣ مخطط الحالات (State Diagram)

```mermaid
stateDiagram-v2
    [*] --> NotLoggedIn
    
    NotLoggedIn --> LoggedIn: تسجيل الدخول
    
    LoggedIn --> SearchingFood: البحث عن غذاء
    SearchingFood --> ViewingResults: عرض النتائج
    ViewingResults --> SaveAnalysis: حفظ التحليل
    SaveAnalysis --> LoggedIn: العودة للصفحة الرئيسية
    
    LoggedIn --> UploadingImage: رفع صورة
    UploadingImage --> Analyzing: تحليل الصورة
    Analyzing --> ViewingResults: عرض النتائج
    
    LoggedIn --> ViewingHistory: عرض السجل
    ViewingHistory --> LoggedIn: العودة
    
    LoggedIn --> ViewingAlerts: عرض التنبيهات
    ViewingAlerts --> LoggedIn: العودة
    
    LoggedIn --> LoggedOut: تسجيل الخروج
    LoggedOut --> [*]
```

---

## 5️⃣ مخطط المكونات (Component Diagram)

```mermaid
graph TB
    subgraph Frontend["🎨 الواجهة الأمامية"]
        UI["واجهة المستخدم"]
        Search["محرك البحث"]
        ImageUpload["رفع الصور"]
        Results["عرض النتائج"]
    end
    
    subgraph Backend["🔧 الخادم"]
        API["REST API"]
        Auth["المصادقة"]
        Analysis["محرك التحليل"]
        Recommendations["محرك التوصيات"]
    end
    
    subgraph AI["🤖 الذكاء الاصطناعي"]
        GoogleVision["Google Vision API"]
        OpenAI["OpenAI GPT"]
        HuggingFace["Hugging Face"]
    end
    
    subgraph Data["💾 البيانات"]
        MySQL["قاعدة البيانات"]
        Cache["الذاكرة المؤقتة"]
        Storage["التخزين السحابي"]
    end
    
    subgraph External["🌐 الخدمات الخارجية"]
        USDA["USDA FoodData"]
        OAuth["Manus OAuth"]
    end
    
    UI --> API
    Search --> API
    ImageUpload --> API
    Results --> API
    
    API --> Auth
    API --> Analysis
    API --> Recommendations
    
    Analysis --> GoogleVision
    Analysis --> HuggingFace
    Recommendations --> OpenAI
    
    API --> MySQL
    API --> Cache
    API --> Storage
    
    Analysis --> USDA
    Auth --> OAuth
```

---

## 6️⃣ مخطط النشر (Deployment Diagram)

```mermaid
graph TB
    subgraph Client["📱 جهاز المستخدم"]
        Browser["متصفح الويب"]
    end
    
    subgraph Server["🖥️ خادم الويب"]
        WebServer["Apache/Nginx"]
        PHPEngine["محرك PHP"]
        NodeServer["خادم Node.js"]
    end
    
    subgraph Database["🗄️ قاعدة البيانات"]
        MySQL["MySQL Server"]
        Backup["نسخة احتياطية"]
    end
    
    subgraph Cloud["☁️ الخدمات السحابية"]
        GoogleVision["Google Vision API"]
        OpenAI["OpenAI API"]
        Storage["AWS S3"]
    end
    
    subgraph Monitor["📊 المراقبة"]
        Logs["سجلات الأنظمة"]
        Analytics["تحليلات الأداء"]
    end
    
    Browser -->|HTTP/HTTPS| WebServer
    WebServer --> PHPEngine
    WebServer --> NodeServer
    PHPEngine --> MySQL
    NodeServer --> MySQL
    MySQL --> Backup
    PHPEngine --> GoogleVision
    PHPEngine --> OpenAI
    PHPEngine --> Storage
    WebServer --> Logs
    WebServer --> Analytics
```

---

## 7️⃣ مخطط النشاط (Activity Diagram)

```mermaid
graph TD
    Start([بداية]) --> Login[تسجيل الدخول]
    Login --> Choice{اختيار العملية}
    
    Choice -->|البحث| Search[البحث عن غذاء]
    Search --> SearchDB[البحث في قاعدة البيانات]
    SearchDB --> DisplayResults[عرض النتائج]
    
    Choice -->|رفع صورة| Upload[رفع صورة الطعام]
    Upload --> Analyze[تحليل الصورة بالذكاء الاصطناعي]
    Analyze --> Extract[استخراج المعلومات]
    Extract --> DisplayResults
    
    Choice -->|السجل| History[عرض السجل السابق]
    History --> DisplayResults
    
    DisplayResults --> CheckHealth{فحص درجة الصحة}
    CheckHealth -->|منخفضة| Alert[إرسال تنبيه]
    CheckHealth -->|عالية| Recommend[إرسال توصية]
    
    Alert --> Save[حفظ التحليل]
    Recommend --> Save
    
    Save --> Choice
    Choice -->|تسجيل خروج| Logout[تسجيل الخروج]
    Logout --> End([النهاية])
```

---

## 8️⃣ مخطط التفاعل (Interaction Diagram)

```mermaid
graph LR
    User["👤 المستخدم"]
    Frontend["🎨 الواجهة"]
    Backend["🔧 الخادم"]
    AI["🤖 الذكاء الاصطناعي"]
    DB["💾 قاعدة البيانات"]
    
    User -->|1. رفع صورة| Frontend
    Frontend -->|2. إرسال الطلب| Backend
    Backend -->|3. تحليل الصورة| AI
    AI -->|4. النتائج| Backend
    Backend -->|5. البحث عن الغذاء| DB
    DB -->|6. بيانات الغذاء| Backend
    Backend -->|7. معالجة البيانات| Backend
    Backend -->|8. النتائج النهائية| Frontend
    Frontend -->|9. عرض النتائج| User
```

---

## 📊 جدول مقارنة المخططات

| المخطط | الهدف | الاستخدام |
|--------|--------|----------|
| Use Case | عرض الحالات الاستخدامية | تحديد المتطلبات |
| Class | هيكل البيانات والفئات | التصميم الكائني |
| Sequence | تسلسل العمليات | فهم التفاعلات |
| State | حالات النظام | تتبع التغييرات |
| Component | المكونات والترابط | معمارية النظام |
| Deployment | بيئة التشغيل | النشر والاستضافة |
| Activity | تدفق العمليات | عمليات العمل |
| Interaction | التفاعلات بين الأجزاء | التواصل بين المكونات |

---

**آخر تحديث:** 2026-06-13
**الإصدار:** 2.0
