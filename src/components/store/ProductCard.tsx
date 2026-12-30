import { Link } from "react-router-dom";
import { Package, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/lib/flow/types";

const ProductCard = ({ product, showPrice, canAdd, onAdd }: {
  product: CatalogProduct; showPrice: boolean; canAdd: boolean; onAdd: () => void;
}) => (
  <article className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition hover:border-primary">
    <Link to={`/store/product/${product.id}`} className="relative block aspect-square bg-muted">
      {product.imageUrl ? (
        <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center"><Package className="h-12 w-12 text-muted-foreground/30" /></span>
      )}
      {!product.available && (
        <span className="absolute inset-0 flex items-center justify-center bg-background/80">
          <Badge variant="destructive">غير متوفر</Badge>
        </span>
      )}
    </Link>
    <div className="flex flex-1 flex-col p-3">
      <Link to={`/store/product/${product.id}`} className="mb-1 line-clamp-2 text-sm font-semibold text-foreground md:text-base">
        {product.name}
      </Link>
      {product.unit && <p className="mb-2 text-xs text-muted-foreground">{product.unit}</p>}
      <div className="mt-auto flex items-end justify-between gap-2">
        {showPrice && product.price != null ? (
          <span className="font-bold text-primary">{product.price.toFixed(2)} د.ل</span>
        ) : (
          <span className="text-xs text-muted-foreground">{showPrice ? "السعر غير متاح" : "السعر بعد اعتماد الحساب"}</span>
        )}
        <Button size="sm" className="h-9 w-9 p-0" disabled={!canAdd} onClick={onAdd} aria-label={`أضف ${product.name} إلى السلة`}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  </article>
);

export default ProductCard;
