import { useState } from "react";
import { Menu, X, MessageCircle, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

const navLinks = [
  { label: "الرئيسية", href: "#hero" },
  { label: "من نحن", href: "#about" },
  { label: "خدماتنا", href: "#services" },
  { label: "الترياق ستور", href: "/store", external: true },
  { label: "تواصل معنا", href: "#contact" },
];

const WHATSAPP_URL = "https://wa.me/218915938155";
const FACEBOOK_URL = "https://www.facebook.com/share/16Gkt6tRS1/";

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* Top Bar - Info */}
      <div className="bg-background border-b border-border/50 hidden md:block">
        <div className="container flex items-center justify-between h-10 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <a href="tel:+218915938155" className="flex items-center gap-1.5 hover:text-primary transition-colors">
              <Phone className="h-3.5 w-3.5" />
              <span>0915938155</span>
            </a>
            <a
              href="https://maps.app.goo.gl/ECmvmaR8GadESRhG6?g_st=ac"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>أجدابيا - الخويطة - حي 7 أكتوبر - طريق المزدوج تحت الكوبري - مقابل محل الشامل للهاتف</span>
            </a>
          </div>
          <div className="flex items-center gap-3">
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className="hover:text-primary transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="واتساب" className="hover:text-primary transition-colors">
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="bg-card/95 backdrop-blur-sm shadow-sm">
        <div className="container flex items-center justify-between h-16">
          {/* Logo + Name */}
          <a href="#hero" className="flex items-center gap-3">
            <img src={logo} alt="صيدلية الترياق الشافي" className="h-12 w-auto" />
            <div className="flex flex-col">
              <span className="font-bold text-foreground text-sm md:text-base leading-tight">صيدلية الترياق الشافي</span>
              <span className="text-[10px] md:text-xs text-muted-foreground leading-tight">أجدابيا</span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              link.external ? (
                <Link key={link.href} to={link.href} className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  {link.label}
                </Link>
              ) : (
                <a key={link.href} href={link.href} className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  {link.label}
                </a>
              )
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:block">
            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 gap-2">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                تواصل معنا
              </a>
            </Button>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="القائمة"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-card border-t border-border animate-fade-in">
          <nav className="container py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              link.external ? (
                <Link key={link.href} to={link.href} className="text-sm font-medium text-foreground/80 hover:text-primary py-2" onClick={() => setMobileOpen(false)}>
                  {link.label}
                </Link>
              ) : (
                <a key={link.href} href={link.href} className="text-sm font-medium text-foreground/80 hover:text-primary py-2" onClick={() => setMobileOpen(false)}>
                  {link.label}
                </a>
              )
            ))}
            <div className="flex items-center gap-3 pt-2 border-t border-border">
              <Button asChild size="sm" className="bg-primary hover:bg-primary/90 gap-2 flex-1">
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  تواصل معنا
                </a>
              </Button>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك">
                <svg className="w-5 h-5 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
