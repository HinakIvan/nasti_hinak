import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { AddToCartButton } from "@/components/add-to-cart-button";

type ProductCardData = {
  slug: string;
  title: string;
  category: string;
  level: string;
  price: string;
  tone: "warm" | "deep" | "soft";
  label: string;
};

export function ProductCard({ product, locale }: { product: ProductCardData; locale: Locale }) {
  const toneClass = {
    warm: "product-art--warm",
    deep: "product-art--deep",
    soft: "product-art--soft",
  }[product.tone];

  return (
    <article className="product-card">
      <Link href={`/${locale}/catalog/${product.slug}`} aria-label={product.title} className={`product-art ${toneClass}`}>
        <span className="product-art__index">{product.label} / FRAME UP</span>
        <span className="product-art__figure" aria-hidden="true" />
        <span className="product-art__play" aria-hidden="true">↗</span>
        <span className="product-art__preview">{locale === "ru" ? "СМОТРЕТЬ" : "DISCOVER"}</span>
      </Link>
      <div className="product-card__meta">
        <div>
          <p className="eyebrow">{product.category}</p>
          <h3>{product.title}</h3>
          <p className="product-card__level">{product.level}</p>
        </div>
        <span className="product-card__price">{product.price}</span>
      </div>
    </article>
  );
}
