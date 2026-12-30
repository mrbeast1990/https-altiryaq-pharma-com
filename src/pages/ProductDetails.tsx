import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Loader2, Minus, Package, PackageX, Plus, ShoppingCart, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/store/EmptyState";
import { useStore } from "@/components/store/StoreLayout";
import { useCatalogProduct } from "@/hooks/useCatalog";
import { getStoreCategory } from "@/lib/store/categories";

const ProductDetails = () => {
  const { id } = useParams();
  const { viewerKey, showPrices, canAdd, addToCart } = useStore();
  const { data: product, isLoading, isError } = useCatalogProduct(id, viewerKey);
  const [quantity, setQuantity] = useState(1);

  const back = (
    <Button asChild variant="ghost" size="sm" className="gap-1 px-0">
      <Link to="/store"><ArrowRight className="h-4 w-4" />العودة إلى المتجر</Link>
    </Button>
  );

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  if (isError) {
    return <section className="space-y-4">{back}<EmptyState icon={TriangleAlert} title="تعذّر تحميل المنتج" description="حدث خطأ أثناء تحميل بيانات المنتج. حاول مرة أخرى بعد قليل." /></section>;
  }
  if (!product) {
    return <section className="space-y-4">{back}<EmptyState icon={PackageX} title="المنتج غير متاح" description="هذا المنتج غير معروض في المتجر حاليًا." /></section>;
  }

  const category = getStoreCategory(product.categorySlug);
  const addable = canAdd(product);

  return (
    <section className="space-y-5">
      {back}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-2xl border bg-muted">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center"><Package className="h-20 w-20 text-muted-foreground/30" /></span>
          )}
        </div>
        <div className="space-y-4">
          {category && (
            <Link to={`/store/category/${category.slug}`} className="text-sm font-medium text-primary">{category.name}</Link>
          )}
          <h1 className="text-2xl font-bold text-foreground">{product.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={product.available ? "secondary" : "destructive"}>{product.available ? "متوفر" : "غير متوفر"}</Badge>
            {product.unit && <Badge variant="outline">الوحدة: {product.unit}</Badge>}
          </div>
          {showPrices && product.price != null ? (
            <p className="text-3xl font-bold text-primary">{product.price.toFixed(2)} د.ل</p>
          ) : (
            <p className="rounded-xl bg-accent p-3 text-sm text-accent-foreground">
              {showPrices ? "السعر غير متاح لهذا المنتج حاليًا." : "يظهر السعر بعد اعتماد حسابك من الإدارة."}
            </p>
          )}
          {product.description && <p className="leading-relaxed text-muted-foreground">{product.description}</p>}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center gap-2 rounded-full border p-1">
              <Button size="sm" variant="ghost" className="h-8 w-8 rounded-full p-0" aria-label="إنقاص الكمية" onClick={() => setQuantity((n) => Math.max(1, n - 1))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-6 text-center font-semibold">{quantity}</span>
              <Button size="sm" variant="ghost" className="h-8 w-8 rounded-full p-0" aria-label="زيادة الكمية" onClick={() => setQuantity((n) => n + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button className="flex-1 gap-2" size="lg" disabled={!addable} onClick={() => addToCart(product, quantity)}>
              <ShoppingCart className="h-4 w-4" />أضف إلى السلة
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetails;
