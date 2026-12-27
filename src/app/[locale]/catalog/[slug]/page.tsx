import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const categoryLabels: Record<string, { en: string; ru: string }> = {
  CHOREOGRAPHY_BREAKDOWN: { en: "CHOREOGRAPHY", ru: "ХОРЕОГРАФИЯ" },
  SOLO_PRODUCTION: { en: "SOLO PRODUCTION", ru: "СОЛЬНАЯ ПОСТАНОВКА" },
  ONLINE_PROGRAM: { en: "ONLINE PROGRAM", ru: "ОНЛАЙН-ПРОГРАММА" },
  INDIVIDUAL_ONLINE: { en: "INDIVIDUAL ONLINE", ru: "ИНДИВИДУАЛЬНОЕ ОБУЧЕНИЕ" },
};
const levelLabels: Record<string, { en: string; ru: string }> = {
  BEGINNER: { en: "BEGINNER", ru: "НАЧАЛЬНЫЙ УРОВЕНЬ" },
  INTERMEDIATE: { en: "INTERMEDIATE", ru: "СРЕДНИЙ УРОВЕНЬ" },
  ADVANCED: { en: "ADVANCED", ru: "ПРОДВИНУТЫЙ УРОВЕНЬ" },
  ALL_LEVELS: { en: "ALL LEVELS", ru: "ДЛЯ ВСЕХ УРОВНЕЙ" },
};

export default async function ProductDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  const isRu = locale === "ru";
  const product = await prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { translations: true },
  });
  if (!product) notFound();

  const translation = product.translations.find((item) => item.locale === (isRu ? "RU" : "EN"))
    ?? product.translations.find((item) => item.locale === "EN")
    ?? product.translations[0];
  if (!translation) notFound();

  const category = categoryLabels[product.type]?.[isRu ? "ru" : "en"] ?? product.type;
  const level = product.difficulty ? levelLabels[product.difficulty]?.[isRu ? "ru" : "en"] ?? product.difficulty : "";
  const price = new Intl.NumberFormat(isRu ? "ru-RU" : "en-IE", { style: "currency", currency: product.currency }).format(product.priceCents / 100);
  const trailerVideo = await prisma.bunnyVideo.findFirst({ where: { productSlug: slug, kind: "TRAILER", status: "READY" }, orderBy: { updatedAt: "desc" } });
  const trailerEmbedUrl = trailerVideo && process.env.BUNNY_STREAM_LIBRARY_ID ? `https://player.mediadelivery.net/embed/${process.env.BUNNY_STREAM_LIBRARY_ID}/${trailerVideo.videoId}` : null;

  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main className="frame-shell product-detail">
        <Link href={`/${locale}/catalog`} className="text-link">← {isRu ? "НАЗАД В КАТАЛОГ" : "BACK TO COLLECTION"}</Link>
        <div className="product-detail__grid">
          <div className="product-detail__media-column">
            <div className="product-detail__visual" style={!trailerEmbedUrl && product.coverImageUrl ? { backgroundImage: `linear-gradient(180deg,rgba(18,12,9,.08),rgba(18,12,9,.18)),url("${product.coverImageUrl}")` } : undefined}>
              {trailerEmbedUrl ? <iframe className="product-detail__trailer" src={trailerEmbedUrl} title={translation.title} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;" allowFullScreen /> : !product.coverImageUrl ? <><span className="product-detail__visual-label">FRAME UP / {category}</span><span className="product-detail__visual-figure" aria-hidden="true" /><span className="product-detail__visual-caption">{isRu ? "ВИДЕО-ПРЕВЬЮ БУДЕТ ДОБАВЛЕНО" : "VIDEO PREVIEW TO BE ADDED"}</span></> : null}
            </div>
            {trailerEmbedUrl && product.coverImageUrl && <p className="product-detail__cover-note">{isRu ? "ОБЛОЖКА ТОВАРА" : "PRODUCT COVER"}</p>}
          </div>
          <div className="product-detail__info">
            <p className="eyebrow">{category}</p>
            <h1 className="display-title">{translation.title}.</h1>
            {level && <p className="product-detail__level">{level}</p>}
            {translation.description && <p className="product-detail__description">{translation.description}</p>}
            <div className="product-detail__price-row"><span>{isRu ? "СТОИМОСТЬ" : "PRICE"}</span><strong>{price}</strong></div>
            <p className="product-detail__notice">{isRu ? "Покупка и личный кабинет будут подключены на следующем этапе." : "Checkout and your personal account will be connected in a later stage."}</p>
            <AddToCartButton product={{ slug: product.slug, title: translation.title, price: product.priceCents / 100, category, level }} locale={locale as Locale} />
            <Link href={`/${locale}/catalog`} className="text-link product-detail__more">{isRu ? "СМОТРЕТЬ ДРУГИЕ ПРОДУКТЫ" : "EXPLORE MORE"} ↗</Link>
          </div>
        </div>
        {translation.shortDescription && <section className="product-detail__included"><p className="eyebrow">{isRu ? "ОПЫТ FRAME UP" : "THE FRAME UP EXPERIENCE"}</p><h2 className="display-title">{translation.shortDescription}</h2></section>}
      </main>
      <SiteFooter locale={locale as Locale} />
      <MobileNav locale={locale as Locale} />
    </>
  );
}
