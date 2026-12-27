import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const categoryLabels: Record<string, string> = {
  CHOREOGRAPHY_BREAKDOWN: "CHOREOGRAPHY",
  SOLO_PRODUCTION: "SOLO PRODUCTION",
  ONLINE_PROGRAM: "ONLINE PROGRAM",
  INDIVIDUAL_ONLINE: "INDIVIDUAL ONLINE",
};
const difficultyLabels: Record<string, string> = {
  BEGINNER: "BEGINNER", INTERMEDIATE: "INTERMEDIATE", ADVANCED: "ADVANCED", ALL_LEVELS: "ALL LEVELS",
};

export default async function CatalogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  const records = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "asc" },
    include: { translations: true },
  });
  const products = records.map((product, index) => {
    const translation = product.translations.find((item) => item.locale === (isRu ? "RU" : "EN"))
      ?? product.translations.find((item) => item.locale === "EN")
      ?? product.translations[0];
    const category = categoryLabels[product.type] ?? product.type;
    const level = product.difficulty ? difficultyLabels[product.difficulty] ?? product.difficulty : "ALL LEVELS";
    return {
      slug: product.slug,
      title: translation?.title ?? product.slug,
      category,
      level,
      price: new Intl.NumberFormat(isRu ? "ru-RU" : "en-IE", { style: "currency", currency: product.currency }).format(product.priceCents / 100),
      priceValue: product.priceCents / 100,
      tone: (["warm", "deep", "soft"] as const)[index % 3],
      label: String(index + 1).padStart(2, "0"),
      coverImageUrl: product.coverImageUrl,
    };
  });

  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main className="frame-shell catalog-page">
        <div className="catalog-intro"><p className="eyebrow">{isRu ? "БИБЛИОТЕКА FRAME UP" : "THE FRAME UP LIBRARY"}</p><h1 className="display-title">{isRu ? "Каталог." : "The edit."}</h1><p>{isRu ? "Выбирай направление, исследуй новые движения и создавай собственный стиль." : "Choose your focus, explore new movement and develop an expression that feels like your own."}</p></div>
        <div className="catalog-toolbar"><span>{isRu ? "ВСЕ ПРОДУКТЫ" : "ALL EXPERIENCES"} <b>{String(products.length).padStart(2, "0")}</b></span><span>{isRu ? "ПОДБОРКА · ВСЕ УРОВНИ" : "CURATED · ALL LEVELS"}</span></div>
        {products.length ? <div className="product-grid product-grid--catalog">{products.map((product) => <ProductCard key={product.slug} product={product} locale={locale as Locale} />)}</div> : <div className="catalog-note"><p>{isRu ? "Скоро здесь появятся новые продукты." : "New products will appear here soon."}</p></div>}
        <div className="catalog-note"><span>FRAME UP / 001</span><p>{isRu ? "Новые уроки и программы будут появляться здесь." : "New lessons and programs will find their place here."}</p><Link href={`/${locale as Locale}`} className="text-link">← {isRu ? "НА ГЛАВНУЮ" : "BACK HOME"}</Link></div>
      </main>
      <SiteFooter locale={locale as Locale} />
      <MobileNav locale={locale as Locale} />
    </>
  );
}
