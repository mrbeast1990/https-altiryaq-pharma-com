import { useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PromoBanner from "@/components/store/PromoBanner";
import CategoryCard from "@/components/store/CategoryCard";
import ProductGrid from "@/components/store/ProductGrid";
import { useStore } from "@/components/store/StoreLayout";
import { useCatalogProducts } from "@/hooks/useCatalog";
import { STORE_CATEGORIES } from "@/lib/store/categories";

const Store = () => {
  const { viewerKey } = useStore();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const q = (params.get("q") ?? "").trim();
  const { data, isLoading, isError } = useCatalogProducts(q ? { search: q } : {}, viewerKey);

  useEffect(() => {
    if (hash === "#categories") document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  if (q) {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">نتائج البحث عن «{q}»</h1>
          <Button asChild variant="outline" size="sm"><Link to="/store">مسح البحث</Link></Button>
        </div>
        <ProductGrid
          products={data} isLoading={isLoading} isError={isError}
          emptyTitle="لا توجد نتائج مطابقة"
          emptyDescription="لم نجد منتجات معروضة تطابق بحثك. سيتم إضافة منتجات المتجر تباعًا."
        />
      </section>
    );
  }

  const available = STORE_CATEGORIES.filter((c) => c.status === "available");
  const comingSoon = STORE_CATEGORIES.filter((c) => c.status === "coming_soon");

  return (
    <>
      <PromoBanner />

      <section id="categories" className="scroll-mt-36 space-y-4">
        <h1 className="text-xl font-bold text-foreground md:text-2xl">تسوّق حسب القسم</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {available.map((c) => <CategoryCard key={c.slug} category={c} />)}
        </div>
        <h2 className="pt-2 text-base font-bold text-muted-foreground">أقسام قادمة</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {comingSoon.map((c) => <CategoryCard key={c.slug} category={c} />)}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground md:text-2xl">منتجات المتجر</h2>
        <ProductGrid
          products={data} isLoading={isLoading} isError={isError}
          emptyTitle="لا توجد منتجات معروضة حاليًا"
          emptyDescription="نعمل على تجهيز كتالوج المتجر. ستظهر المنتجات هنا فور اعتمادها ونشرها."
        />
      </section>
    </>
  );
};

export default Store;
