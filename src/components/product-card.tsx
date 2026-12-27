import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { AddToCartButton } from "@/components/add-to-cart-button";

type ProductCardData = { slug:string;title:string;category:string;level:string;price:string;priceValue?:number;tone:"warm"|"deep"|"soft";label:string;coverImageUrl?:string|null };
const categoryRu:Record<string,string>={"TECHNIQUE":"ТЕХНИКА","CHOREOGRAPHY":"ХОРЕОГРАФИЯ","CHOREOGRAPHY BREAKDOWN":"РАЗБОР ХОРЕОГРАФИИ","SOLO PRODUCTION":"СОЛЬНАЯ ПОСТАНОВКА","ONLINE PROGRAM":"ОНЛАЙН-ПРОГРАММА"};
const levelRu:Record<string,string>={"ALL LEVELS":"ДЛЯ ВСЕХ УРОВНЕЙ","INTERMEDIATE":"СРЕДНИЙ УРОВЕНЬ","ADVANCED":"ПРОДВИНУТЫЙ УРОВЕНЬ"};
export function ProductCard({product,locale}:{product:ProductCardData;locale:Locale}){
 const toneClass={warm:"product-art--warm",deep:"product-art--deep",soft:"product-art--soft"}[product.tone];
 const category=locale==="ru"?(categoryRu[product.category]??product.category):product.category;
 const level=locale==="ru"?(levelRu[product.level]??product.level):product.level;
 const priceValue=product.priceValue ?? Number(product.price.replace(/[^0-9,.-]/g, "").replace(",", "."));
 return <article className="product-card">
  <Link href={`/${locale}/catalog/${product.slug}`} aria-label={product.title} className={`product-art ${toneClass}`} style={product.coverImageUrl ? { backgroundImage: `linear-gradient(180deg,rgba(18,12,9,.12),rgba(18,12,9,.38)),url("${product.coverImageUrl}")` } : undefined}>
   {!product.coverImageUrl && <><span className="product-art__index">{product.label} / FRAME UP</span><span className="product-art__figure" aria-hidden="true"/></>}<span className="product-art__play" aria-hidden="true">↗</span><span className="product-art__preview">{locale==="ru"?"СМОТРЕТЬ":"DISCOVER"}</span>
  </Link>
  <div className="product-card__meta"><div><p className="eyebrow">{category}</p><h3>{product.title}</h3><p className="product-card__level">{level}</p></div><span className="product-card__price">{product.price}</span></div>
  <AddToCartButton product={{slug:product.slug,title:product.title,price:priceValue,category,level}} locale={locale}/>
 </article>;
}
