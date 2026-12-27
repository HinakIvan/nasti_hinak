"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
export type CartProduct={slug:string;title:string;price:number;category:string;level:string};
type CartLine=CartProduct&{quantity:1};
type CartContextValue={items:CartLine[];count:number;subtotal:number;has:(slug:string)=>boolean;add:(product:CartProduct)=>void;remove:(slug:string)=>void;clear:()=>void};
const CartContext=createContext<CartContextValue|null>(null);
const STORAGE_KEY="frameup-cart-v1";
export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<CartLine[]>([]);const [ready,setReady]=useState(false);
 useEffect(()=>{
  const timer=window.setTimeout(()=>{
   try{
    const raw=window.localStorage.getItem(STORAGE_KEY);
    if(raw){
     const parsed=JSON.parse(raw) as Array<CartProduct&{quantity?:number}>;
     if(Array.isArray(parsed)){
      const unique=new Map<string,CartLine>();
      for(const item of parsed){if(item&&typeof item.slug==="string"&&!unique.has(item.slug)){unique.set(item.slug,{slug:item.slug,title:item.title,price:item.price,category:item.category,level:item.level,quantity:1})}}
      setItems([...unique.values()]);
     }
    }
   }catch{window.localStorage.removeItem(STORAGE_KEY)}
   setReady(true);
  },0);
  return ()=>window.clearTimeout(timer);
 },[]);
 useEffect(()=>{if(ready)window.localStorage.setItem(STORAGE_KEY,JSON.stringify(items))},[items,ready]);
 const has=useCallback((slug:string)=>items.some(item=>item.slug===slug),[items]);
 const add=useCallback((product:CartProduct)=>setItems(current=>current.some(item=>item.slug===product.slug)?current:[...current,{...product,quantity:1}]),[]);
 const remove=useCallback((slug:string)=>setItems(current=>current.filter(item=>item.slug!==slug)),[]);
 const clear=useCallback(()=>setItems([]),[]);
 const value=useMemo(()=>({items,count:items.length,subtotal:items.reduce((sum,item)=>sum+item.price,0),has,add,remove,clear}),[items,has,add,remove,clear]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error("useCart must be used inside CartProvider");return value}
