import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "@/components/language-switcher";
export function SiteHeader({ locale }: { locale: Locale }) {
  const isRu = locale === "ru";
  return <header className="frame-shell flex min-h-[76px] items-center justify-between border-b border-soft">
    <Link href={`/${locale}`} className="group flex flex-col leading-none"><span className="font-serif text-lg tracking-[.12em] text-[#f1e7dc]">NASTI HINAK</span><span className="mt-1 text-[8px] tracking-[.38em] text-[#b99a82]">FRAME UP</span></Link>
    <nav className="hidden items-center gap-8 md:flex">
      <Link className="text-[10px] tracking-[.16em] text-[#c8b8aa] hover:text-white" href={`/${locale}/catalog`}>{isRu ? "КАТАЛОГ" : "CATALOG"}</Link>
      <Link className="text-[10px] tracking-[.16em] text-[#c8b8aa] hover:text-white" href={`/${locale}/about`}>{isRu ? "О НАСТЕ" : "ABOUT"}</Link>
      <span className="text-[10px] tracking-[.16em] text-[#76675d]">{isRu ? "ЛИЧНЫЙ КАБИНЕТ" : "MY ACCOUNT"}</span>
    </nav>
    <div className="flex items-center gap-1"><LanguageSwitcher locale={locale} returnTo={`/${locale}`} /><span aria-label={isRu ? "Корзина скоро появится" : "Cart coming soon"} className="grid size-9 place-items-center border border-soft text-xs text-[#e6d5c6]">0</span></div>
  </header>;
}
