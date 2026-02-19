import { Pill, Zap, Users, Heart } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const reasons = [
  { icon: Pill, title: "أدوية أصلية", desc: "جميع منتجاتنا أصلية ومعتمدة" },
  { icon: Zap, title: "خدمة سريعة", desc: "نلتزم بسرعة التقديم والتوصيل" },
  { icon: Users, title: "فريق صيدلي مؤهل", desc: "كوادر متخصصة ومرخصة" },
  { icon: Heart, title: "اهتمام شخصي", desc: "نهتم بكل عميل بشكل فردي" },
];

const WhyUsSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="py-16 md:py-20 bg-background" ref={ref}>
      <div className={`container transition-all duration-700 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">لماذا نحن؟</h2>
          <div className="w-16 h-1 bg-primary mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {reasons.map((r, i) => (
            <div key={i} className="flex flex-col items-center text-center p-5 rounded-xl bg-card border border-border/50 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <r.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-1 text-sm md:text-base">{r.title}</h3>
              <p className="text-muted-foreground text-xs md:text-sm">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
