import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Trash2, Check, X, Download, Package, Eye } from "lucide-react";
import * as XLSX from "xlsx";
import { PAGE_SIZE, PaginationBar, type Order } from "./shared";

// Existing order management, moved here unchanged from the old admin page.
const OrdersSection = ({ setNewOrdersCount }: { setNewOrdersCount: (n: number) => void }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersCount, setOrdersCount] = useState(0);
  const [ordersPage, setOrdersPage] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const loadOrders = async (page = ordersPage) => {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from("orders")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (data) setOrders(data as unknown as Order[]);
    if (count !== null) setOrdersCount(count);
    const { count: nc } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "new");
    if (nc !== null) setNewOrdersCount(nc);
  };

  useEffect(() => { loadOrders(ordersPage); }, [ordersPage]);

  const updateOrderStatus = async (id: string, status: Order["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم تحديث حالة الطلب" });
    loadOrders();
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("حذف هذا الطلب نهائياً؟")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم الحذف" });
    loadOrders();
  };

  const exportOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (!data || data.length === 0) { toast({ title: "لا توجد طلبات للتصدير" }); return; }
    const rows = (data as unknown as Order[]).map((o) => ({
      "رقم الطلب": o.id,
      "اسم العميل": o.customer_name,
      "الهاتف": o.customer_phone,
      "العنوان": o.customer_address,
      "ملاحظات": o.notes ?? "",
      "الإجمالي (د.ل)": Number(o.total),
      "الحالة": o.status,
      "المنتجات": (o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(" | "),
      "التاريخ": new Date(o.created_at).toLocaleString("ar-LY"),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الطلبات");
    XLSX.writeFile(wb, `orders-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="gap-1" onClick={exportOrders}>
          <Download className="h-4 w-4" />تصدير Excel
        </Button>
      </div>
      {orders.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <Package className="h-10 w-10 mx-auto mb-2 opacity-30" />
          لا توجد طلبات بعد.
        </Card>
      ) : (
        <div className="grid gap-3">
          {orders.map((o) => (
            <Card key={o.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{o.customer_name}</p>
                    <Badge variant={
                      o.status === "new" ? "default" :
                      o.status === "processing" ? "secondary" :
                      o.status === "completed" ? "outline" : "destructive"
                    }>
                      {o.status === "new" ? "جديد" :
                       o.status === "processing" ? "قيد المعالجة" :
                       o.status === "completed" ? "مكتمل" : "ملغى"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">📞 {o.customer_phone}</p>
                  <p className="text-sm text-muted-foreground">📍 {o.customer_address}</p>
                  {o.notes && <p className="text-xs text-muted-foreground">📝 {o.notes}</p>}
                  <p className="text-sm font-bold text-primary mt-1">
                    الإجمالي: {Number(o.total).toFixed(2)} د.ل
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(o.created_at).toLocaleString("ar-LY")}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <Button size="sm" variant="ghost" className="gap-1"
                    onClick={() => setExpandedOrder(expandedOrder === o.id ? null : o.id)}>
                    <Eye className="h-3 w-3" />
                    {expandedOrder === o.id ? "إخفاء" : "تفاصيل"}
                  </Button>
                </div>
              </div>
              {expandedOrder === o.id && (
                <div className="border-t pt-2 mt-2 space-y-1">
                  <p className="text-sm font-semibold">المنتجات:</p>
                  {(o.items || []).map((it, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{it.name} × {it.quantity}</span>
                      <span className="font-semibold">{Number(it.subtotal).toFixed(2)} د.ل</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2 flex-wrap pt-2 border-t">
                {o.status !== "processing" && (
                  <Button size="sm" variant="outline" onClick={() => updateOrderStatus(o.id, "processing")}>
                    قيد المعالجة
                  </Button>
                )}
                {o.status !== "completed" && (
                  <Button size="sm" onClick={() => updateOrderStatus(o.id, "completed")} className="gap-1">
                    <Check className="h-3 w-3" />إتمام
                  </Button>
                )}
                {o.status !== "cancelled" && (
                  <Button size="sm" variant="destructive" onClick={() => updateOrderStatus(o.id, "cancelled")} className="gap-1">
                    <X className="h-3 w-3" />إلغاء
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => deleteOrder(o.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <PaginationBar page={ordersPage} setPage={setOrdersPage} total={ordersCount} />
    </div>
  );
};

export default OrdersSection;
