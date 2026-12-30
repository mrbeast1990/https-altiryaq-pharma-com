import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import logo from "@/assets/logo.png";
import AccountMenu from "./AccountMenu";

const StoreHeader = ({ email, isAdmin, isApproved, cartCount, onOpenCart }: {
  email: string; isAdmin: boolean; isApproved: boolean; cartCount: number; onOpenCart: () => void;
}) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [term, setTerm] = useState(params.get("q") ?? "");
  useEffect(() => { setTerm(params.get("q") ?? ""); }, [params]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/store?q=${encodeURIComponent(q)}` : "/store");
  };

  const searchForm = (
    <form onSubmit={submit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label="ابحث عن منتج"
        placeholder="ابحث عن منتج..."
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        className="h-10 rounded-full bg-secondary pr-10"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center gap-4">
        <Link to="/store" className="flex shrink-0 items-center gap-2">
          <img src={logo} alt="الترياق الشافي" className="h-10 w-auto" />
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-tight text-foreground md:text-base">الترياق ستور</span>
            <span className="text-[10px] text-muted-foreground">صيدلية الترياق الشافي</span>
          </div>
        </Link>
        <div className="hidden flex-1 md:block md:max-w-xl md:mx-auto">{searchForm}</div>
        <div className="mr-auto flex items-center gap-2 md:mr-0">
          <AccountMenu email={email} isAdmin={isAdmin} isApproved={isApproved}>
            <button
              aria-label="حسابي"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {(email[0] || "U").toUpperCase()}
            </button>
          </AccountMenu>
          <Button onClick={onOpenCart} className="relative gap-2" aria-label="السلة">
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden md:inline">السلة</span>
            {cartCount > 0 && (
              <span className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
                {cartCount}
              </span>
            )}
          </Button>
        </div>
      </div>
      <div className="container pb-3 md:hidden">{searchForm}</div>
    </header>
  );
};

export default StoreHeader;
