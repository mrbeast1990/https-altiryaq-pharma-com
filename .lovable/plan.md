## نظرة عامة
تنفيذ ثلاث مجموعات من التحسينات: حفظ الطلبات في قاعدة البيانات، تشديد الأمان على الأسعار وإضافة استرجاع كلمة المرور، وتطوير لوحة الإدارة بالترقيم وتبويب الطلبات والتصدير إلى Excel.

---

## 1. حفظ الطلبات في قاعدة البيانات

### تغييرات قاعدة البيانات (Migration)
- إنشاء جدول `public.orders`:
  - `id`, `user_id`, `customer_name`, `customer_phone`, `customer_address`, `notes`
  - `total` (numeric)، `items` (jsonb يحوي قائمة المنتجات: id, name, price, quantity, subtotal)
  - `status` (enum: `new`, `processing`, `completed`, `cancelled`) افتراضي `new`
  - `created_at`, `updated_at` + Trigger للتحديث
- تفعيل RLS:
  - المستخدم المعتمد يستطيع إدراج طلب خاص به فقط (`auth.uid() = user_id`).
  - المستخدم يرى طلباته فقط.
  - المدير يرى ويُحدّث ويحذف كل الطلبات (`has_role(auth.uid(), 'admin')`).
- إنشاء فهرس على `created_at DESC` و `user_id`.

### تعديل `src/components/CartSheet.tsx`
- داخل `handleSend` يصبح async:
  1. التحقق من `user` و `isApproved`، وإلا إظهار رسالة وإيقاف العملية.
  2. `INSERT` في جدول `orders` مع كامل البيانات.
  3. **فقط** عند نجاح الـ insert: فتح رابط واتساب، ثم `clear()`، ثم إغلاق السلة.
  4. عند الفشل: toast بالخطأ، **عدم** مسح السلة، **عدم** فتح واتساب.

---

## 2. تشديد الأمان وإضافة استرجاع كلمة المرور

### إخفاء `price` عن غير المعتمدين على مستوى قاعدة البيانات
الحل التقني (RLS لا يمنع أعمدة، لذا نستخدم نمط View + سياسة مقيّدة):

1. تعديل سياسة SELECT الحالية على `products`:
   - حذف `Anyone can view products`.
   - سياسة جديدة: المستخدم يقرأ كل الأعمدة فقط إذا `public.is_approved(auth.uid())` أو `public.has_role(auth.uid(), 'admin')`.
2. إنشاء `public.products_public` كـ View (`security_invoker=on`) يستثني `price` و `original_price` ويُتاح للجميع (`anon`, `authenticated`).
3. تحديث `src/pages/Store.tsx`:
   - المستخدم غير المسجّل أو غير المعتمد → القراءة من `products_public` (بدون أسعار).
   - المستخدم المعتمد والمدير → القراءة من `products` (مع الأسعار).

### استرجاع كلمة المرور في `src/pages/Auth.tsx`
- إضافة Tab/رابط "نسيت كلمة المرور؟" يفتح نموذجاً مبسطاً يطلب البريد ويستدعي:
  ```
  supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/reset` })
  ```
- إنشاء صفحة جديدة `src/pages/ResetPassword.tsx` تستقبل المستخدم بعد الضغط على رابط البريد، تعرض حقلَي كلمة مرور جديدة وتأكيد، وتستدعي `supabase.auth.updateUser({ password })`.
- إضافة المسار `/auth/reset` في `src/App.tsx`.
- يتطلب تفعيل قوالب البريد المخصصة عبر Lovable Cloud (سأقوم بذلك بعد موافقتك تلقائياً).

---

## 3. تطوير لوحة الإدارة `src/pages/Admin.tsx`

### الترقيم (Pagination)
- استخدام `range()` من Supabase مع `count: 'exact'` لكل من المنتجات والمستخدمين والطلبات.
- ثابت `PAGE_SIZE = 20`.
- مكوّن `Pagination` من `src/components/ui/pagination.tsx` لكل تبويب.
- حالة منفصلة لكل تبويب: `productsPage`, `usersPage`, `ordersPage`.

### تبويب جديد "الطلبات الواردة"
- إضافة `<TabsTrigger value="orders">` مع عدّاد للطلبات الجديدة (`status = new`).
- لكل طلب: اسم العميل، الهاتف، العنوان، الإجمالي، التاريخ، قائمة المنتجات (قابلة للطي)، وأزرار لتغيير `status` (جديد → قيد المعالجة → مكتمل / ملغى).

### زر التصدير إلى Excel
- تثبيت مكتبة `xlsx` (SheetJS).
- زر "تصدير الطلبات" وزر "تصدير المستخدمين" داخل التبويب المناسب.
- يجلب كل البيانات (وليس الصفحة فقط) ويولّد ملف `.xlsx` مع أعمدة عربية واضحة عبر `XLSX.utils.json_to_sheet` ثم `XLSX.writeFile`.

---

## القسم التقني المختصر

| البند | الملف/المكان |
|---|---|
| جدول orders + RLS + enum | Migration جديدة |
| تشديد سياسة products SELECT | Migration |
| products_public view | Migration |
| إدراج الطلب قبل واتساب | `CartSheet.tsx` |
| استرجاع كلمة المرور | `Auth.tsx` + `ResetPassword.tsx` + `App.tsx` |
| ترقيم + تبويب طلبات + تصدير | `Admin.tsx` + مكتبة `xlsx` |

### نقاط حرجة
- `clear()` للسلة **لن** يُستدعى إلا بعد نجاح insert في جدول orders.
- View `products_public` يمنع تسريب الأسعار حتى من خلال طلبات HTTP المباشرة.
- التصدير يتم على جانب العميل (لا حاجة لـ Edge Function).

هل أبدأ بالتنفيذ؟