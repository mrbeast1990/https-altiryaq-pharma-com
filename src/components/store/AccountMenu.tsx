import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const AccountMenu = ({ email, isAdmin, isApproved, children }: {
  email: string; isAdmin: boolean; isApproved: boolean; children: ReactNode;
}) => {
  const navigate = useNavigate();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: "تم تسجيل الخروج" });
    navigate("/");
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 font-cairo text-right">
        <DropdownMenuLabel className="text-right">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">جلسة نشطة</span>
            <span className="truncate text-sm font-semibold">{email}</span>
            <span className="mt-1 text-[11px] text-primary">
              {isAdmin ? "مدير النظام" : isApproved ? "حساب معتمد" : "حسابك قيد المراجعة"}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/" className="gap-2"><Home className="h-4 w-4" />الصفحة الرئيسية</Link>
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="gap-2"><ShieldCheck className="h-4 w-4" />لوحة الإدارة</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="gap-2 text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4" />تسجيل الخروج
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountMenu;
