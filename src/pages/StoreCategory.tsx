import { Link, useParams } from "react-router-dom";
import { ArrowRight, Clock, SearchX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/store/EmptyState";
import ProductGrid from "@/components/store/ProductGrid";
import { useStore } from "@/components/store/StoreLayout";
import { useCatalogProducts } from "@/hooks/useCatalog";
import { getStoreCategory } from "@/lib/store/categories";

const BackToStore = () => (
  <Button asChild variant="ghost" size="sm" className="gap-1 px-0">
    <Link to="/store"><ArrowRight className="h-4 w-4" />العودة إلى المتجر</Link>
  </Button>
);

const StoreCategory = () => {
  const { slug } = useParams();
  const { viewerKey } = useStore();
  const category = getStoreCategory(slug);
  const open = category?.status === "available";
  const { data, isLoading, isError } = useCatalogProducts({ categorySlug: open ? slug : "__none__" }, viewerKey);

  if (!category) {
    return (
      <section className="space-y-4">
        <BackToStore />
        <EmptyState icon={SearchX} title="القسم غير موجود" description="لم نعثر على هذا القسم في المتجر." />
      </section>
    );
  }

  const Icon = category.icon;
  return (
    <section className="space-y-5">
      <BackToStore />
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent"><Icon className="h-6 w-6 text-primary" /></span>
        <h1 className="text-2xl font-bold text-foreground">{category.name}</h1>
        {!open && <Badge className="border-0 bg-pharmacy-gold text-foreground">قريبًا</Badge>}
      </div>
      {open ? (
        <ProductGrid
          products={data} isLoading={isLoading} isError={isError}
          emptyTitle="سيتم عرض منتجات هذا القسم قريبًا"
          emptyDescription="لا توجد منتجات منشورة في هذا القسم حاليًا. ستظهر هنا فور اعتمادها."
        />
      ) : (
        <EmptyState icon={Clock} title="هذا القسم سيتوفر قريبًا" description="لا يمكن الطلب من هذا القسم حاليًا. تابعنا لمعرفة موعد إتاحته." />
      )}
    </section>
  );
};

export default StoreCategory;
