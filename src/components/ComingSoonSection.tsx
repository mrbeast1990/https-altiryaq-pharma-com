import { ShoppingCart, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

const ComingSoonSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="order" className="py-16 md:py-20 bg-card" ref={ref}>
      <div className={`container transition-all duration-700 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-background rounded-2xl border border-border/50 p-8 md:p-10 shadow-md text-center relative overflow-hidden">
            {/* Decorative */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-l from-pharmacy-gold via-pharmacy-gold-light to-pharmacy-gold" />
            
            {/* Background logo watermark */}
            <img 
              src={logo} 
              alt="" 
              className="absolute top-2 bottom-4 left-0 right-0 mx-auto w-full h-[calc(100%-1.5rem)] object-contain opacity-10 pointer-events-none select-none"
            />

            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="h-8 w-8 text-primary" />
            </div>

            <Badge className="bg-primary/10 text-primary border-primary/30 mb-4 text-lg md:text-xl px-6 py-2">
              متاح الآن
            </Badge>

            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              الترياق ستور – طلب الأدوية أونلاين
            </h2>

            <p className="text-muted-foreground leading-relaxed mb-8 max-w-lg mx-auto">
              تصفّح أقسام المتجر بتصميمه الجديد. تُضاف المنتجات تباعًا، ويُرسل الطلب مباشرة إلى الصيدلية عبر واتساب.
            </p>

            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 gap-2 text-base">
              <Link to="/store">
                <ShoppingCart className="h-5 w-5" />
                ادخل الترياق ستور
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ComingSoonSection;
