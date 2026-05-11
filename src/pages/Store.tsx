import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, Plus, Search, ArrowRight, Tag, Package } from "lucide-react";
import CartSheet from "@/components/CartSheet";
import logo from "@/assets/logo.png";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  original_price: number | null;
  stock: number;
  in_stock: boolean;
  image_url: string | null;
  category_id: string | null;
  is_featured: boolean;
}

const Store = () => {
  const { user, isApproved, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const { addItem, count } = useCart();

  // Require login to access the store at all
  useEffect(() => {
    if (!authLoading && !user) {
      window.location.replace("/auth");
    }
  }, [authLoading, user]);

  useEffect(() => {
    (async () => {
      const catsRes = await supabase.from("categories").select("*").order("display_order");
      if (catsRes.data) setCategories(catsRes.data);

      // Approved users + admins read full data including price.
      // Others read via RPC that returns products without price columns.
      if (isApproved) {
        const { data } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setProducts(data as Product[]);
      } else {
        const { data } = await supabase.rpc("get_public_products");
        if (data) {
          const safe = (data as any[]).map((p) => ({
            ...p,
            price: 0,
            original_price: null,
          })) as Product[];
          setProducts(safe);
        }
      }
    })();
  }, [isApproved]);

  const filtered = products.filter((p) => {
    if (activeCat === "offers" && !p.original_price) return false;
    if (activeCat !== "all" && activeCat !== "offers" && p.category_id !== activeCat) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const featured = products.filter((p) => p.is_featured).slice(0, 3);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background font-cairo" dir="rtl">
        <p className="text-muted-foreground">جاري التحقق من تسجيل الدخول...</p>
      </div>
    );
  }

  const handleAdd = (p: Product) => {
    if (!user) { window.location.href = "/auth"; return; }
    if (!isApproved) { toast({ title: "حسابك قيد المراجعة", description: "ستتمكن من الإضافة بعد موافقة الإدارة", variant: "destructive" }); return; }
    if (!p.in_stock) {
      toast({ title: "غير متوفر حالياً", variant: "destructive" });
      return;
    }
    addItem({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url });
    toast({ title: "تمت الإضافة للسلة", description: p.name });
  };

  return (
    <div className="min-h-screen bg-background font-cairo" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm shadow-sm border-b">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="الترياق الشافي" className="h-10 w-auto" />
            <div className="flex flex-col">
              <span className="font-bold text-foreground text-sm md:text-base leading-tight">الترياق ستور</span>
              <span className="text-[10px] text-muted-foreground">صيدلية الترياق الشافي</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/" className="gap-1">
                <ArrowRight className="h-4 w-4" />
                <span className="hidden md:inline">الرئيسية</span>
              </Link>
            </Button>
            <Button onClick={() => setCartOpen(true)} className="relative gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden md:inline">السلة</span>
              {count > 0 && (
                <span className="absolute -top-2 -left-2 bg-pharmacy-gold text-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Hero */}
        <section className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">الترياق ستور</h1>
          <p className="text-muted-foreground">تسوّق أدويتك ومنتجاتك بسهولة وأرسل طلبك مباشرة عبر واتساب</p>
        </section>

        {/* Search */}
        <div className="max-w-md mx-auto mb-6 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث عن منتج..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>

        {/* Featured (offers) */}
        {featured.length > 0 && activeCat === "all" && !search && (
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Tag className="h-5 w-5 text-pharmacy-gold" />
              منتجات مميزة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} onAdd={() => handleAdd(p)} canSeePrice={isApproved} authed={!!user} />
              ))}
            </div>
          </section>
        )}

        {/* Categories tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          <Button
            variant={activeCat === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCat("all")}
          >
            الكل
          </Button>
          <Button
            variant={activeCat === "offers" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCat("offers")}
            className="gap-1"
          >
            <Tag className="h-3 w-3" /> العروض
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              variant={activeCat === c.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCat(c.id)}
              className="whitespace-nowrap"
            >
              {c.name}
            </Button>
          ))}
        </div>

        {/* Products grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>لا توجد منتجات في هذا القسم بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={() => handleAdd(p)} canSeePrice={isApproved} authed={!!user} />
            ))}
          </div>
        )}
      </main>

      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
};

const ProductCard = ({ product, onAdd, canSeePrice, authed }: { product: Product; onAdd: () => void; canSeePrice: boolean; authed: boolean }) => {
  const hasDiscount = product.original_price && Number(product.original_price) > Number(product.price);
  return (
    <Card className="overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
      <div className="relative aspect-square bg-muted overflow-hidden">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {hasDiscount && (
          <Badge className="absolute top-2 right-2 bg-pharmacy-gold text-foreground border-0">عرض</Badge>
        )}
        {!product.in_stock && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Badge variant="destructive">غير متوفر</Badge>
          </div>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-sm md:text-base text-foreground line-clamp-2 mb-1">{product.name}</h3>
        {product.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{product.description}</p>
        )}
        {canSeePrice ? (
          <div className="mt-auto flex items-end justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-bold text-primary">{Number(product.price).toFixed(2)} د.ل</span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {Number(product.original_price).toFixed(2)} د.ل
                </span>
              )}
            </div>
            <Button size="sm" onClick={onAdd} disabled={!product.in_stock} className="h-8 w-8 p-0">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : authed ? (
          <Button size="sm" disabled className="mt-auto w-full text-xs">
            حسابك قيد المراجعة
          </Button>
        ) : (
          <Button asChild size="sm" className="mt-auto w-full text-xs">
            <Link to="/auth">سجل بياناتك لعرض الأسعار</Link>
          </Button>
        )}
      </div>
    </Card>
  );
};

export default Store;