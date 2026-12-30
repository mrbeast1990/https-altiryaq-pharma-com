import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, LogOut, ShoppingBag, Users, Workflow, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export type AdminSection = "orders" | "customers" | "flow" | "legacy";

interface NavItem { id: AdminSection; label: string; icon: LucideIcon; badge?: number; }

const AdminLayout = ({ section, onSelect, newOrders, pendingCustomers, onLogout, children }: {
  section: AdminSection; onSelect: (s: AdminSection) => void;
  newOrders: number; pendingCustomers: number; onLogout: () => void; children: ReactNode;
}) => {
  const groups: { title: string; items: NavItem[] }[] = [
    { title: "يعمل الآن", items: [
      { id: "orders", label: "الطلبات", icon: ShoppingBag, badge: newOrders },
      { id: "customers", label: "موافقات العملاء", icon: Users, badge: pendingCustomers },
    ] },
    { title: "Teryaq Flow — غير متصل", items: [{ id: "flow", label: "كتالوج Teryaq Flow", icon: Workflow }] },
    { title: "بيانات قديمة", items: [{ id: "legacy", label: "بيانات تجريبية", icon: FlaskConical }] },
  ];
  const current = groups.flatMap((g) => g.items).find((i) => i.id === section);

  return (
    <div className="min-h-screen bg-background font-cairo" dir="rtl">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center justify-between">
          <h1 className="font-bold text-foreground">لوحة الإدارة</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/store" className="gap-1"><ArrowRight className="h-4 w-4" />المتجر</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={onLogout} className="gap-1">
              <LogOut className="h-4 w-4" />خروج
            </Button>
          </div>
        </div>
      </header>

      <div className="container grid gap-6 py-6 md:grid-cols-[240px_1fr]">
        <nav aria-label="أقسام لوحة الإدارة" className="flex gap-2 overflow-x-auto pb-1 md:sticky md:top-20 md:flex-col md:gap-4 md:self-start md:overflow-visible md:pb-0">
          {groups.map((g) => (
            <div key={g.title} className="flex gap-2 md:flex-col md:gap-1">
              <p className="hidden px-3 text-xs font-bold text-muted-foreground md:block">{g.title}</p>
              {g.items.map(({ id, label, icon: Icon, badge }) => (
                <button
                  key={id}
                  onClick={() => onSelect(id)}
                  aria-current={section === id ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${
                    section === id ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent md:bg-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {!!badge && (
                    <span className={`mr-auto rounded-full px-2 text-xs font-bold ${section === id ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"}`}>
                      {badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main className="min-w-0 space-y-4">
          <h2 className="text-xl font-bold text-foreground">{current?.label}</h2>
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
