import { MessageCircle } from "lucide-react";
import logo from "@/assets/logo.png";

const WHATSAPP_URL = "https://wa.me/218915938155";
const FACEBOOK_URL = "https://www.facebook.com/share/16Gkt6tRS1/";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground py-12">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Logo & Desc */}
          <div className="flex flex-col items-center md:items-start">
            <img src={logo} alt="صيدلية الترياق الشافي" className="h-14 w-auto mb-3 brightness-200" />
            <p className="text-primary-foreground/70 text-sm leading-relaxed text-center md:text-right">
              صيدلية الترياق الشافي – ملتزمون بتقديم أفضل الخدمات الدوائية لصحتكم وراحتكم.
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center">
            <h3 className="font-bold mb-4 text-primary-foreground/90">روابط سريعة</h3>
            <nav className="flex flex-col gap-2">
              <a href="#services" className="text-sm text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors">خدماتنا</a>
              <a href="#order" className="text-sm text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors">طلب الأدوية</a>
              <a href="#contact" className="text-sm text-primary-foreground/60 hover:text-primary-foreground/90 transition-colors">تواصل معنا</a>
            </nav>
          </div>

          {/* Social */}
          <div className="text-center md:text-left">
            <h3 className="font-bold mb-4 text-primary-foreground/90">تابعنا</h3>
            <div className="flex items-center justify-center md:justify-start gap-3">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="واتساب"
                className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك"
                className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 pt-6 text-center">
          <p className="text-primary-foreground/50 text-sm">
            © 2026 صيدلية الترياق الشافي – جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
