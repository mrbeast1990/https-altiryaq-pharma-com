import { MessageCircle, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

const slides: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Sparkles, title: "مرحبًا بك في الترياق ستور", text: "متجر صيدلية الترياق الشافي في أجدابيا، بتصميم جديد وتجربة تسوّق أسهل." },
  { icon: MessageCircle, title: "طلبك يصلنا عبر واتساب", text: "أضف ما تحتاجه إلى السلة وأرسل الطلب مباشرة إلى الصيدلية لتأكيده." },
  { icon: ShieldCheck, title: "أسعار للعملاء المعتمدين", text: "تظهر الأسعار ويُفتح الطلب بعد موافقة الصيدلية على حسابك." },
];

const PromoBanner = () => (
  <section aria-label="عروض وإعلانات" className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
    {slides.map(({ icon: Icon, title, text }) => (
      <article key={title} className="relative min-w-[85%] snap-center overflow-hidden rounded-2xl bg-gradient-brand p-6 text-primary-foreground shadow-card md:min-w-0">
        <Icon className="absolute -left-4 -top-4 h-28 w-28 opacity-10" />
        <Icon className="mb-3 h-7 w-7" />
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed opacity-90">{text}</p>
      </article>
    ))}
  </section>
);

export default PromoBanner;
