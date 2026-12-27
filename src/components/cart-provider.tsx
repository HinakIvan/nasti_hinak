"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartProduct = { slug:string; title:string; price:number; category:string; level:string };
type CartLine = CartProduct & { quantity:number };
type CartContextValue = { items:CartLine[]; count:number; subtotal:number; add:(product:CartProduct)=>void; setQuantity:(slug:string,quantity:number)=>void; remove:(slug:string)=>void; clear:()=>void };
const CartContext=createContext<CartContextValue|null>(null);
const STORAGE_KEY="frameup-cart-v1";

export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<CartLine[]>([]);
 const [ready,setReady]=useState(false);
 useEffect(()=>{try{const raw=window.localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw) as CartLine[];if(Array.isArray(parsed))setItems(parsed)}}catch{window.localStorage.removeItem(STORAGE_KEY)}setReady(true)},[]);
 useEffect(()=>{if(ready)window.localStorage.setItem(STORAGE_KEY,JSON.stringify(items))},[items,ready]);
 const add=useCallback((product:CartProduct)=>setItems(current=>{const found=current.find(item=>item.slug===product.slug);return found?current.map(item=>item.slug===product.slug?{...item,quantity:item.quantity+1}:item):[...current,{...product,quantity:1}]}),[]);
 const setQuantity=useCallback((slug:string,quantity:number)=>setItems(current=>quantity<1?current.filter(item=>item.slug!==slug):current.map(item=>item.slug===slug?{...item,quantity:Math.min(99,quantity)}:item)),[]);
 const remove=useCallback((slug:string)=>setItems(current=>current.filter(item=>item.slug!==slug)),[]);
 const clear=useCallback(()=>setItems([]),[]);
 const value=useMemo(()=>({items,count:items.reduce((sum,item)=>sum+item.quantity,0),subtotal:items.reduce((sum,item)=>sum+item.price*item.quantity,0),add,setQuantity,remove,clear}),[items,add,setQuantity,remove,clear]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error("useCart must be used inside CartProvider");return value}
