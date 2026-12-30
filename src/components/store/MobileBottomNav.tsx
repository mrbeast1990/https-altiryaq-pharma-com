import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, ShoppingCart, Store, User } from "lucide-react";
import AccountMenu from "./AccountMenu";

const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium";

const MobileBottomNav = ({ email, isAdmin, isApproved, cartCount, onOpenCart }: {
  email: string; isAdmin: boolean; isApproved: boolean; cartCount: number; onOpenCart: () => void;
}) => {
  const { pathname, hash } = useLocation();
  const onHome = pathname === "/store" && hash !== "#categories";
  const onCategories = hash === "#categories" || pathname.startsWith("/store/category");
  return (
    <nav aria-label="تنقل المتجر" className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card md:hidden">
      <Link to="/store" className={`${item} ${onHome ? "text-primary" : "text-muted-foreground"}`}>
        <Store className="h-5 w-5" />المتجر
      </Link>
      <Link to="/store#categories" className={`${item} ${onCategories ? "text-primary" : "text-muted-foreground"}`}>
        <LayoutGrid className="h-5 w-5" />الأقسام
      </Link>
      <button onClick={onOpenCart} className={`${item} relative text-muted-foreground`}>
        <span className="relative">
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -left-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {cartCount}
            </span>
          )}
        </span>
        السلة
      </button>
      <AccountMenu email={email} isAdmin={isAdmin} isApproved={isApproved}>
        <button className={`${item} text-muted-foreground`}><User className="h-5 w-5" />حسابي</button>
      </AccountMenu>
    </nav>
  );
};

export default MobileBottomNav;
