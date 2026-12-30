import { useState } from "react";
import { Navigate, Outlet, useOutletContext } from "react-router-dom";
import { Clock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/hooks/use-toast";
import CartSheet from "@/components/CartSheet";
import StoreHeader from "./StoreHeader";
import MobileBottomNav from "./MobileBottomNav";
import type { CatalogProduct } from "@/lib/flow/types";
import { getStoreCategory } from "@/lib/store/categories";
import { ADD_TO_CART_MESSAGES, addToCartBlock, canSeePrices, type Viewer } from "@/lib/store/rules";

export interface StoreContext {
  viewer: Viewer;
  /** Changes when the viewer's access changes, so catalog queries refetch. */
  viewerKey: string;
  showPrices: boolean;
  canAdd: (product: CatalogProduct) => boolean;
  addToCart: (product: CatalogProduct, quantity?: number) => void;
}

export const useStore = () => useOutletContext<StoreContext>();

const StoreLayout = () => {
  const { user, isAdmin, isApproved, loading } = useAuth();
  const { addItem, count } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-cairo" dir="rtl">
        <p className="text-muted-foreground">جاري التحقق من تسجيل الدخول...</p>
      </div>
    );
  }
  // The store is for registered customers only.
  if (!user) return <Navigate to="/auth" replace />;

  const viewer: Viewer = { signedIn: true, approved: isApproved };
  const blockFor = (p: CatalogProduct) => addToCartBlock(viewer, p, getStoreCategory(p.categorySlug)?.status);

  const context: StoreContext = {
    viewer,
    viewerKey: `${user.id}:${isApproved ? "approved" : "pending"}`,
    showPrices: canSeePrices(viewer),
    canAdd: (p) => blockFor(p) === null,
    addToCart: (p, quantity = 1) => {
      const block = blockFor(p);
      if (block) {
        toast({ title: ADD_TO_CART_MESSAGES[block], variant: "destructive" });
        return;
      }
      addItem({ id: p.id, name: p.name, price: Number(p.price), image_url: p.imageUrl }, quantity);
      toast({ title: "تمت الإضافة للسلة", description: p.name });
    },
  };

  const email = user.email ?? "";
  const nav = { email, isAdmin, isApproved, cartCount: count, onOpenCart: () => setCartOpen(true) };

  return (
    <div className="min-h-screen bg-background pb-20 font-cairo md:pb-0" dir="rtl">
      <StoreHeader {...nav} />
      {!isApproved && (
        <div className="border-b bg-accent">
          <p className="container flex items-center gap-2 py-2 text-sm text-accent-foreground">
            <Clock className="h-4 w-4 shrink-0" />
            حسابك قيد المراجعة. ستظهر الأسعار ويُفتح الطلب بعد موافقة الإدارة.
          </p>
        </div>
      )}
      <main className="container space-y-10 py-6 md:py-8">
        <Outlet context={context} />
      </main>
      <MobileBottomNav {...nav} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
};

export default StoreLayout;
