import {createContext,useContext,useEffect,useState} from 'react';
import {PRODUCTS} from './data.js';
const Ctx=createContext();export const useStore=()=>useContext(Ctx);
export const RATE=83; // sample rate: 1 USD = 83 INR
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
export function StoreProvider({children}){
const [currency,setCurrency]=useState(()=>read('bp_cur','INR'));
const [cart,setCart]=useState(()=>read('bp_cart',[]).filter(i=>PRODUCTS.some(p=>p.id===i.id)));
const [user,setUser]=useState(()=>read('bp_user',null));
const [cartOpen,setCartOpen]=useState(false);const [query,setQuery]=useState('');
useEffect(()=>{try{localStorage.setItem('bp_cart',JSON.stringify(cart))}catch{}},[cart]);
useEffect(()=>{try{localStorage.setItem('bp_cur',JSON.stringify(currency))}catch{}},[currency]);
useEffect(()=>{try{if(user)localStorage.setItem('bp_user',JSON.stringify(user));else localStorage.removeItem('bp_user')}catch{}},[user]);
const add=p=>{setCart(c=>c.some(i=>i.id===p.id)?c.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...c,{id:p.id,qty:1}]);setCartOpen(true)};
const setQty=(id,d)=>setCart(c=>c.map(i=>i.id===id?{...i,qty:i.qty+d}:i).filter(i=>i.qty>0));
const remove=id=>setCart(c=>c.filter(i=>i.id!==id));
const clearCart=()=>setCart([]);
const login=({name,email})=>{const cleanEmail=email.trim().toLowerCase();const fallbackName=cleanEmail.split('@')[0]||'Guest';setUser({name:(name||'').trim()||fallbackName,email:cleanEmail})};
const logout=()=>setUser(null);
const items=cart.map(i=>({...PRODUCTS.find(p=>p.id===i.id),qty:i.qty}));
const count=items.reduce((s,i)=>s+i.qty,0);const subtotal=items.reduce((s,i)=>s+i.qty*i.price,0);
const money=n=>currency==='INR'?'₹'+n.toLocaleString('en-IN'):'$'+(n/RATE).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
return <Ctx.Provider value={{currency,setCurrency,items,count,subtotal,add,setQty,remove,clearCart,user,login,logout,cartOpen,setCartOpen,query,setQuery,money}}>{children}</Ctx.Provider>}
