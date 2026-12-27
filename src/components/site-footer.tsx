import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
export function SiteFooter({ locale }: { locale: Locale }) {
  const isRu = locale === "ru";
  return <footer className="border-t border-soft py-8"><div className="frame-shell flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div><p className="font-serif text-lg tracking-[.12em]">NASTI HINAK</p><p className="mt-1 text-[8px] tracking-[.38em] text-[#b99a82]">FRAME UP</p></div>
    <div className="flex flex-wrap gap-5 text-[10px] tracking-[.12em] text-muted"><Link href={`/${locale}/about`}>{isRu ? "О НАСТЕ" : "ABOUT"}</Link><Link href={`/${locale}/catalog`}>{isRu ? "КАТАЛОГ" : "CATALOG"}</Link><Link href={`/${locale}/cart`}>{isRu ? "КОРЗИНА" : "BAG"}</Link><Link href={`/${locale}/admin`}>{isRu ? "АДМИН" : "ADMIN"}</Link><span>INSTAGRAM</span></div>
    <p className="text-[10px] text-[#827267]">© {new Date().getFullYear()} Nasti Hinak Frame Up</p>
  </div></footer>;
}
