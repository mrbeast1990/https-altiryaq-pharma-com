import { ShoppingCart, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import logo from "@/assets/logo.png";

const WHATSAPP_URL = "https://wa.me/218915938155?text=%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A3%D9%86%20%D9%8A%D8%AA%D9%85%20%D8%A5%D8%A8%D9%84%D8%A7%D8%BA%D9%8A%20%D8%B9%D9%86%D8%AF%20%D8%A5%D8%B7%D9%84%D8%A7%D9%82%20%D8%AE%D8%AF%D9%85%D8%A9%20%D8%A7%D9%84%D8%B7%D9%84%D8%A8%20%D8%A3%D9%88%D9%86%D9%84%D8%A7%D9%8A%D9%86";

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

            <Badge className="bg-pharmacy-gold-light text-pharmacy-gold border-pharmacy-gold/30 mb-4 text-lg md:text-xl px-6 py-2">
              Soon – قريبًا
            </Badge>

            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              طلب الأدوية والمنتجات – قريبًا
            </h2>

            <p className="text-muted-foreground leading-relaxed mb-8 max-w-lg mx-auto">
              نحن نعمل على إطلاق خدمة الطلب أونلاين لتسهيل وصول أدويتك بسرعة وأمان.
            </p>

            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 gap-2 text-base">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-5 w-5" />
                أبلغني عند الإطلاق
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ComingSoonSection;
