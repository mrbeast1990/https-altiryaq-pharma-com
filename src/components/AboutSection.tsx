import { Shield, Award, Zap } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const points = [
  { icon: Shield, title: "ثقة", desc: "أدوية أصلية ومعتمدة من مصادر موثوقة" },
  { icon: Award, title: "خبرة", desc: "فريق صيدلي مؤهل بخبرة طويلة في المجال" },
  { icon: Zap, title: "خدمة سريعة", desc: "سرعة في تقديم الخدمة وتلبية الاحتياجات" },
];

const AboutSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="about" className="py-16 md:py-20 bg-card" ref={ref}>
      <div className={`container transition-all duration-700 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">من نحن</h2>
          <div className="w-16 h-1 bg-primary mx-auto rounded-full mb-6" />
          <p className="text-muted-foreground text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
            صيدلية الترياق الشافي ملتزمة بتقديم خدمات دوائية موثوقة للمجتمع، مع فريق صيدلي مؤهل وخبرة طويلة في المجال.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {points.map((p, i) => (
            <div
              key={i}
              className="flex flex-col items-center text-center p-6 rounded-xl bg-background border border-border/50 shadow-sm"
            >
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <p.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{p.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
