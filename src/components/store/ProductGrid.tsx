import type { LucideIcon } from "lucide-react";
import { Loader2, PackageSearch, TriangleAlert } from "lucide-react";
import type { CatalogProduct } from "@/lib/flow/types";
import EmptyState from "./EmptyState";
import ProductCard from "./ProductCard";
import { useStore } from "./StoreLayout";

const ProductGrid = ({ products, isLoading, isError, emptyIcon = PackageSearch, emptyTitle, emptyDescription }: {
  products: CatalogProduct[] | undefined; isLoading: boolean; isError: boolean;
  emptyIcon?: LucideIcon; emptyTitle: string; emptyDescription: string;
}) => {
  const { showPrices, canAdd, addToCart } = useStore();
  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  if (isError) {
    return <EmptyState icon={TriangleAlert} title="تعذّر تحميل المنتجات" description="حدث خطأ أثناء تحميل المنتجات. حاول مرة أخرى بعد قليل." />;
  }
  if (!products || products.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} showPrice={showPrices} canAdd={canAdd(p)} onAdd={() => addToCart(p)} />
      ))}
    </div>
  );
};

export default ProductGrid;
