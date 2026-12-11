import {useEffect,useState} from 'react';import {Link,NavLink,useLocation,useNavigate} from 'react-router-dom';
import {useStore} from './store.jsx';import {imgUrl} from './data.js';
export function Img({src,alt,className='',eager=false}){
  const [bad,setBad]=useState(false);
  useEffect(()=>{setBad(false)},[src]);
  if(bad||!src)return <div role="img" aria-label={alt} className={`${className} bg-gradient-to-br from-royal to-charcoal flex items-center justify-center text-gold font-serif text-3xl`}>B</div>;
  return <img src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setBad(true)} className={`${className} bg-royal/10`}/>;
}
export function Navbar(){
  const {count,setCartOpen,currency,setCurrency,query,setQuery,user,logout,processingOrders}=useStore();
  const [open,setOpen]=useState(false);const nav=useNavigate();const loc=useLocation();
  useEffect(()=>{setOpen(false)},[loc.pathname,loc.search]);
  const links=[['/','Home'],['/about','About'],['/products','Products'],['/track','Track Order'],['/contact','Contact']];
  const cls=({isActive})=>`py-2 text-sm tracking-wide transition-colors hover:text-gold ${isActive?'text-gold':'text-white'}`;
  const onSame=(t)=>{setOpen(false);if(loc.pathname===t)window.scrollTo({top:0,behavior:'smooth'})};
  return <header className="sticky top-0 z-40 bg-royal border-b border-gold/40"><div className="wrap flex items-center gap-3 h-20">
<Link to="/" onClick={()=>onSame('/')}><img src="/logo.png" alt="Barveen Palace" decoding="async" className="h-16 w-16 object-contain"/></Link>
<nav className="hidden md:flex gap-6 ml-4">{links.map(([t,l])=><NavLink key={t} to={t} end={t==='/'} onClick={()=>onSame(t)} className={cls}>{l}{t==='/track'&&processingOrders.length>0&&<span className="ml-1.5 inline-block w-2 h-2 rounded-full bg-gold align-middle" title="Order processing"/>}</NavLink>)}</nav>
<form className="flex-1 max-w-xs ml-auto" onSubmit={e=>{e.preventDefault();nav('/products')}}>
<input aria-label="Search products" value={query} onChange={e=>{setQuery(e.target.value);if(loc.pathname!=='/products')nav('/products')}} placeholder="Search products…" className="w-full bg-charcoal text-white placeholder-white/50 text-sm px-3 py-2 rounded-sm border border-gold/30 focus:outline-none focus:border-gold"/></form>
<select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)} className="bg-charcoal text-gold text-sm px-2 py-2 rounded-sm border border-gold/30"><option value="INR">₹ INR</option><option value="USD">$ USD</option></select>
<div className="hidden sm:flex items-center gap-2 text-xs">
  {user?(
    <>
      <span className="text-white/80 max-w-[110px] truncate" title={user.email}>Hi, {user.name.split(' ')[0]}</span>
      <button onClick={logout} className="border border-gold/40 text-gold px-2.5 py-1.5 rounded-sm hover:bg-gold hover:text-royal transition">Sign Out</button>
    </>
  ):(
    <NavLink to="/login" className={({isActive})=>`border border-gold/40 px-2.5 py-1.5 rounded-sm transition ${isActive?'bg-gold text-royal':'text-gold hover:bg-gold hover:text-royal'}`}>Sign In</NavLink>
  )}
</div>
<button aria-label="Open cart" onClick={()=>setCartOpen(true)} className="relative text-gold px-2 text-xl">🛍<span className="absolute -top-1 -right-1 bg-gold text-royal text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center">{count}</span></button>
<button aria-label="Menu" className="md:hidden text-gold text-2xl" onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button></div>
{open&&<nav className="md:hidden bg-royal border-t border-gold/30 px-6 pb-4 flex flex-col">
  {links.map(([t,l])=><NavLink key={t} to={t} end={t==='/'} onClick={()=>onSame(t)} className={cls}>{l}</NavLink>)}
  <div className="pt-2 mt-2 border-t border-gold/20 flex items-center justify-between text-sm">
    {user?(
      <>
        <span className="text-white/80">Signed in as <strong className="text-gold">{user.name}</strong></span>
        <button onClick={()=>{logout();setOpen(false)}} className="text-gold underline">Sign Out</button>
      </>
    ):(
      <NavLink to="/login" onClick={()=>setOpen(false)} className={cls}>Sign In</NavLink>
    )}
  </div>
</nav>}</header>;
}
export function CartDrawer(){
  const {cartOpen,setCartOpen,items,setQty,remove,subtotal,money,count,user}=useStore();
  const nav=useNavigate();
  useEffect(()=>{
    if(!cartOpen)return;
    const onKey=e=>{if(e.key==='Escape')setCartOpen(false)};
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[cartOpen,setCartOpen]);
  if(!cartOpen)return null;
  const placeOrder=()=>{
    setCartOpen(false);
    if(!user){
      nav('/login',{state:{pendingOrder:true,from:'/checkout'}});
      return;
    }
    nav('/checkout');
  };
  return <div className="fixed inset-0 z-50 flex justify-end"><div className="absolute inset-0 bg-black/60" onClick={()=>setCartOpen(false)}/>
<aside className="relative w-full max-w-md bg-ivory h-full flex flex-col shadow-2xl"><div className="flex justify-between items-center p-5 bg-royal text-gold"><h2 className="font-serif text-2xl">Your Cart ({count})</h2><button aria-label="Close cart" onClick={()=>setCartOpen(false)}>✕</button></div>
<div className="flex-1 overflow-y-auto p-5 space-y-4">{items.length===0&&<p className="text-center text-charcoal/60 mt-10">Your cart is empty.</p>}
{items.map(i=><div key={i.id} className="flex gap-3 border-b border-gold/30 pb-4"><Img src={imgUrl(i)} alt={i.name} className="w-20 h-24 object-cover rounded-sm"/>
<div className="flex-1"><p className="font-medium text-sm">{i.name}</p><p className="text-gold font-semibold text-sm">{money(i.price)}</p>
<div className="flex items-center gap-2 mt-2"><button aria-label="Decrease" className="w-7 h-7 border border-charcoal/30" onClick={()=>setQty(i.id,-1)}>−</button><span className="w-6 text-center">{i.qty}</span><button aria-label="Increase" className="w-7 h-7 border border-charcoal/30" onClick={()=>setQty(i.id,1)}>+</button>
<button className="ml-auto text-xs underline text-charcoal/70" onClick={()=>remove(i.id)}>Remove</button></div></div></div>)}</div>
<div className="p-5 border-t border-gold/40 space-y-3"><div className="flex justify-between text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="flex justify-between font-bold text-lg"><span>Total</span><span>{money(subtotal)}</span></div>
{items.length>0&&(
  <>
    <button onClick={placeOrder} className="btn-gold w-full text-center">Place Order</button>
    {!user&&<p className="text-xs text-charcoal/70 text-center">You will be asked to sign in before completing your order.</p>}
  </>
)}
<p className="text-xs text-charcoal/60 text-center">Demo store: online payment processing is simulated.</p></div></aside></div>;
}
export function ProductCard({p,onView,eager=false}){const {add,money}=useStore();
return <article className="bg-white border border-gold/20 hover:border-gold transition group flex flex-col"><div className="relative overflow-hidden aspect-[4/5]"><Img src={imgUrl(p)} alt={p.name} eager={eager} className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
{p.isNew&&<span className="absolute top-2 left-2 bg-gold text-royal text-xs font-semibold px-2 py-1">NEW</span>}</div>
<div className="p-4 flex flex-col flex-1"><p className="text-xs uppercase tracking-widest text-gold">{p.category}</p><h3 className="font-serif text-xl font-bold mt-1">{p.name}</h3><p className="text-sm text-charcoal/70 mt-1 flex-1">{p.desc}</p><p className="font-semibold mt-3">{money(p.price)}</p>
<div className="flex gap-2 mt-3"><button className="btn-gold flex-1 !px-3" onClick={()=>add(p)}>Add to Cart</button><button className="border border-royal px-3 text-sm hover:bg-royal hover:text-gold transition" onClick={()=>onView(p)}>View Details</button></div></div></article>}
export function DetailModal({p,onClose}){
  const {add,money}=useStore();
  const [imgIdx,setImgIdx]=useState(0);
  useEffect(()=>{setImgIdx(0)},[p]);
  useEffect(()=>{
    if(!p)return;
    const onKey=e=>{if(e.key==='Escape')onClose()};
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[p,onClose]);
  if(!p)return null;
  const gallery=p.images?.length?p.images:[imgUrl(p)];
  const activeSrc=gallery[imgIdx]||gallery[0];
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/70" onClick={onClose}/>
<div role="dialog" aria-modal="true" className="relative bg-ivory max-w-3xl w-full max-h-[90vh] overflow-y-auto grid md:grid-cols-2">
<div className="flex flex-col"><Img src={activeSrc} alt={p.name} eager className="w-full h-72 md:h-full object-cover"/>
{gallery.length>1&&<div className="flex gap-2 p-2 bg-royal/5">{gallery.map((g,i)=><button key={i} type="button" onClick={()=>setImgIdx(i)} className={`w-14 h-14 overflow-hidden border-2 ${i===imgIdx?'border-gold':'border-transparent opacity-70'}`}><Img src={g} alt={`${p.name} ${i+1}`} className="w-full h-full object-cover"/></button>)}</div>}
</div>
<div className="p-6"><button aria-label="Close" className="absolute top-3 right-3 text-2xl bg-ivory/80 px-2" onClick={onClose}>✕</button><p className="text-xs uppercase tracking-widest text-gold">{p.category}</p><h2 className="font-serif text-3xl font-bold mt-1">{p.name}</h2><p className="text-xl font-semibold mt-3">{money(p.price)}</p>
<p className="mt-4 text-charcoal/80">{p.desc} Crafted with care by Barveen Palace for lasting comfort and elegant style.</p><p className="mt-3 text-sm text-charcoal/60">{p.isNew?'New arrival · ':''}{p.popular?'Popular choice':'Everyday favourite'}</p>
<button className="btn-gold mt-6 w-full" onClick={()=>{add(p);onClose()}}>Add to Cart</button></div></div></div>;
}
export function Footer(){return <footer className="bg-royal text-white/80 mt-20 border-t border-gold/40"><div className="wrap py-12 grid gap-8 md:grid-cols-3">
<div><img src="/logo.png" alt="Barveen Palace" loading="lazy" decoding="async" className="h-28 w-28 object-contain"/><p className="text-sm mt-3">Step into Barveen Palace, where endless collections await. Come in and explore!</p></div>
<div><h4 className="font-serif text-gold text-xl mb-3">Quick Links</h4><ul className="space-y-2 text-sm">{[['/','Home'],['/about','About'],['/products','Products'],['/track','Track Order'],['/contact','Contact'],['/admin','Admin']].map(([t,l])=><li key={t}><Link className="hover:text-gold" to={t} onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>{l}</Link></li>)}</ul></div>
<div><h4 className="font-serif text-gold text-xl mb-3">Contact</h4><p className="text-sm">hello@barveenpalace.example<br/>+91 00000 00000</p></div></div>
<p className="text-center text-xs py-4 border-t border-gold/20">© {new Date().getFullYear()} BARVEEN PALACE. All rights reserved.</p></footer>}

export function OrderNotificationBar(){
  const {processingOrders}=useStore();
  const {pathname}=useLocation();
  if(!processingOrders.length||pathname==='/track'||pathname==='/admin')return null;
  const ids=processingOrders.map(o=>o.id).join(', ');
  return (
    <div role="status" className="bg-gold text-royal text-sm border-b border-royal/20">
      <div className="wrap py-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Order update: <strong>{ids}</strong> {processingOrders.length===1?'is':'are'} now <strong>Processing</strong>.</p>
        <Link to="/track" className="font-semibold underline hover:opacity-80">Track Order →</Link>
      </div>
    </div>
  );
}
