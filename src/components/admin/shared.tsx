import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Category { id: string; name: string; slug: string; display_order: number; }
export interface Product {
  id: string; name: string; description: string | null; price: number;
  original_price: number | null; stock: number; in_stock: boolean;
  image_url: string | null; category_id: string | null; is_featured: boolean;
  display_order: number;
}
export interface Profile {
  id: string; user_id: string; full_name: string | null; phone: string | null;
  address: string | null; latitude: number | null; longitude: number | null;
  status: "pending" | "approved" | "rejected"; created_at: string;
}
export interface OrderItem { id: string; name: string; price: number; quantity: number; subtotal: number; }
export interface Order {
  id: string; user_id: string;
  customer_name: string; customer_phone: string; customer_address: string;
  notes: string | null; total: number; items: OrderItem[];
  status: "new" | "processing" | "completed" | "cancelled";
  created_at: string;
}

export const PAGE_SIZE = 20;

// ---------- Pagination Bar ----------
export const PaginationBar = ({ page, setPage, total }: { page: number; setPage: (n: number) => void; total: number }) => {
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
