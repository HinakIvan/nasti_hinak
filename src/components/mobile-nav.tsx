import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";

export function MobileNav({ locale }: { locale: Locale }) {
  const isRu = locale === "ru";
  return (
    <nav aria-label={isRu ? "Основная навигация" : "Main navigation"} className="mobile-nav">
      <Link href={`/${locale}`} className="mobile-nav__item">
        <span aria-hidden="true">⌂</span><small>{isRu ? "Главная" : "Home"}</small>
      </Link>
      <Link href={`/${locale}/catalog`} className="mobile-nav__item">
        <span aria-hidden="true">▦</span><small>{isRu ? "Каталог" : "Explore"}</small>
      </Link>
      <Link href={`/${locale}/about`} className="mobile-nav__item">
        <span aria-hidden="true">✳</span><small>{isRu ? "О Насте" : "About"}</small>
      </Link>
      <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="mobile-nav__item">
        <span aria-hidden="true">◎</span><small>Instagram</small>
      </a>
    </nav>
  );
}
