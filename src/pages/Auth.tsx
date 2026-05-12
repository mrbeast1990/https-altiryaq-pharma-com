import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo.png";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const requestLocation = () =>
    new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error("المتصفح لا يدعم تحديد الموقع"));
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 15000 }
      );
    });

  const handleGetLocation = async () => {
    setLocating(true);
    try {
      const c = await requestLocation();
      setCoords(c);
      toast({ title: "تم تحديد موقعك" });
    } catch (e: any) {
      toast({ title: "تعذر تحديد الموقع", description: e.message, variant: "destructive" });
    }
    setLocating(false);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate("/store");
    });
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast({ title: "خطأ في تسجيل الدخول", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "تم تسجيل الدخول بنجاح" });
      navigate("/store");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      toast({ title: "أدخل البريد الإلكتروني", variant: "destructive" });
      return;
    }
    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    setResetLoading(false);
    if (error) {
      toast({ title: "تعذّر الإرسال", description: error.message, variant: "destructive" });
    } else {
      toast({
        title: "تم إرسال الرابط",
        description: "تحقق من بريدك الإلكتروني لإعادة تعيين كلمة المرور",
      });
      setForgotOpen(false);
      setResetEmail("");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      toast({ title: "جميع الحقول مطلوبة", variant: "destructive" });
      return;
    }
    let location = coords;
    if (!location) {
      try {
        location = await requestLocation();
        setCoords(location);
      } catch {
        toast({ title: "يجب السماح بتحديد الموقع لإكمال التسجيل", variant: "destructive" });
        return;
      }
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          latitude: String(location.lat),
          longitude: String(location.lng),
        },
      },
    });
    setLoading(false);
    if (error) {
      toast({ title: "خطأ في إنشاء الحساب", description: error.message, variant: "destructive" });
    } else {
      toast({
        title: "تم إنشاء الحساب",
        description: "حسابك قيد المراجعة. ستظهر لك الأسعار بعد موافقة الإدارة.",
      });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 font-cairo relative overflow-hidden"
      dir="rtl"
      style={{
        background:
          "radial-gradient(circle at 20% 10%, hsl(var(--primary)/0.18), transparent 50%), radial-gradient(circle at 80% 90%, hsl(var(--primary)/0.12), transparent 55%), hsl(var(--background))",
      }}
    >
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:32px_32px]" />
      <Card className="w-full max-w-md p-8 relative shadow-2xl border-primary/10 backdrop-blur-sm bg-card/95">
        <div className="absolute -top-4 right-1/2 translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 shadow-md">
          <ShieldCheck className="h-3 w-3" /> دخول آمن
        </div>
        <Link to="/" className="flex flex-col items-center gap-2 mb-6 mt-2">
          <div className="p-3 rounded-2xl bg-primary/10 ring-1 ring-primary/20">
            <img src={logo} alt="الترياق الشافي" className="h-14 w-auto" />
          </div>
          <h1 className="text-xl font-bold text-foreground">صيدلية الترياق الشافي</h1>
          <p className="text-xs text-muted-foreground">بوابة الحسابات ولوحة الإدارة</p>
        </Link>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="signin">تسجيل الدخول</TabsTrigger>
            <TabsTrigger value="signup">إنشاء حساب</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-in">البريد الإلكتروني</Label>
                <Input id="email-in" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pw-in">كلمة المرور</Label>
                <Input id="pw-in" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                دخول
              </Button>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="block w-full text-center text-sm text-primary hover:underline"
              >
                نسيت كلمة المرور؟
              </button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name-up">الاسم الكامل *</Label>
                <Input id="name-up" required value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone-up">رقم الهاتف *</Label>
                <Input id="phone-up" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addr-up">العنوان التفصيلي *</Label>
                <Textarea id="addr-up" required value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} rows={2} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-up">البريد الإلكتروني</Label>
                <Input id="email-up" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pw-up">كلمة المرور (6 أحرف فأكثر)</Label>
                <Input id="pw-up" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="button" variant="outline" className="w-full gap-2" onClick={handleGetLocation} disabled={locating}>
                {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                {coords ? `تم تحديد الموقع ✓` : "تحديد الموقع الجغرافي *"}
              </Button>
              {coords && (
                <p className="text-xs text-muted-foreground text-center">
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                إنشاء حساب
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                * بعد التسجيل ينتظر حسابك موافقة الإدارة لعرض الأسعار.
              </p>
            </form>
          </TabsContent>
        </Tabs>

        <Link to="/" className="flex items-center justify-center gap-1 mt-6 text-sm text-muted-foreground hover:text-primary">
          <ArrowRight className="h-4 w-4" />
          العودة للرئيسية
        </Link>
      </Card>

      {forgotOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setForgotOpen(false)}
        >
          <Card className="w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">إعادة تعيين كلمة المرور</h2>
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">البريد الإلكتروني</Label>
                <Input
                  id="reset-email"
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={resetLoading}>
                {resetLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                إرسال الرابط
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setForgotOpen(false)}
              >
                إلغاء
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Auth;