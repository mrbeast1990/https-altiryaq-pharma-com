import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { MapPin, Check, X, Download } from "lucide-react";
import * as XLSX from "xlsx";
import { PAGE_SIZE, PaginationBar, type Profile } from "./shared";

// Existing customer approvals, moved here unchanged from the old admin page.
const CustomersSection = ({ setPendingUsersCount }: { setPendingUsersCount: (n: number) => void }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profilesCount, setProfilesCount] = useState(0);
  const [usersPage, setUsersPage] = useState(0);

  const loadUsers = async (page = usersPage) => {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (data) setProfiles(data as Profile[]);
    if (count !== null) setProfilesCount(count);
    const { count: pending } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    if (pending !== null) setPendingUsersCount(pending);
  };

  useEffect(() => { loadUsers(usersPage); }, [usersPage]);

  const exportUsers = async () => {
    const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (!data || data.length === 0) { toast({ title: "لا يوجد مستخدمون للتصدير" }); return; }
    const rows = (data as Profile[]).map((u) => ({
      "الاسم": u.full_name ?? "",
      "الهاتف": u.phone ?? "",
      "العنوان": u.address ?? "",
      "خط العرض": u.latitude ?? "",
      "خط الطول": u.longitude ?? "",
      "الحالة": u.status,
      "تاريخ التسجيل": new Date(u.created_at).toLocaleString("ar-LY"),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المستخدمون");
    XLSX.writeFile(wb, `users-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const setUserStatus = async (id: string, status: "approved" | "pending" | "rejected") => {
    const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
    if (error) { toast({ title: "خطأ", description: error.message, variant: "destructive" }); return; }
    toast({ title: "تم تحديث حالة المستخدم" });
    loadUsers();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="gap-1" onClick={exportUsers}>
          <Download className="h-4 w-4" />تصدير Excel
        </Button>
      </div>
      {profiles.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">لا يوجد مستخدمون مسجلون.</Card>
      ) : (
        <div className="grid gap-3">
          {profiles.map((u) => (
            <Card key={u.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{u.full_name || "—"}</p>
                    <Badge variant={u.status === "approved" ? "default" : u.status === "pending" ? "secondary" : "destructive"}>
                      {u.status === "approved" ? "مقبول" : u.status === "pending" ? "معلق" : "مرفوض"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">📞 {u.phone || "—"}</p>
                  <p className="text-sm text-muted-foreground">📍 {u.address || "—"}</p>
                  {u.latitude != null && u.longitude != null && (
                    <a
                      href={`https://maps.google.com/?q=${u.latitude},${u.longitude}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary mt-1"
                    >
                      <MapPin className="h-3 w-3" />
                      {u.latitude.toFixed(5)}, {u.longitude.toFixed(5)}
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  {u.status !== "approved" && (
                    <Button size="sm" onClick={() => setUserStatus(u.id, "approved")} className="gap-1">
                      <Check className="h-3 w-3" />قبول
                    </Button>
                  )}
                  {u.status !== "rejected" && (
                    <Button size="sm" variant="destructive" onClick={() => setUserStatus(u.id, "rejected")} className="gap-1">
                      <X className="h-3 w-3" />رفض
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <PaginationBar page={usersPage} setPage={setUsersPage} total={profilesCount} />
    </div>
  );
};

export default CustomersSection;
