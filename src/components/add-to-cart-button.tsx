"use client";
import type { CartProduct } from "@/components/cart-provider";
import { useCart } from "@/components/cart-provider";
export function AddToCartButton({product,locale}:{product:CartProduct;locale:"en"|"ru"}){
 const {add}=useCart();
 return <button type="button" className="button-primary add-cart-button" onClick={()=>add(product)}>{locale==="ru"?"ДОБАВИТЬ В КОРЗИНУ":"ADD TO BAG"} <span>＋</span></button>;
}
