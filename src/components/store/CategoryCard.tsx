import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import type { StoreCategory } from "@/lib/store/categories";

const CategoryCard = ({ category }: { category: StoreCategory }) => {
  const Icon = category.icon;
  if (category.status === "coming_soon") {
    return (
      <div aria-disabled="true" className="relative flex flex-col items-center gap-3 rounded-2xl border bg-muted/60 p-5 text-center opacity-80">
        <Badge className="absolute left-2 top-2 border-0 bg-pharmacy-gold text-foreground">قريبًا</Badge>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-background">
          <Icon className="h-7 w-7 text-muted-foreground" />
        </span>
        <h3 className="text-sm font-bold text-muted-foreground md:text-base">{category.name}</h3>
      </div>
    );
  }
  return (
    <Link
      to={`/store/category/${category.slug}`}
      className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 text-center shadow-card transition hover:-translate-y-0.5 hover:border-primary"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
        <Icon className="h-7 w-7 text-primary" />
      </span>
      <h3 className="text-sm font-bold text-foreground md:text-base">{category.name}</h3>
      <p className="text-xs text-muted-foreground">{category.description}</p>
    </Link>
  );
};

export default CategoryCard;
