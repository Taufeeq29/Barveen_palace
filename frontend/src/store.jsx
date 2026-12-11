import {createContext,useCallback,useContext,useEffect,useState} from 'react';
import {authApi,CATS,ordersApi,PRODUCTS,productsApi} from './data.js';
const Ctx=createContext();export const useStore=()=>useContext(Ctx);
export const RATE=83; // sample rate: 1 USD = 83 INR
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
export function StoreProvider({children}){
const [currency,setCurrency]=useState(()=>read('bp_cur','INR'));
const [cart,setCart]=useState(()=>read('bp_cart',[]));
const [customProducts,setCustomProducts]=useState([]);
const products=[...customProducts,...PRODUCTS];
const [user,setUser]=useState(()=>read('bp_user',null));
const [processingOrders,setProcessingOrders]=useState([]);
const [cartOpen,setCartOpen]=useState(false);const [query,setQuery]=useState('');
useEffect(()=>{try{localStorage.setItem('bp_cart',JSON.stringify(cart))}catch{}},[cart]);
useEffect(()=>{try{localStorage.setItem('bp_cur',JSON.stringify(currency))}catch{}},[currency]);
useEffect(()=>{try{if(user)localStorage.setItem('bp_user',JSON.stringify(user));else localStorage.removeItem('bp_user')}catch{}},[user]);

useEffect(()=>{
  let active=true;
  productsApi.list().then(list=>{if(active)setCustomProducts(list)}).catch(()=>{});
  return ()=>{active=false};
},[]);

const refreshNotifications=useCallback(async()=>{
  if(!user?.email){setProcessingOrders([]);return}
  try{
    const list=await ordersApi.list();
    const email=user.email.toLowerCase();
    setProcessingOrders(list.filter(o=>o.email?.toLowerCase()===email&&o.status==='Processing'));
  }catch{}
},[user]);

useEffect(()=>{
  refreshNotifications();
  if(!user?.email)return;
  const id=setInterval(refreshNotifications,10000);
  return ()=>clearInterval(id);
},[user,refreshNotifications]);

const add=p=>{setCart(c=>c.some(i=>i.id===p.id)?c.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...c,{id:p.id,qty:1}]);setCartOpen(true)};
const setQty=(id,d)=>setCart(c=>c.map(i=>i.id===id?{...i,qty:i.qty+d}:i).filter(i=>i.qty>0));
const remove=id=>setCart(c=>c.filter(i=>i.id!==id));
const clearCart=()=>setCart([]);

const register=async({name,email,password})=>{
  try{
    const u=await authApi.register({name,email,password});
    setUser(u);
    return {ok:true};
  }catch(err){
    return {ok:false,error:err.message};
  }
};

const login=async({email,password})=>{
  try{
    const u=await authApi.login({email,password});
    setUser(u);
    return {ok:true};
  }catch(err){
    return {ok:false,error:err.message};
  }
};

const addProduct=async({cat,name,desc,price,images})=>{
  const catObj=CATS.find(c=>c.id===cat)||CATS[0];
  const cleanImgs=(images||[]).map(s=>s.trim()).filter(Boolean).slice(0,3);
  const created=await productsApi.create({
    cat:catObj.id,
    category:catObj.name,
    name:name.trim(),
    desc:desc.trim(),
    price:Number(price),
    images:cleanImgs
  });
  setCustomProducts(prev=>[created,...prev]);
  return created;
};

const removeProduct=async id=>{
  await productsApi.remove(id);
  setCustomProducts(prev=>prev.filter(p=>p.id!==id));
};

const logout=()=>{setUser(null);setProcessingOrders([])};
const items=cart.map(i=>({...products.find(p=>p.id===i.id),qty:i.qty})).filter(i=>i.id);
const count=items.reduce((s,i)=>s+i.qty,0);const subtotal=items.reduce((s,i)=>s+i.qty*i.price,0);
const money=n=>currency==='INR'?'₹'+n.toLocaleString('en-IN'):'$'+(n/RATE).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
return <Ctx.Provider value={{currency,setCurrency,items,count,subtotal,add,setQty,remove,clearCart,products,customProducts,addProduct,removeProduct,user,login,register,logout,processingOrders,refreshNotifications,cartOpen,setCartOpen,query,setQuery,money}}>{children}</Ctx.Provider>}
