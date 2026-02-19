import { FileText, Pill, Activity, Stethoscope, Briefcase } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const services = [
  { icon: FileText, title: "صرف الوصفات الطبية", desc: "صرف دقيق وآمن لجميع الوصفات الطبية المعتمدة" },
  { icon: Pill, title: "أدوية أصلية", desc: "نوفر أدوية أصلية من أفضل الشركات العالمية" },
  { icon: Activity, title: "قياس الضغط والسكر", desc: "خدمة قياس مجانية بأجهزة حديثة ودقيقة" },
  { icon: Stethoscope, title: "استشارات دوائية", desc: "فريقنا الصيدلي جاهز لتقديم الاستشارات المتخصصة" },
  { icon: Briefcase, title: "مستلزمات طبية", desc: "تشكيلة واسعة من المستلزمات والأجهزة الطبية" },
];

const ServicesSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="services" className="py-16 md:py-20 bg-background" ref={ref}>
      <div className={`container transition-all duration-700 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">خدماتنا</h2>
          <div className="w-16 h-1 bg-primary mx-auto rounded-full mb-6" />
          <p className="text-muted-foreground max-w-xl mx-auto">نقدم مجموعة متكاملة من الخدمات الصحية لخدمتكم</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {services.map((s, i) => (
            <div
              key={i}
              className="group bg-card rounded-xl border border-border/50 p-6 shadow-sm hover:shadow-lg hover:scale-[1.03] transition-all duration-300 cursor-default"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <s.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{s.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
