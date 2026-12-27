"use client";
import type { CartProduct } from "@/components/cart-provider";
import { useCart } from "@/components/cart-provider";
export function AddToCartButton({product,locale}:{product:CartProduct;locale:"en"|"ru"}){
 const {add,has}=useCart();const alreadyAdded=has(product.slug);
 return <button type="button" className={`button-primary add-cart-button${alreadyAdded?" is-in-cart":""}`} disabled={alreadyAdded} aria-live="polite" onClick={()=>add(product)}>{alreadyAdded?(locale==="ru"?"УЖЕ В КОРЗИНЕ":"ALREADY IN BAG"):(locale==="ru"?"ДОБАВИТЬ В КОРЗИНУ":"ADD TO BAG")} <span>{alreadyAdded?"✓":"＋"}</span></button>;
}
