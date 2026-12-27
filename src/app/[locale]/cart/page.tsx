import { notFound } from "next/navigation";
import { CartPageClient } from "@/components/cart-page-client";
import { MobileNav } from "@/components/mobile-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/i18n/dictionaries";
export default async function CartPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(locale!=="en"&&locale!=="ru")notFound();const ru=locale==="ru";
 return <><SiteHeader locale={locale as Locale}/><main className="frame-shell cart-page"><p className="eyebrow">{ru?"ТВОИ ПОКУПКИ":"YOUR SELECTION"}</p><h1 className="display-title">{ru?"Корзина.":"Your bag."}</h1><CartPageClient locale={locale as Locale}/></main><SiteFooter locale={locale as Locale}/><MobileNav locale={locale as Locale}/></>;
}
