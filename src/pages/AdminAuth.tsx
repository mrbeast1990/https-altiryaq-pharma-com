import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2, ShieldCheck, ArrowRight, Lock } from "lucide-react";

const AdminAuth = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (data) navigate("/admin");
    });
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data: signInData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !signInData.user) {
      setLoading(false);
      toast({ title: "فشل تسجيل الدخول", description: error?.message ?? "بيانات غير صحيحة", variant: "destructive" });
      return;
    }
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", signInData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    setLoading(false);
    if (!roleRow) {
      await supabase.auth.signOut();
      toast({
        title: "ليس حساب إدارة",
        description: "هذه البوابة مخصصة للمدراء فقط.",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "مرحباً بك في لوحة الإدارة" });
    navigate("/admin");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 font-cairo relative overflow-hidden bg-slate-950"
      dir="rtl"
      style={{
        background:
          "radial-gradient(circle at 30% 20%, hsl(var(--primary)/0.25), transparent 55%), radial-gradient(circle at 70% 80%, hsl(var(--primary)/0.15), transparent 55%), #0b1220",
      }}
    >
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
      <Card className="w-full max-w-md p-8 relative shadow-2xl border-primary/20 bg-card/95 backdrop-blur-sm">
        <div className="absolute -top-4 right-1/2 translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 shadow-md">
          <Lock className="h-3 w-3" /> منطقة محظورة
        </div>

        <div className="flex flex-col items-center gap-3 mb-6 mt-2">
          <div className="p-4 rounded-2xl bg-primary/10 ring-1 ring-primary/30">
            <ShieldCheck className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">بوابة الإدارة</h1>
          <p className="text-xs text-muted-foreground text-center">
            دخول مخصص لمدراء صيدلية الترياق الشافي فقط
          </p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">البريد الإلكتروني</Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-pw">كلمة المرور</Label>
            <Input
              id="admin-pw"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full gap-2" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <ShieldCheck className="h-4 w-4" />
            دخول الإدارة
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-border/60 text-center space-y-2">
          <p className="text-[11px] text-muted-foreground">
            هل أنت زبون؟ سجّل الدخول من بوابة العملاء.
          </p>
          <div className="flex items-center justify-center gap-3 text-sm">
            <Link to="/auth" className="text-primary hover:underline">دخول العملاء</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/" className="text-muted-foreground hover:text-primary inline-flex items-center gap-1">
              <ArrowRight className="h-3 w-3" /> الرئيسية
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminAuth;