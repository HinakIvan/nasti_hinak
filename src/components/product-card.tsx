import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
type ProductCardData = { slug: string; title: string; category: string; level: string; price: string; tone: "warm" | "deep" | "soft"; label: string };
export function ProductCard({ product, locale }: { product: ProductCardData; locale: Locale }) {
  const toneClass = { warm: "from-[#76533d] via-[#39271e] to-[#1d1511]", deep: "from-[#4a3c34] via-[#241b16] to-[#17110e]", soft: "from-[#806b5b] via-[#3c2b21] to-[#1c1511]" }[product.tone];
  return <article className="group"><Link href={`/${locale}/catalog`} aria-label={product.title} className={`video-placeholder relative block aspect-[4/5] overflow-hidden border border-soft bg-gradient-to-br ${toneClass}`}>
    <span className="absolute left-4 top-4 z-10 text-[9px] tracking-[.18em] text-[#f0dfd1]/70">{product.label} / FRAME UP</span><span className="absolute bottom-4 right-4 z-10 grid size-11 place-items-center rounded-full border border-white/35 bg-black/10 text-sm text-white transition group-hover:bg-white/15">↗</span><span className="absolute bottom-4 left-4 z-10 text-[9px] tracking-[.16em] text-[#f0dfd1]/70">{locale === "ru" ? "ПРЕВЬЮ" : "PREVIEW"}</span>
  </Link><div className="flex items-start justify-between gap-3 pt-4"><div><p className="eyebrow text-[8px]">{product.category}</p><h3 className="mt-2 font-serif text-xl">{product.title}</h3><p className="mt-1 text-[9px] tracking-[.14em] text-muted">{product.level}</p></div><span className="pt-1 text-sm text-[#e2cbb8]">{product.price}</span></div></article>;
}
