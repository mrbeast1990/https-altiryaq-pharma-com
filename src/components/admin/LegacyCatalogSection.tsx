import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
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
import { Loader2, Plus, Trash2, Edit, ArrowUp, ArrowDown, FlaskConical } from "lucide-react";
import { PAGE_SIZE, PaginationBar, type Category, type Product } from "./shared";

// The old product and category tools, kept working as they were. These rows are
// test data: the storefront does not read them and they are not the store catalog.
const LegacyCatalogSection = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsCount, setProductsCount] = useState(0);
  const [productsPage, setProductsPage] = useState(0);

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

  const loadData = async () => {
    await Promise.all([loadCategories(), loadProducts(0)]);
    setProductsPage(0);
  };

  useEffect(() => { loadProducts(productsPage); }, [productsPage]);
  useEffect(() => { loadCategories(); }, []);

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

  return (
    <div className="space-y-4">
      <Card className="flex items-start gap-3 border-dashed bg-muted/50 p-4">
        <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
        <div className="text-sm leading-relaxed">
          <p className="font-bold text-foreground">بيانات تجريبية قديمة — لا تظهر للعملاء</p>
          <p className="text-muted-foreground">
            هذه المنتجات والفئات بيانات اختبار محفوظة كما هي، وليست كتالوج المتجر. المتجر الجديد لا يعرضها،
            وقرارات النشر والأسعار المعتمدة ستُدار من Teryaq Flow.
          </p>
        </div>
      </Card>
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">منتجات تجريبية ({productsCount})</TabsTrigger>
          <TabsTrigger value="categories">فئات تجريبية ({categories.length})</TabsTrigger>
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
      </Tabs>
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

export default LegacyCatalogSection;
