import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.news"), href: "/news" },
    { label: t("nav.gallery"), href: "/gallery" },
    { label: t("nav.about"), href: "/about" },
    { label: t("nav.contacts"), href: "/contacts" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="container py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <a className="flex flex-col items-start no-underline">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Lyceum Review
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground font-light tracking-widest">
                {language === "ru" ? "ЛИЦЕЙ №136" : "LYCEUM NO. 136"}
              </p>
            </a>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a className="text-sm font-medium text-foreground hover:text-accent transition-colors no-underline">
                  {item.label}
                </a>
              </Link>
            ))}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <div className="hidden sm:flex items-center gap-2 border border-border rounded px-2 py-1">
              <button
                onClick={() => setLanguage("ru")}
                className={`px-2 py-1 text-xs font-medium transition-colors ${
                  language === "ru"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                РУ
              </button>
              <div className="w-px h-4 bg-border" />
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 text-xs font-medium transition-colors ${
                  language === "en"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-none"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-foreground hover:text-accent transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-border flex flex-col gap-3">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a
                  className="text-sm font-medium text-foreground hover:text-accent transition-colors no-underline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              </Link>
            ))}
            {/* Mobile Language Toggle */}
            <div className="flex gap-2 mt-2 pt-2 border-t border-border">
              <button
                onClick={() => {
                  setLanguage("ru");
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  language === "ru"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                РУ
              </button>
              <button
                onClick={() => {
                  setLanguage("en");
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  language === "en"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                EN
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
