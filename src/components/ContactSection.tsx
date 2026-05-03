import { Phone, MessageCircle, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const WHATSAPP_URL = "https://wa.me/218915938155";

const contactInfo = [
  { icon: Phone, label: "رقم الهاتف", value: "0915938155", href: "tel:+218915938155" },
  { icon: MessageCircle, label: "واتساب", value: "تواصل معنا", href: WHATSAPP_URL },
  { icon: MapPin, label: "العنوان", value: "أجدابيا - الخويطة - حي 7 أكتوبر - طريق المزدوج تحت الكوبري - مقابل محل الشامل للهاتف", href: "https://maps.app.goo.gl/ECmvmaR8GadESRhG6?g_st=ac" },
  { icon: Clock, label: "ساعات العمل", value: "السبت – الخميس: 8 صباحًا – 10 مساءً", href: null },
];

const ContactSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="contact" className="py-16 md:py-20 bg-background" ref={ref}>
      <div className={`container transition-all duration-700 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">تواصل معنا</h2>
          <div className="w-16 h-1 bg-primary mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto mb-10">
          {contactInfo.map((c, i) => {
            const Inner = (
              <div className="flex items-start gap-4 bg-card rounded-xl border border-border/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <c.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{c.label}</p>
                  <p className="font-semibold text-foreground text-sm">{c.value}</p>
                </div>
              </div>
            );
            return c.href ? (
              <a key={i} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                {Inner}
              </a>
            ) : (
              <div key={i}>{Inner}</div>
            );
          })}
        </div>

        {/* Map Placeholder */}
        <div className="max-w-3xl mx-auto rounded-xl overflow-hidden border border-border/50 shadow-sm bg-muted h-56 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">خريطة Google Maps – قريبًا</p>
          </div>
        </div>

        {/* Social */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="واتساب">
            <Button variant="outline" size="icon" className="border-primary/20 hover:bg-primary/5">
              <MessageCircle className="h-5 w-5 text-primary" />
            </Button>
          </a>
          <a href="https://www.facebook.com/share/16Gkt6tRS1/" target="_blank" rel="noopener noreferrer" aria-label="فيسبوك">
            <Button variant="outline" size="icon" className="border-primary/20 hover:bg-primary/5">
              <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
