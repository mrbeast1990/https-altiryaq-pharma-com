import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { Trash2, Plus, Minus, MessageCircle, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { z } from "zod";
import { toast } from "@/hooks/use-toast";
import { activeOrderSubmission } from "@/lib/store/orderSubmission";

const PHONE = "218915938155";

const customerSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جداً").max(100),
  phone: z.string().trim().min(8, "رقم الهاتف غير صحيح").max(20),
  address: z.string().trim().min(3, "العنوان مطلوب").max(300),
  notes: z.string().max(500).optional(),
});

const CartSheet = ({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) => {
  const { items, updateQty, removeItem, total, clear } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<"cart" | "checkout">("cart");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("full_name, phone, address")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setName((prev) => prev || data.full_name || "");
        setPhone((prev) => prev || data.phone || "");
        setAddress((prev) => prev || data.address || "");
      });
  }, [user]);

  const handleSend = async () => {
    if (!user) {
      toast({ title: "يجب تسجيل الدخول", variant: "destructive" });
      return;
    }
    const parsed = customerSchema.safeParse({ name, phone, address, notes });
    if (!parsed.success) {
      toast({
        title: "تحقق من البيانات",
        description: parsed.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    // 1. Save order to database FIRST
    const orderItems = items.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      subtotal: Number((i.price * i.quantity).toFixed(2)),
    }));

    const result = await activeOrderSubmission.submit({
      userId: user.id,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerAddress: address.trim(),
      notes: notes.trim() || null,
      total: Number(total.toFixed(2)),
      items: orderItems,
    });

    if (!result.ok) {
      toast({
        title: "تعذّر حفظ الطلب",
        description: result.message,
        variant: "destructive",
      });
      return; // Do NOT clear cart, do NOT open WhatsApp
    }

    // 2. Only after successful save: open WhatsApp
    const lines = [
      "*طلب جديد من الترياق ستور*",
      "",
      "*المنتجات:*",
      ...items.map(
        (i, idx) =>
          `${idx + 1}. ${i.name} × ${i.quantity} = ${(i.price * i.quantity).toFixed(2)} د.ل`
      ),
      "",
      `*الإجمالي:* ${total.toFixed(2)} د.ل`,
      "",
      "*بيانات العميل:*",
      `الاسم: ${name}`,
      `الهاتف: ${phone}`,
      `العنوان: ${address}`,
      ...(notes ? [`ملاحظات: ${notes}`] : []),
    ];

    const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank");

    // 3. Only after save + WhatsApp open: clear cart
    clear();
    onOpenChange(false);
    setStep("cart");
    setName(""); setPhone(""); setAddress(""); setNotes("");
    toast({ title: "تم حفظ الطلب وإرساله عبر واتساب" });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex flex-col w-full sm:max-w-md font-cairo" dir="rtl">
        <SheetHeader>
          <SheetTitle className="text-right">{step === "cart" ? "سلة المشتريات" : "بيانات الطلب"}</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
              <ShoppingBag className="h-10 w-10 text-primary" />
            </span>
            <p className="font-bold text-foreground">السلة فارغة</p>
            <p className="max-w-xs text-center text-sm">ستتمكن من إضافة المنتجات إلى السلة فور نشرها في المتجر.</p>
          </div>
        ) : step === "cart" ? (
          <>
            <div className="flex-1 overflow-y-auto space-y-3 py-4">
              {items.map((i) => (
                <div key={i.id} className="flex gap-3 rounded-2xl border bg-card p-3 shadow-card">
                  <div className="w-16 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                    {i.image_url && <img src={i.image_url} alt={i.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm line-clamp-1">{i.name}</p>
                    <p className="text-primary font-bold text-sm">{i.price.toFixed(2)} د.ل</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => updateQty(i.id, i.quantity - 1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-semibold w-6 text-center">{i.quantity}</span>
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => updateQty(i.id, i.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive ml-auto" onClick={() => removeItem(i.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <SheetFooter className="border-t pt-4 flex-col gap-2 sm:flex-col">
              <div className="flex justify-between w-full text-lg font-bold">
                <span>الإجمالي:</span>
                <span className="text-primary">{total.toFixed(2)} د.ل</span>
              </div>
              <Button className="w-full gap-2" size="lg" onClick={() => setStep("checkout")}>
                <MessageCircle className="h-4 w-4" />
                متابعة الطلب
              </Button>
            </SheetFooter>
          </>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4 py-4">
              <div className="space-y-2">
                <Label>الاسم الكامل *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف *</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} type="tel" />
              </div>
              <div className="space-y-2">
                <Label>العنوان *</Label>
                <Textarea value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>ملاحظات (اختياري)</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={2} />
              </div>
              <div className="border-t pt-3 flex justify-between font-bold">
                <span>الإجمالي:</span>
                <span className="text-primary">{total.toFixed(2)} د.ل</span>
              </div>
            </div>
            <SheetFooter className="border-t pt-4 flex-col gap-2 sm:flex-col">
              <Button className="w-full gap-2 bg-[#25D366] hover:bg-[#20bd5a]" size="lg" onClick={handleSend}>
                <MessageCircle className="h-4 w-4" />
                إرسال الطلب عبر واتساب
              </Button>
              <Button variant="outline" className="w-full" onClick={() => setStep("cart")}>
                رجوع
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;