import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "@/components/language-switcher";

export function SiteHeader({ locale }: { locale: Locale }) {
  const isRu = locale === "ru";
  return (
    <header className="site-header frame-shell">
      <Link href={`/${locale}`} className="brand-lockup" aria-label="Nasti Hinak Frame Up">
        <span className="brand-lockup__name">NASTI HINAK</span>
        <span className="brand-lockup__sub">FRAME UP</span>
      </Link>
      <nav className="desktop-nav" aria-label={isRu ? "Основная навигация" : "Main navigation"}>
        <Link href={`/${locale}/catalog`}>{isRu ? "КАТАЛОГ" : "THE COLLECTION"}</Link>
        <Link href={`/${locale}/about`}>{isRu ? "О НАСТЕ" : "ABOUT"}</Link>
        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">INSTAGRAM ↗</a>
      </nav>
      <div className="header-actions">
        <LanguageSwitcher locale={locale} returnTo={`/${locale}`} />
        <span className="cart-soon" aria-label={isRu ? "Корзина появится позже" : "Shopping bag coming soon"}>BAG <b>0</b></span>
      </div>
    </header>
  );
}
