import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Loader2, LogOut, Plus, Trash2, Edit, ArrowRight, Upload, ShieldAlert, ArrowUp, ArrowDown, MapPin, Check, X, Download, ChevronLeft, ChevronRight, Package, Eye } from "lucide-react";
import * as XLSX from "xlsx";

interface Category { id: string; name: string; slug: string; display_order: number; }
interface Product {
  id: string; name: string; description: string | null; price: number;
  original_price: number | null; stock: number; in_stock: boolean;
  image_url: string | null; category_id: string | null; is_featured: boolean;
  display_order: number;
}
interface Profile {
  id: string; user_id: string; full_name: string | null; phone: string | null;
  address: string | null; latitude: number | null; longitude: number | null;
  status: "pending" | "approved" | "rejected"; created_at: string;
}
interface OrderItem { id: string; name: string; price: number; quantity: number; subtotal: number; }
interface Order {
  id: string; user_id: string;
  customer_name: string; customer_phone: string; customer_address: string;
  notes: string | null; total: number; items: OrderItem[];
  status: "new" | "processing" | "completed" | "cancelled";
  created_at: string;
}

const PAGE_SIZE = 20;

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Counts for pagination
  const [productsCount, setProductsCount] = useState(0);
  const [profilesCount, setProfilesCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [pendingUsersCount, setPendingUsersCount] = useState(0);

  // Pagination state per tab
  const [productsPage, setProductsPage] = useState(0);
  const [usersPage, setUsersPage] = useState(0);
  const [ordersPage, setOrdersPage] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/admin/login");
  }, [user, loading, navigate]);

  const loadCategories = async () => {
    const { data } = await supabase.from("categories").select("*").order("display_order");
    if (data) setCategories(data);
  };

  const loadProducts = async (page = productsPage) => {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from("products")
      .select("*", { count: "exact" })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (data) setProducts(data as Product[]);
    if (count !== null) setProductsCount(count);
  };

  const loadUsers = async (page = usersPage) => {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (data) setProfiles(data as Profile[]);
    if (count !== null) setProfilesCount(count);
    const { count: pending } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    if (pending !== null) setPendingUsersCount(pending);
  };

  const loadOrders = async (page = ordersPage) => {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from("orders")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (data) setOrders(data as unknown as Order[]);
    if (count !== null) setOrdersCount(count);
    const { count: nc } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "new");
    if (nc !== null) setNewOrdersCount(nc);
  };

  const loadData = async () => {
    await Promise.all([loadCategories(), loadProducts(0), loadUsers(0), loadOrders(0)]);
    setProductsPage(0); setUsersPage(0); setOrdersPage(0);
  };

  useEffect(() => { if (isAdmin) loadProducts(productsPage); }, [productsPage, isAdmin]);
  useEffect(() => { if (isAdmin) loadUsers(usersPage); }, [usersPage, isAdmin]);
  useEffect(() => { if (isAdmin) loadOrders(ordersPage); }, [ordersPage, isAdmin]);

  const updateOrderStatus = async (id: string, status: Order["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم تحديث حالة الطلب" });
    loadOrders();
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("حذف هذا الطلب نهائياً؟")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم الحذف" });
    loadOrders();
  };

  const exportOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (!data || data.length === 0) { toast({ title: "لا توجد طلبات للتصدير" }); return; }
    const rows = (data as unknown as Order[]).map((o) => ({
      "رقم الطلب": o.id,
      "اسم العميل": o.customer_name,
      "الهاتف": o.customer_phone,
      "العنوان": o.customer_address,
      "ملاحظات": o.notes ?? "",
      "الإجمالي (د.ل)": Number(o.total),
      "الحالة": o.status,
      "المنتجات": (o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(" | "),
      "التاريخ": new Date(o.created_at).toLocaleString("ar-LY"),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الطلبات");
    XLSX.writeFile(wb, `orders-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportUsers = async () => {
    const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (!data || data.length === 0) { toast({ title: "لا يوجد مستخدمون للتصدير" }); return; }
    const rows = (data as Profile[]).map((u) => ({
      "الاسم": u.full_name ?? "",
      "الهاتف": u.phone ?? "",
      "العنوان": u.address ?? "",
      "خط العرض": u.latitude ?? "",
      "خط الطول": u.longitude ?? "",
      "الحالة": u.status,
      "تاريخ التسجيل": new Date(u.created_at).toLocaleString("ar-LY"),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المستخدمون");
    XLSX.writeFile(wb, `users-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const setUserStatus = async (id: string, status: "approved" | "pending" | "rejected") => {
    const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم تحديث حالة المستخدم" });
    loadUsers();
  };

  useEffect(() => { if (isAdmin) { loadCategories(); } }, [isAdmin]);

  const moveCategory = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const a = categories[index];
    const b = categories[target];
    // Swap display_order values
    const { error: e1 } = await supabase.from("categories").update({ display_order: b.display_order }).eq("id", a.id);
    const { error: e2 } = await supabase.from("categories").update({ display_order: a.display_order }).eq("id", b.id);
    if (e1 || e2) {
      toast({ title: "خطأ في الترتيب", description: (e1 || e2)?.message, variant: "destructive" });
      return;
    }
    loadData();
  };

  const moveProduct = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= products.length) return;
    const a = products[index];
    const b = products[target];
    const ao = a.display_order ?? index;
    const bo = b.display_order ?? target;
    const { error: e1 } = await supabase.from("products").update({ display_order: bo }).eq("id", a.id);
    const { error: e2 } = await supabase.from("products").update({ display_order: ao }).eq("id", b.id);
    if (e1 || e2) {
      toast({ title: "خطأ في الترتيب", description: (e1 || e2)?.message, variant: "destructive" });
      return;
    }
    loadData();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 font-cairo" dir="rtl">
        <Card className="p-8 max-w-md text-center space-y-4">
          <ShieldAlert className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-bold">صلاحية غير كافية</h1>
          <p className="text-muted-foreground text-sm">
            حسابك ليس مديراً. يجب أن يقوم مدير حالي بمنحك صلاحية الإدارة من قاعدة البيانات (إضافة سجل في جدول user_roles بالدور admin).
          </p>
          <p className="text-xs text-muted-foreground break-all">معرف المستخدم: {user.id}</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleLogout}>تسجيل الخروج</Button>
            <Button asChild className="flex-1"><Link to="/">الرئيسية</Link></Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-cairo" dir="rtl">
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="container flex items-center justify-between h-14">
          <h1 className="font-bold text-foreground">لوحة الإدارة</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/store" className="gap-1"><ArrowRight className="h-4 w-4" />المتجر</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-1">
              <LogOut className="h-4 w-4" />خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Tabs defaultValue="products">
          <TabsList>
            <TabsTrigger value="products">المنتجات ({productsCount})</TabsTrigger>
            <TabsTrigger value="categories">الفئات ({categories.length})</TabsTrigger>
            <TabsTrigger value="users">المستخدمون ({pendingUsersCount})</TabsTrigger>
            <TabsTrigger value="orders">الطلبات ({newOrdersCount})</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            <div className="flex justify-end">
              <ProductDialog categories={categories} onSaved={loadData} />
            </div>
            {products.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground">لا توجد منتجات بعد. أضف أول منتج.</Card>
            ) : (
              <div className="grid gap-3">
                {products.map((p, idx) => (
                  <Card key={p.id} className="p-4 flex gap-3 items-center">
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" disabled={idx === 0} onClick={() => moveProduct(idx, -1)}>
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" disabled={idx === products.length - 1} onClick={() => moveProduct(idx, 1)}>
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="w-16 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                      {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{p.name}</p>
                        {p.is_featured && <Badge variant="secondary">مميز</Badge>}
                        {!p.in_stock && <Badge variant="destructive">نافد</Badge>}
                      </div>
                      <p className="text-sm text-primary font-bold">{Number(p.price).toFixed(2)} د.ل
                        {p.original_price && <span className="text-xs text-muted-foreground line-through mr-2">{Number(p.original_price).toFixed(2)}</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">المخزون: {p.stock}</p>
                    </div>
                    <ProductDialog product={p} categories={categories} onSaved={loadData} />
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={async () => {
                      if (!confirm(`حذف ${p.name}؟`)) return;
                      const { error } = await supabase.from("products").delete().eq("id", p.id);
                      if (error) toast({ title: "خطأ", description: error.message, variant: "destructive" });
                      else { toast({ title: "تم الحذف" }); loadData(); }
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            )}
            <PaginationBar page={productsPage} setPage={setProductsPage} total={productsCount} />
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-end">
              <CategoryDialog onSaved={loadData} />
            </div>
            {categories.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground">لا توجد فئات بعد.</Card>
            ) : (
              <div className="grid gap-2">
                {categories.map((c, idx) => (
                  <Card key={c.id} className="p-3 flex items-center gap-2">
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" disabled={idx === 0} onClick={() => moveCategory(idx, -1)}>
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" disabled={idx === categories.length - 1} onClick={() => moveCategory(idx, 1)}>
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.slug} · ترتيب: {c.display_order}</p>
                    </div>
                    <CategoryDialog category={c} onSaved={loadData} />
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={async () => {
                      if (!confirm(`حذف ${c.name}؟`)) return;
                      const { error } = await supabase.from("categories").delete().eq("id", c.id);
                      if (error) toast({ title: "خطأ", description: error.message, variant: "destructive" });
                      else { toast({ title: "تم الحذف" }); loadData(); }
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" className="gap-1" onClick={exportUsers}>
                <Download className="h-4 w-4" />تصدير Excel
              </Button>
            </div>
            {profiles.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground">لا يوجد مستخدمون مسجلون.</Card>
            ) : (
              <div className="grid gap-3">
                {profiles.map((u) => (
                  <Card key={u.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{u.full_name || "—"}</p>
                          <Badge variant={u.status === "approved" ? "default" : u.status === "pending" ? "secondary" : "destructive"}>
                            {u.status === "approved" ? "مقبول" : u.status === "pending" ? "معلق" : "مرفوض"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">📞 {u.phone || "—"}</p>
                        <p className="text-sm text-muted-foreground">📍 {u.address || "—"}</p>
                        {u.latitude != null && u.longitude != null && (
                          <a
                            href={`https://maps.google.com/?q=${u.latitude},${u.longitude}`}
                            target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary mt-1"
                          >
                            <MapPin className="h-3 w-3" />
                            {u.latitude.toFixed(5)}, {u.longitude.toFixed(5)}
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {u.status !== "approved" && (
                          <Button size="sm" onClick={() => setUserStatus(u.id, "approved")} className="gap-1">
                            <Check className="h-3 w-3" />قبول
                          </Button>
                        )}
                        {u.status !== "rejected" && (
                          <Button size="sm" variant="destructive" onClick={() => setUserStatus(u.id, "rejected")} className="gap-1">
                            <X className="h-3 w-3" />رفض
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            <PaginationBar page={usersPage} setPage={setUsersPage} total={profilesCount} />
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" className="gap-1" onClick={exportOrders}>
                <Download className="h-4 w-4" />تصدير Excel
              </Button>
            </div>
            {orders.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground">
                <Package className="h-10 w-10 mx-auto mb-2 opacity-30" />
                لا توجد طلبات بعد.
              </Card>
            ) : (
              <div className="grid gap-3">
                {orders.map((o) => (
                  <Card key={o.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{o.customer_name}</p>
                          <Badge variant={
                            o.status === "new" ? "default" :
                            o.status === "processing" ? "secondary" :
                            o.status === "completed" ? "outline" : "destructive"
                          }>
                            {o.status === "new" ? "جديد" :
                             o.status === "processing" ? "قيد المعالجة" :
                             o.status === "completed" ? "مكتمل" : "ملغى"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">📞 {o.customer_phone}</p>
                        <p className="text-sm text-muted-foreground">📍 {o.customer_address}</p>
                        {o.notes && <p className="text-xs text-muted-foreground">📝 {o.notes}</p>}
                        <p className="text-sm font-bold text-primary mt-1">
                          الإجمالي: {Number(o.total).toFixed(2)} د.ل
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(o.created_at).toLocaleString("ar-LY")}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Button size="sm" variant="ghost" className="gap-1"
                          onClick={() => setExpandedOrder(expandedOrder === o.id ? null : o.id)}>
                          <Eye className="h-3 w-3" />
                          {expandedOrder === o.id ? "إخفاء" : "تفاصيل"}
                        </Button>
                      </div>
                    </div>
                    {expandedOrder === o.id && (
                      <div className="border-t pt-2 mt-2 space-y-1">
                        <p className="text-sm font-semibold">المنتجات:</p>
                        {(o.items || []).map((it, i) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span>{it.name} × {it.quantity}</span>
                            <span className="font-semibold">{Number(it.subtotal).toFixed(2)} د.ل</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 flex-wrap pt-2 border-t">
                      {o.status !== "processing" && (
                        <Button size="sm" variant="outline" onClick={() => updateOrderStatus(o.id, "processing")}>
                          قيد المعالجة
                        </Button>
                      )}
                      {o.status !== "completed" && (
                        <Button size="sm" onClick={() => updateOrderStatus(o.id, "completed")} className="gap-1">
                          <Check className="h-3 w-3" />إتمام
                        </Button>
                      )}
                      {o.status !== "cancelled" && (
                        <Button size="sm" variant="destructive" onClick={() => updateOrderStatus(o.id, "cancelled")} className="gap-1">
                          <X className="h-3 w-3" />إلغاء
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => deleteOrder(o.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            <PaginationBar page={ordersPage} setPage={setOrdersPage} total={ordersCount} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// ---------- Pagination Bar ----------
const PaginationBar = ({ page, setPage, total }: { page: number; setPage: (n: number) => void; total: number }) => {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (total <= PAGE_SIZE) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-4">
      <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)} className="gap-1">
        <ChevronRight className="h-4 w-4" />السابق
      </Button>
      <span className="text-sm text-muted-foreground">
        صفحة {page + 1} من {totalPages} · ({total} إجمالاً)
      </span>
      <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="gap-1">
        التالي<ChevronLeft className="h-4 w-4" />
      </Button>
    </div>
  );
};

// ---------- Category Dialog ----------
const CategoryDialog = ({ category, onSaved }: { category?: Category; onSaved: () => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [order, setOrder] = useState(category?.display_order ?? 0);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim() || !slug.trim()) {
      toast({ title: "الاسم والمعرّف مطلوبان", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = { name: name.trim(), slug: slug.trim().toLowerCase(), display_order: order };
    const { error } = category
      ? await supabase.from("categories").update(payload).eq("id", category.id)
      : await supabase.from("categories").insert(payload);
    setSaving(false);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: category ? "تم التحديث" : "تمت الإضافة" });
    setOpen(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category
          ? <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
          : <Button className="gap-1"><Plus className="h-4 w-4" />إضافة فئة</Button>}
      </DialogTrigger>
      <DialogContent className="font-cairo" dir="rtl">
        <DialogHeader><DialogTitle className="text-right">{category ? "تعديل فئة" : "فئة جديدة"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2"><Label>الاسم</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-2"><Label>المعرّف (slug بالإنجليزية)</Label><Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="medicines" /></div>
          <div className="space-y-2"><Label>ترتيب العرض</Label><Input type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} /></div>
          <Button onClick={save} disabled={saving} className="w-full">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}حفظ
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------- Product Dialog ----------
const ProductDialog = ({ product, categories, onSaved }: { product?: Product; categories: Category[]; onSaved: () => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [originalPrice, setOriginalPrice] = useState(product?.original_price?.toString() ?? "");
  const [stock, setStock] = useState(product?.stock?.toString() ?? "0");
  const [inStock, setInStock] = useState(product?.in_stock ?? true);
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) {
      toast({ title: "فشل الرفع", description: error.message, variant: "destructive" });
    } else {
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setImageUrl(data.publicUrl);
      toast({ title: "تم رفع الصورة" });
    }
    setUploading(false);
  };

  const save = async () => {
    if (!name.trim() || !price) {
      toast({ title: "الاسم والسعر مطلوبان", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      price: Number(price),
      original_price: originalPrice ? Number(originalPrice) : null,
      stock: Number(stock) || 0,
      in_stock: inStock,
      image_url: imageUrl || null,
      category_id: categoryId || null,
      is_featured: isFeatured,
    };
    const { error } = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: product ? "تم التحديث" : "تمت الإضافة" });
    setOpen(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {product
          ? <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
          : <Button className="gap-1"><Plus className="h-4 w-4" />إضافة منتج</Button>}
      </DialogTrigger>
      <DialogContent className="font-cairo max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader><DialogTitle className="text-right">{product ? "تعديل منتج" : "منتج جديد"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2"><Label>الاسم *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-2"><Label>الوصف</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>السعر * (د.ل)</Label><Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div className="space-y-2"><Label>السعر قبل الخصم</Label><Input type="number" step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="اختياري" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>المخزون</Label><Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
            <div className="space-y-2">
              <Label>الفئة</Label>
              <Select value={categoryId || "none"} onValueChange={(v) => setCategoryId(v === "none" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="بدون فئة" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون فئة</SelectItem>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>الصورة</Label>
            <div className="flex gap-2 items-center">
              <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} disabled={uploading} />
              {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
            </div>
            {imageUrl && <img src={imageUrl} alt="" className="w-20 h-20 rounded object-cover border" />}
          </div>
          <div className="flex items-center justify-between"><Label>متوفر للبيع</Label><Switch checked={inStock} onCheckedChange={setInStock} /></div>
          <div className="flex items-center justify-between"><Label>منتج مميز (يظهر في العروض)</Label><Switch checked={isFeatured} onCheckedChange={setIsFeatured} /></div>
          <Button onClick={save} disabled={saving} className="w-full">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}حفظ
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Admin;