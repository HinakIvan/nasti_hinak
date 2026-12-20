import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { dictionaries, type Locale } from "@/i18n/dictionaries";

const sampleProducts = [
  { slug: "movement-foundations", title: "Movement Foundations", category: "CHOREOGRAPHY BREAKDOWN", level: "ALL LEVELS", price: "€25", tone: "warm" as const, label: "01" },
  { slug: "commercial-flow", title: "Commercial Flow", category: "ONLINE PROGRAM", level: "INTERMEDIATE", price: "€35", tone: "deep" as const, label: "02" },
  { slug: "heels-expression", title: "Heels Expression", category: "SOLO PRODUCTION", level: "ADVANCED", price: "€30", tone: "soft" as const, label: "03" },
];
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (rawLocale !== "en" && rawLocale !== "ru") notFound();
  const locale = rawLocale as Locale;
  const t = dictionaries[locale];
  return <>
    <SiteHeader locale={locale} />
    <main>
      <section className="frame-shell pt-5 sm:pt-8"><div className="hero-panel flex items-end px-6 pb-9 pt-16 sm:px-12 sm:pb-14">
        <div className="relative z-10 max-w-2xl"><p className="eyebrow mb-5">{t.heroEyebrow}</p><h1 className="display-title max-w-xl text-6xl sm:text-8xl">{t.heroTitle}</h1><p className="mt-6 max-w-md text-sm leading-7 text-[#d0c0b3] sm:text-base">{t.heroText}</p><Link href={`/${locale}/catalog`} className="mt-8 inline-flex min-h-12 items-center justify-center bg-[#e6d5c6] px-6 text-[10px] font-bold tracking-[.2em] text-[#241913] transition hover:bg-white">{t.exploreCta}</Link><p className="mt-8 eyebrow">{t.signature}</p></div>
        <span className="absolute right-6 top-6 z-10 text-[10px] tracking-[.25em] text-[#e2c9b4]/70">NH / FU</span>
      </div></section>
      <section className="frame-shell py-16 sm:py-24"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="eyebrow mb-3">{t.curatedLabel}</p><h2 className="display-title text-4xl sm:text-5xl">{t.featuredTitle}</h2></div><Link href={`/${locale}/catalog`} className="hidden border-b border-[#a98a73] pb-2 text-xs text-[#d6c3b4] sm:block">{t.viewAll} ↗</Link></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{sampleProducts.map((product) => <ProductCard key={product.slug} product={product} locale={locale} />)}</div><Link href={`/${locale}/catalog`} className="mt-7 inline-flex text-xs text-[#d6c3b4] sm:hidden">{t.viewAll} ↗</Link>
      </section>
      <section className="border-y border-soft bg-[#1d1511] py-16 sm:py-20"><div className="frame-shell"><p className="eyebrow mb-3">{t.philosophyLabel}</p><div className="grid gap-8 md:grid-cols-[1.2fr_.8fr] md:items-end"><h2 className="display-title max-w-2xl text-5xl sm:text-6xl">{t.philosophyTitle}</h2><p className="max-w-md text-sm leading-7 text-muted">{t.philosophyText}</p></div></div></section>
      <section className="frame-shell grid gap-8 py-16 sm:grid-cols-2 sm:py-24"><div className="video-placeholder min-h-[320px] border border-soft sm:min-h-[420px]"><span className="absolute bottom-5 left-5 z-10 eyebrow">{t.aboutImageLabel}</span></div><div className="flex flex-col justify-center py-4 sm:pl-8"><p className="eyebrow mb-4">{t.aboutLabel}</p><h2 className="display-title text-5xl sm:text-6xl">{t.aboutTitle}</h2><p className="mt-6 max-w-md text-sm leading-7 text-muted">{t.aboutText}</p><Link href={`/${locale}/about`} className="mt-8 inline-flex w-fit border-b border-[#a98a73] pb-2 text-xs tracking-[.12em]">{t.aboutCta} ↗</Link></div></section>
      <section className="frame-shell pb-20"><div className="surface-card flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10"><div><p className="eyebrow mb-3">{t.nextChapterLabel}</p><h2 className="display-title text-4xl">{t.nextChapterTitle}</h2></div><Link href={`/${locale}/catalog`} className="inline-flex min-h-12 items-center justify-center bg-[#e6d5c6] px-6 text-[10px] font-bold tracking-[.2em] text-[#241913]">{t.exploreCta}</Link></div></section>
    </main>
    <SiteFooter locale={locale} />
  </>;
}
