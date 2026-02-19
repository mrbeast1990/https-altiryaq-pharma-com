import { MessageCircle, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

const WHATSAPP_URL = "https://wa.me/218915938155";

const HeroSection = () => {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-bl from-accent via-background to-secondary py-20 md:py-28"
    >
      {/* Decorative circles */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-primary/8 rounded-full blur-2xl" />

      <div className="container relative z-10 text-center animate-fade-in">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-6">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          صيدلية الترياق الشافي
        </div>

        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
          صحتك أولويتنا
          <br />
          <span className="text-primary">وخدمتكم رسالتنا</span>
        </h1>

        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          صيدليتنا تقدم أفضل الخدمات والأدوية الأصلية مع سرعة وثقة في التوصيل.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 gap-2 text-base px-8">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" />
              تواصل معنا
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="gap-2 text-base px-8 border-primary/30 text-primary hover:bg-primary/5">
            <a href="#order">
              <ShoppingCart className="h-5 w-5" />
              اطلب دوائك – قريبًا
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
