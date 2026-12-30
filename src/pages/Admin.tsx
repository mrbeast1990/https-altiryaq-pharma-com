import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ShieldAlert } from "lucide-react";
import AdminLayout, { type AdminSection } from "@/components/admin/AdminLayout";
import OrdersSection from "@/components/admin/OrdersSection";
import CustomersSection from "@/components/admin/CustomersSection";
import FlowCatalogSection from "@/components/admin/FlowCatalogSection";
import LegacyCatalogSection from "@/components/admin/LegacyCatalogSection";

const SECTIONS: AdminSection[] = ["orders", "customers", "flow", "legacy"];

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [params, setParams] = useSearchParams();
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [pendingUsersCount, setPendingUsersCount] = useState(0);

  const requested = params.get("section") as AdminSection | null;
  const section: AdminSection = requested && SECTIONS.includes(requested) ? requested : "orders";

  useEffect(() => {
    if (!loading && !user) navigate("/admin/login");
  }, [user, loading, navigate]);

  // Badge counts for sections that are not open yet.
  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "new")
      .then(({ count }) => { if (count !== null) setNewOrdersCount(count); });
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("status", "pending")
      .then(({ count }) => { if (count !== null) setPendingUsersCount(count); });
  }, [isAdmin]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 font-cairo" dir="rtl">
        <Card className="p-8 max-w-md text-center space-y-4">
          <ShieldAlert className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-bold">صلاحية غير كافية</h1>
          <p className="text-muted-foreground text-sm">
            حسابك ليس مديراً. يجب أن يقوم مدير حالي بمنحك صلاحية الإدارة من قاعدة البيانات (إضافة سجل في جدول user_roles بالدور admin).
          </p>
          <p className="text-xs text-muted-foreground break-all">معرف المستخدم: {user.id}</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleLogout}>تسجيل الخروج</Button>
            <Button asChild className="flex-1"><Link to="/">الرئيسية</Link></Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <AdminLayout
      section={section}
      onSelect={(s) => setParams({ section: s })}
      newOrders={newOrdersCount}
      pendingCustomers={pendingUsersCount}
      onLogout={handleLogout}
    >
      {section === "orders" && <OrdersSection setNewOrdersCount={setNewOrdersCount} />}
      {section === "customers" && <CustomersSection setPendingUsersCount={setPendingUsersCount} />}
      {section === "flow" && <FlowCatalogSection />}
      {section === "legacy" && <LegacyCatalogSection />}
    </AdminLayout>
  );
};

export default Admin;
