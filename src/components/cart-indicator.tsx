"use client";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
export function CartIndicator({locale}:{locale:"en"|"ru"}){
 const {count}=useCart();
 return <Link href={`/${locale}/cart`} className="cart-soon" aria-label={locale==="ru"?`Корзина, товаров: ${count}`:`Shopping bag, ${count} items`}>{locale==="ru"?"КОРЗИНА":"BAG"} <b>{count}</b></Link>;
}
