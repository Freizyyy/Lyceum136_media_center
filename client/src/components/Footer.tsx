import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";
import { Mail, Phone, MapPin, Facebook, Instagram, Globe } from "lucide-react";

export default function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t("home.hero.title")}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {language === "ru"
                ? "Медиа-центр Лицея №136, освещающий события и достижения нашего учебного заведения."
                : "Media center of Lyceum No. 136, covering events and achievements of our educational institution."}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">
              {language === "ru" ? "Навигация" : "Navigation"}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/">
                  <a className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline">
                    {t("nav.home")}
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/news">
                  <a className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline">
                    {t("nav.news")}
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/gallery">
                  <a className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline">
                    {t("nav.gallery")}
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <a className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline">
                    {t("nav.about")}
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">
              {t("contacts.title")}
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent" />
                <span className="text-sm text-muted-foreground">
                  {language === "ru"
                    ? "Космическая 10, Новосибирск"
                    : "Kosmicheskaya 10, Novosibirsk"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0 text-accent" />
                <a
                  href="tel:+79139999999"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline"
                >
                  +7 (913) 999-99-99
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0 text-accent" />
                <a
                  href="mailto:info@lyceum136.ru"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors no-underline"
                >
                  info@lyceum136.ru
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">
              {t("footer.followUs")}
            </h4>
            <div className="flex gap-4">
              <a
                href="https://vk.com/lyceumreview"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-accent transition-colors"
              >
                <Globe className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-accent transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-accent transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              {t("footer.copyright")}
            </p>
            <div className="flex gap-6 text-xs text-muted-foreground">
              <a href="#" className="hover:text-accent transition-colors no-underline">
                {language === "ru" ? "Политика" : "Policy"}
              </a>
              <a href="#" className="hover:text-accent transition-colors no-underline">
                {language === "ru" ? "Условия" : "Terms"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
