import {useEffect,useState} from 'react';import {Link,Navigate,useLocation,useNavigate,useSearchParams} from 'react-router-dom';
import {CATS,PRODUCTS,HERO,ABOUT_IMG,IMG,TESTIMONIALS,unsplashUrl,imgUrl,ordersApi} from './data.js';import {useStore} from './store.jsx';
import {Img,ProductCard,DetailModal} from './components.jsx';
const Grid=({list,onView,eagerCount=0})=><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{list.map((p,i)=><ProductCard key={p.id} p={p} onView={onView} eager={i<eagerCount}/>)}</div>;
const Title=({k,t})=><div className="text-center mb-10"><p className="text-gold uppercase tracking-[.3em] text-xs">{k}</p><h2 className="h2 mt-2">{t}</h2></div>;
export function Home(){const [sel,setSel]=useState(null);
return <>
<section className="relative bg-royal text-white"><img src={HERO} alt="" decoding="async" onError={e=>e.currentTarget.style.display='none'} className="absolute inset-0 w-full h-full object-cover opacity-40"/>
<div className="relative wrap py-24 md:py-36 text-center"><img src="/logo.png" alt="Barveen Palace" decoding="async" className="h-36 w-36 mx-auto object-contain"/>
<h1 className="font-serif text-4xl md:text-6xl font-bold text-gold mt-4">BARVEEN PALACE</h1><p className="max-w-2xl mx-auto mt-4 text-lg text-white/90">Step into Barveen Palace, where endless collections await. Come in and explore!</p>
<div className="flex flex-wrap gap-4 justify-center mt-8"><Link to="/products" className="btn-gold">Explore Collections</Link><Link to="/products" className="btn-outline">Shop Now</Link></div></div></section>
<section className="wrap pt-16"><Title k="Browse" t="Featured Categories"/><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">{CATS.map(c=>
<Link key={c.id} to={`/products?cat=${c.id}`} className="group relative aspect-[3/4] overflow-hidden"><Img src={unsplashUrl(IMG[c.id][0])} alt={c.short} eager className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
<div className="absolute inset-0 bg-gradient-to-t from-royal/90 to-transparent flex items-end justify-center pb-4"><span className="font-serif text-2xl text-gold">{c.short}</span></div></Link>)}</div></section>
<section className="wrap pt-20"><Title k="Hot right now" t="Trending Products"/><Grid list={PRODUCTS.filter(p=>p.popular).slice(0,4)} onView={setSel}/></section>
<section className="wrap pt-20"><div className="bg-royal text-center py-14 px-6 border border-gold"><p className="text-gold uppercase tracking-[.3em] text-xs">Seasonal Offer</p><h2 className="font-serif text-3xl md:text-5xl text-white mt-3">Festive Collection: Up to 30% Off</h2><p className="text-white/70 mt-2">Silks, sherwanis and celebration wear for the whole family.</p><Link to="/products" className="btn-gold mt-6">Shop the Collection</Link></div></section>
<section className="wrap pt-20"><Title k="Loved by many" t="Best Sellers"/><Grid list={PRODUCTS.filter(p=>p.popular).slice(4,8)} onView={setSel}/></section>
<section className="wrap pt-20"><div className="grid md:grid-cols-2 gap-6"><div className="bg-gold p-10"><h3 className="font-serif text-3xl font-bold text-royal">New Arrivals</h3><p className="mt-2 text-royal/80">Fresh styles added this season.</p><Link to="/products?view=new" className="inline-block mt-5 bg-royal text-gold px-6 py-3 text-sm">View New Arrivals</Link></div>
<div className="bg-charcoal p-10 text-white"><h3 className="font-serif text-3xl font-bold text-gold">Fabrics by the Metre</h3><p className="mt-2 text-white/70">Silk, cotton, linen and velvet for your tailor.</p><Link to="/products?cat=fabrics" className="btn-outline mt-5">Browse Fabrics</Link></div></div></section>
<section className="wrap pt-20"><Title k="Testimonials" t="What Our Customers Say"/><div className="grid md:grid-cols-3 gap-6">{TESTIMONIALS.map(t=><blockquote key={t.n} className="bg-white border border-gold/30 p-6"><p className="text-gold text-xl">★★★★★</p><p className="mt-3 text-charcoal/80">“{t.t}”</p><footer className="mt-4 font-serif text-lg font-bold">{t.n}</footer></blockquote>)}</div></section>
<DetailModal p={sel} onClose={()=>setSel(null)}/></>}
export function About(){return <>
<section className="bg-royal text-center py-20 px-4"><h1 className="font-serif text-5xl font-bold text-gold">About Barveen Palace</h1><p className="text-white/80 mt-3 max-w-2xl mx-auto">Fashion and fine fabrics for every generation.</p></section>
<section className="wrap py-16 grid md:grid-cols-2 gap-10 items-center"><Img src={ABOUT_IMG} alt="Fabric rolls" eager className="w-full h-96 object-cover"/>
<div><p className="text-gold uppercase tracking-[.3em] text-xs">Our Story</p><h2 className="h2 mt-2">A Palace of Style</h2><p className="mt-4 text-charcoal/80">Barveen Palace was created with a simple idea: every member of the family deserves to feel royal. From playful outfits for boys and girls to refined tailoring for men and women, and comfortable, dignified wear for our elders, our collections are chosen with care.</p><p className="mt-3 text-charcoal/80">Alongside ready-to-wear, we offer quality fabrics and materials for those who love to design their own look.</p></div></section>
<section className="bg-white py-16"><div className="wrap"><Title k="Our Mission" t="Fashion for Every Generation"/><div className="grid md:grid-cols-3 gap-6 text-center">{[['Fashionable','Current, elegant styles for every occasion.'],['Quality','Fabrics and finishing built to last.'],['For Everyone','Boys, girls, men, women and elders, all under one roof.']].map(([a,b])=><div key={a} className="border border-gold/40 p-8"><h3 className="font-serif text-2xl font-bold text-gold">{a}</h3><p className="mt-2 text-charcoal/70">{b}</p></div>)}</div></div></section>
<section className="wrap py-16 text-center"><Link to="/products" className="btn-gold">Explore Our Collections</Link></section></>}
export function Products(){const [params,setParams]=useSearchParams();const {query,setQuery,products}=useStore();const [sel,setSel]=useState(null);const [sort,setSort]=useState('default');
const cat=params.get('cat')||'all',view=params.get('view')||'all';
const set=(k,v)=>{const n=new URLSearchParams(params);v==='all'?n.delete(k):n.set(k,v);setParams(n)};
const q=query.trim().toLowerCase();
let list=products.filter(p=>(cat==='all'||p.cat===cat)&&(view==='all'||(view==='new'?p.isNew:p.popular))&&(!q||p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));
if(sort==='low')list=[...list].sort((a,b)=>a.price-b.price);if(sort==='high')list=[...list].sort((a,b)=>b.price-a.price);
const chip=(on)=>`px-4 py-2 text-sm border ${on?'bg-royal text-gold border-royal':'border-charcoal/30 hover:border-gold'}`;
return <><section className="bg-royal text-center py-14 px-4"><h1 className="font-serif text-5xl font-bold text-gold">Our Collections</h1></section>
<div className="wrap py-10"><div className="flex flex-wrap gap-2 mb-4"><button className={chip(cat==='all')} onClick={()=>set('cat','all')}>All</button>{CATS.map(c=><button key={c.id} className={chip(cat===c.id)} onClick={()=>set('cat',c.id)}>{c.short}</button>)}</div>
<div className="flex flex-wrap gap-2 items-center mb-8"><button className={chip(view==='all')} onClick={()=>set('view','all')}>All Items</button><button className={chip(view==='new')} onClick={()=>set('view','new')}>New Arrivals</button><button className={chip(view==='popular')} onClick={()=>set('view','popular')}>Popular Products</button>
<select aria-label="Sort by price" value={sort} onChange={e=>setSort(e.target.value)} className="ml-auto border border-charcoal/30 px-3 py-2 text-sm bg-white"><option value="default">Sort: Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></div>
<p className="text-sm text-charcoal/60 mb-4">{list.length} product{list.length!==1&&'s'} {q&&`for “${query}”`}</p>
{list.length?<Grid list={list} onView={setSel} eagerCount={4}/>:<div className="text-center py-20"><p className="font-serif text-2xl">No products found.</p><button className="btn-gold mt-4" onClick={()=>{setQuery('');setParams({})}}>Clear filters</button></div>}</div>
<DetailModal p={sel} onClose={()=>setSel(null)}/></>}
export function Contact(){const [f,setF]=useState({name:'',email:'',subject:'',message:''});const [err,setErr]=useState({});const [ok,setOk]=useState(false);
const submit=e=>{e.preventDefault();const n={};if(!f.name.trim())n.name='Please enter your name.';if(!/^\S+@\S+\.\S+$/.test(f.email))n.email='Please enter a valid email.';if(!f.subject.trim())n.subject='Please enter a subject.';if(f.message.trim().length<10)n.message='Message must be at least 10 characters.';
setErr(n);if(!Object.keys(n).length){setOk(true);setF({name:'',email:'',subject:'',message:''})}else setOk(false)};
const fld=(k,l,t='text')=><div><label className="block text-sm font-medium mb-1" htmlFor={k}>{l}</label>{k==='message'?<textarea id={k} rows="5" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>:<input id={k} type={t} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>}{err[k]&&<p className="text-red-700 text-sm mt-1">{err[k]}</p>}</div>;
return <><section className="bg-royal text-center py-14 px-4"><h1 className="font-serif text-5xl font-bold text-gold">Contact Us</h1></section>
<div className="wrap py-14 grid md:grid-cols-2 gap-12"><form onSubmit={submit} noValidate className="space-y-4">{fld('name','Name')}{fld('email','Email','email')}{fld('subject','Subject')}{fld('message','Message')}<button className="btn-gold" type="submit">Send Message</button>
{ok&&<p role="status" className="bg-gold/20 border border-gold p-3 text-sm">Thank you! Your message passed validation. This is a demo site, so nothing has actually been sent.</p>}</form>
<div className="bg-royal text-white p-8"><h2 className="font-serif text-3xl text-gold">Get in Touch</h2><ul className="mt-5 space-y-3 text-white/80"><li>✉ hello@barveenpalace.example</li><li>☎ +91 00000 00000</li><li>⌂ Barveen Palace, Your City, India</li></ul>
<h3 className="font-serif text-xl text-gold mt-8">Follow Us</h3><div className="flex gap-3 mt-3">{[['Instagram','https://instagram.com'],['Facebook','https://facebook.com'],['X','https://x.com']].map(([n,u])=><a key={n} href={u} target="_blank" rel="noreferrer" className="btn-outline !py-2">{n}</a>)}</div></div></div></>}
export function Login(){
  const {user,login,register,logout,count,subtotal,money}=useStore();
  const loc=useLocation();const nav=useNavigate();
  const pendingOrder=Boolean(loc.state?.pendingOrder);
  const redirectTo=loc.state?.from||(count>0?'/checkout':'/');
  const [mode,setMode]=useState('signin');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [err,setErr]=useState({});
  const [submitting,setSubmitting]=useState(false);
  const switchMode=next=>{setMode(next);setErr({})};
  const submit=async e=>{
    e.preventDefault();
    const n={};
    if(mode==='register'&&!form.name.trim())n.name='Please enter your full name.';
    if(!/^\S+@\S+\.\S+$/.test(form.email.trim()))n.email='Please enter a valid email address.';
    if(form.password.length<6)n.password='Password must be at least 6 characters.';
    setErr(n);
    if(Object.keys(n).length)return;
    setSubmitting(true);
    const res=mode==='register'
      ?await register({name:form.name,email:form.email,password:form.password})
      :await login({email:form.email,password:form.password});
    setSubmitting(false);
    if(!res.ok){
      setErr({auth:res.error});
      return;
    }
    nav(redirectTo,{replace:true});
  };
  return <>
    <section className="bg-royal text-center py-14 px-4">
      <h1 className="font-serif text-5xl font-bold text-gold">{user?'Your Account':mode==='signin'?'Client Sign In':'Create Account'}</h1>
      <p className="text-white/80 mt-2 text-sm">{pendingOrder?'Sign in to complete your Barveen Palace order.':'Access your Barveen Palace shopping experience.'}</p>
    </section>
    <div className="wrap py-14 max-w-lg">
      {user?(
        <div className="bg-white border border-gold/40 p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-[.25em] text-gold">Signed In</p>
          <h2 className="font-serif text-3xl font-bold text-royal">Welcome, {user.name}</h2>
          <p className="text-sm text-charcoal/70">{user.email}</p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            {count>0&&<Link to="/checkout" className="btn-gold">Complete Your Order ({count})</Link>}
            <Link to="/products" className="border border-royal px-6 py-3 text-sm font-semibold hover:bg-royal hover:text-gold transition">Browse Collections</Link>
            <button onClick={logout} className="text-sm underline text-charcoal/70 px-3 py-2">Sign Out</button>
          </div>
        </div>
      ):(
        <div className="bg-white border border-gold/40 p-8 shadow-sm">
          {pendingOrder&&(
            <div role="status" className="mb-6 bg-gold/15 border border-gold px-4 py-3 text-sm text-royal">
              <p className="font-semibold">Sign in required to place your order</p>
              {count>0&&<p className="text-charcoal/80 mt-0.5">{count} item{count!==1?'s':''} waiting in your cart · Total {money(subtotal)}</p>}
            </div>
          )}
          <div className="grid grid-cols-2 border-b border-gold/30 mb-6">
            <button type="button" onClick={()=>switchMode('signin')} className={`pb-3 text-sm font-semibold tracking-wide border-b-2 transition ${mode==='signin'?'border-gold text-royal':'border-transparent text-charcoal/50 hover:text-royal'}`}>Sign In</button>
            <button type="button" onClick={()=>switchMode('register')} className={`pb-3 text-sm font-semibold tracking-wide border-b-2 transition ${mode==='register'?'border-gold text-royal':'border-transparent text-charcoal/50 hover:text-royal'}`}>Create Account</button>
          </div>
          <form onSubmit={submit} noValidate className="space-y-4">
            {mode==='register'&&(
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="login-name">Full Name</label>
                <input id="login-name" type="text" autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Ananya Roy" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
                {err.name&&<p className="text-red-700 text-sm mt-1">{err.name}</p>}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="login-email">Email</label>
              <input id="login-email" type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
              {err.email&&<p className="text-red-700 text-sm mt-1">{err.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="login-password">Password</label>
              <input id="login-password" type="password" autoComplete={mode==='signin'?'current-password':'new-password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Minimum 6 characters" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
              {err.password&&<p className="text-red-700 text-sm mt-1">{err.password}</p>}
            </div>
            <button type="submit" className="btn-gold w-full text-center">
              {pendingOrder?(mode==='signin'?'Sign In & Continue to Order':'Create Account & Continue to Order'):(mode==='signin'?'Sign In':'Create Account')}
            </button>
            {err.auth&&<p role="alert" className="text-red-700 bg-red-50 border border-red-200 px-3 py-2 text-sm text-center">{err.auth}</p>}
            <p className="text-xs text-charcoal/60 text-center">Only registered members can sign in. New here? Switch to Create Account.</p>
          </form>
        </div>
      )}
    </div>
  </>;
}
export function Checkout(){
  const {user,items,subtotal,money,clearCart}=useStore();
  const [order,setOrder]=useState(null);
  const [form,setForm]=useState({
    name:user?.name||'',
    phone:'',
    address:'',
    city:'',
    pincode:'',
    payment:'cod'
  });
  const [err,setErr]=useState({});
  const [apiErr,setApiErr]=useState('');
  const [submitting,setSubmitting]=useState(false);
  if(!user&&!order)return <Navigate to="/login" state={{pendingOrder:true,from:'/checkout'}} replace/>;
  if(order){
    return <>
      <section className="bg-royal text-center py-14 px-4"><h1 className="font-serif text-5xl font-bold text-gold">Order Confirmed</h1></section>
      <div className="wrap py-14 max-w-2xl">
        <div className="bg-white border border-gold p-8 space-y-5">
          <div className="text-center border-b border-gold/30 pb-5">
            <p className="text-xs uppercase tracking-[.25em] text-gold">Thank You</p>
            <h2 className="font-serif text-3xl font-bold text-royal mt-1">Order {order.id}</h2>
            <p className="text-sm text-charcoal/70 mt-1">Confirmation prepared for {order.email}.</p>
          </div>
          <div className="space-y-3">
            {order.items.map(i=>(
              <div key={i.id} className="flex justify-between text-sm">
                <span>{i.name} × {i.qty}</span>
                <span className="font-medium">{money(i.price*i.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-lg border-t border-gold/30 pt-3">
              <span>Total</span>
              <span>{money(order.total)}</span>
            </div>
          </div>
          <div className="bg-ivory p-4 text-sm text-charcoal/80 space-y-1">
            <p className="font-semibold text-royal">Delivery Details</p>
            <p>{order.shipping.name} · {order.shipping.phone}</p>
            <p>{order.shipping.address}, {order.shipping.city} — {order.shipping.pincode}</p>
            <p>Payment: {order.shipping.payment==='cod'?'Cash on Delivery':'Card (Demo)'}</p>
          </div>
          <p className="text-xs text-charcoal/60 text-center">Demo store: no payment was charged and no physical order was dispatched.</p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Link to="/track" className="btn-gold">Track Your Order</Link>
            <Link to="/products" className="border border-royal px-6 py-3 text-sm font-semibold hover:bg-royal hover:text-gold transition">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </>;
  }
  if(!items.length){
    return <>
      <section className="bg-royal text-center py-14 px-4"><h1 className="font-serif text-5xl font-bold text-gold">Place Your Order</h1></section>
      <div className="wrap py-20 text-center space-y-4">
        <p className="font-serif text-2xl">Your cart is currently empty.</p>
        <Link to="/products" className="btn-gold">Explore Collections</Link>
      </div>
    </>;
  }
  const submit=async e=>{
    e.preventDefault();
    const n={};
    if(!form.name.trim())n.name='Please enter recipient name.';
    if(form.phone.replace(/\D/g,'').length<7)n.phone='Please enter a valid phone number.';
    if(form.address.trim().length<5)n.address='Please enter your street address.';
    if(!form.city.trim())n.city='Please enter your city.';
    if(form.pincode.trim().length<4)n.pincode='Please enter a valid postal code.';
    setErr(n);setApiErr('');
    if(Object.keys(n).length)return;
    setSubmitting(true);
    const id='BP-'+Math.random().toString(36).slice(2,8).toUpperCase();
    const payload={id,email:user.email,items:[...items],total:subtotal,shipping:{...form},status:'Pending',createdAt:new Date().toISOString()};
    try{
      const saved=await ordersApi.create(payload);
      setOrder(saved||payload);
      clearCart();
    }catch(ex){
      setApiErr(ex.message||'Unable to reach order server. Please try again.');
    }finally{
      setSubmitting(false);
    }
  };
  return <>
    <section className="bg-royal text-center py-14 px-4">
      <h1 className="font-serif text-5xl font-bold text-gold">Complete Your Order</h1>
      <p className="text-white/80 mt-2 text-sm">Signed in as {user.name} ({user.email})</p>
    </section>
    <div className="wrap py-12 grid lg:grid-cols-3 gap-10">
      <form onSubmit={submit} noValidate className="lg:col-span-2 bg-white border border-gold/30 p-8 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-royal">Delivery Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="co-name">Recipient Name</label>
            <input id="co-name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            {err.name&&<p className="text-red-700 text-sm mt-1">{err.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="co-phone">Phone Number</label>
            <input id="co-phone" type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91 98765 43210" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            {err.phone&&<p className="text-red-700 text-sm mt-1">{err.phone}</p>}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="co-address">Street Address</label>
          <input id="co-address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="House no, Street, Area" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
          {err.address&&<p className="text-red-700 text-sm mt-1">{err.address}</p>}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="co-city">City</label>
            <input id="co-city" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            {err.city&&<p className="text-red-700 text-sm mt-1">{err.city}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="co-pin">Postal Code</label>
            <input id="co-pin" value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            {err.pincode&&<p className="text-red-700 text-sm mt-1">{err.pincode}</p>}
          </div>
        </div>
        <div>
          <p className="block text-sm font-medium mb-2">Payment Method</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="payment" checked={form.payment==='cod'} onChange={()=>setForm({...form,payment:'cod'})}/> Cash on Delivery</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="payment" checked={form.payment==='card'} onChange={()=>setForm({...form,payment:'card'})}/> Card / UPI (Demo)</label>
          </div>
        </div>
        {apiErr&&<p role="alert" className="text-red-700 bg-red-50 border border-red-200 px-3 py-2 text-sm">{apiErr}</p>}
        <button type="submit" disabled={submitting} className="btn-gold w-full text-center disabled:opacity-60">{submitting?'Placing Order…':`Confirm Order (${money(subtotal)})`}</button>
      </form>
      <aside className="bg-white border border-gold/30 p-6 h-fit space-y-4">
        <h2 className="font-serif text-2xl font-bold text-royal border-b border-gold/30 pb-3">Order Summary</h2>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {items.map(i=>(
            <div key={i.id} className="flex gap-3 items-center text-sm">
              <Img src={imgUrl(i)} alt={i.name} className="w-12 h-14 object-cover rounded-sm"/>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{i.name}</p>
                <p className="text-charcoal/60">Qty {i.qty}</p>
              </div>
              <p className="font-semibold">{money(i.price*i.qty)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gold/30 pt-3 space-y-1 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between font-bold text-lg text-royal pt-1"><span>Total</span><span>{money(subtotal)}</span></div>
        </div>
      </aside>
    </div>
  </>;
}

const ORDER_STATUSES=['Pending','Processing','Shipped','Delivered','Cancelled'];
const STATUS_STYLE={
  Pending:'bg-amber-100 text-amber-900 border-amber-300',
  Processing:'bg-blue-100 text-blue-900 border-blue-300',
  Shipped:'bg-indigo-100 text-indigo-900 border-indigo-300',
  Delivered:'bg-emerald-100 text-emerald-900 border-emerald-300',
  Cancelled:'bg-red-100 text-red-900 border-red-300'
};
const ADMIN_EMAIL=(import.meta.env?.VITE_ADMIN_EMAIL||'parveentaufeeq9@gmail.com').trim().toLowerCase();
const ADMIN_PASSWORD=import.meta.env?.VITE_ADMIN_PASSWORD||'12345678';
export function Admin(){
  const {money,customProducts,addProduct,removeProduct}=useStore();
  const [tab,setTab]=useState('orders');
  const [prodForm,setProdForm]=useState({cat:'boys',name:'',desc:'',price:'',img1:'',img2:'',img3:''});
  const [prodErr,setProdErr]=useState('');
  const [prodOk,setProdOk]=useState('');
  const onFile=(key,file)=>{
    if(!file)return;
    const r=new FileReader();
    r.onload=()=>setProdForm(f=>({...f,[key]:String(r.result||'')}));
    r.readAsDataURL(file);
  };
  const submitProduct=async e=>{
    e.preventDefault();
    setProdOk('');
    if(!prodForm.name.trim()||!prodForm.desc.trim()||Number(prodForm.price)<=0||!prodForm.img1.trim()){
      setProdErr('Please fill name, description, valid price, and at least Image 1.');
      return;
    }
    setProdErr('');
    try{
      await addProduct({cat:prodForm.cat,name:prodForm.name,desc:prodForm.desc,price:prodForm.price,images:[prodForm.img1,prodForm.img2,prodForm.img3]});
      setProdForm({cat:prodForm.cat,name:'',desc:'',price:'',img1:'',img2:'',img3:''});
      setProdOk('Product saved to MongoDB! It is now live on the Products page.');
    }catch(ex){
      setProdErr(ex.message||'Unable to save product.');
    }
  };
  const [authed,setAuthed]=useState(()=>{try{return sessionStorage.getItem('bp_admin_ok')==='1'}catch{return false}});
  const [adminEmail,setAdminEmail]=useState('');
  const [pass,setPass]=useState('');
  const [passErr,setPassErr]=useState('');
  const [orders,setOrders]=useState([]);
  const [loading,setLoading]=useState(false);
  const [apiMode,setApiMode]=useState('api');
  const [apiErr,setApiErr]=useState('');
  const [filter,setFilter]=useState('All');
  const [search,setSearch]=useState('');

  const loadOrders=async()=>{
    setLoading(true);setApiErr('');
    try{
      const list=await ordersApi.list();
      setOrders(list);
      setApiMode('api');
    }catch(ex){
      setApiMode('offline');
      setApiErr(ex.message||'Unable to connect to backend API.');
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{if(authed)loadOrders()},[authed]);

  const signIn=e=>{
    e.preventDefault();
    if(adminEmail.trim().toLowerCase()===ADMIN_EMAIL&&pass===ADMIN_PASSWORD){
      try{sessionStorage.setItem('bp_admin_ok','1')}catch{}
      setAuthed(true);setPassErr('');
    }else setPassErr('Invalid admin email or password.');
  };

  const updateStatus=async(id,status)=>{
    const prev=orders;
    setOrders(list=>list.map(o=>o.id===id?{...o,status}:o));
    try{
      await ordersApi.updateStatus(id,status);
    }catch(ex){
      setOrders(prev);
      setApiErr(ex.message||'Failed to update order status.');
    }
  };

  const deleteOrder=async id=>{
    const prev=orders;
    setOrders(list=>list.filter(o=>o.id!==id));
    try{
      await ordersApi.remove(id);
    }catch(ex){
      setOrders(prev);
      setApiErr(ex.message||'Failed to delete order.');
    }
  };

  if(!authed){
    return <>
      <section className="bg-royal text-center py-14 px-4"><h1 className="font-serif text-5xl font-bold text-gold">Admin Order Tracker</h1><p className="text-white/80 mt-2 text-sm">Authorized store administrators only.</p></section>
      <div className="wrap py-14 max-w-md">
        <form onSubmit={signIn} className="bg-white border border-gold/40 p-8 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-royal">Admin Sign In</h2>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="admin-email">Admin Email</label>
            <input id="admin-email" type="email" value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} placeholder="Enter admin email" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="admin-pass">Password</label>
            <input id="admin-pass" type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Enter admin password" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            {passErr&&<p className="text-red-700 text-sm mt-1">{passErr}</p>}
          </div>
          <button type="submit" className="btn-gold w-full text-center">Open Dashboard</button>
        </form>
      </div>
    </>;
  }

  const q=search.trim().toLowerCase();
  const visible=orders.filter(o=>(filter==='All'||o.status===filter)&&(!q||o.id.toLowerCase().includes(q)||o.email?.toLowerCase().includes(q)||o.shipping?.name?.toLowerCase().includes(q)));
  const revenue=orders.filter(o=>o.status!=='Cancelled').reduce((s,o)=>s+(Number(o.total)||0),0);

  return <>
    <section className="bg-royal text-center py-12 px-4">
      <h1 className="font-serif text-4xl md:text-5xl font-bold text-gold">Admin Order Tracker</h1>
      <p className="text-white/80 mt-2 text-sm">Monitor, filter, and update customer orders in real time.</p>
    </section>
    <div className="wrap py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button onClick={()=>setTab('orders')} className={`px-4 py-2 text-sm font-semibold border ${tab==='orders'?'bg-royal text-gold border-royal':'border-charcoal/30 hover:border-gold'}`}>Orders ({orders.length})</button>
          <button onClick={()=>setTab('products')} className={`px-4 py-2 text-sm font-semibold border ${tab==='products'?'bg-royal text-gold border-royal':'border-charcoal/30 hover:border-gold'}`}>Add Products ({customProducts.length})</button>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 border rounded-sm ${apiMode==='api'?'bg-emerald-50 text-emerald-800 border-emerald-300':'bg-red-50 text-red-800 border-red-300'}`}>
          {apiMode==='api'?'MongoDB Backend Connected (/api/orders)':'Backend Unavailable'}
        </span>
        <div className="flex gap-2">
          <button onClick={loadOrders} className="border border-royal px-4 py-2 text-sm hover:bg-royal hover:text-gold transition">{loading?'Refreshing…':'Refresh'}</button>
          <button onClick={()=>{try{sessionStorage.removeItem('bp_admin_ok')}catch{}setAuthed(false)}} className="text-sm underline text-charcoal/70 px-3 py-2">Lock</button>
        </div>
      </div>

      {tab==='products'?(
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <form onSubmit={submitProduct} className="bg-white border border-gold/40 p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-royal">Add New Product</h2>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="p-cat">Category</label>
              <select id="p-cat" value={prodForm.cat} onChange={e=>setProdForm({...prodForm,cat:e.target.value})} className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold">
                {CATS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="p-name">Product Name</label>
              <input id="p-name" value={prodForm.name} onChange={e=>setProdForm({...prodForm,name:e.target.value})} placeholder="e.g. Royal Silk Kurta" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="p-desc">Description</label>
              <textarea id="p-desc" rows="3" value={prodForm.desc} onChange={e=>setProdForm({...prodForm,desc:e.target.value})} placeholder="Short product description…" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="p-price">Price (₹ INR)</label>
              <input id="p-price" type="number" min="1" value={prodForm.price} onChange={e=>setProdForm({...prodForm,price:e.target.value})} placeholder="e.g. 1999" className="w-full border border-charcoal/30 p-3 bg-white focus:outline-none focus:border-gold"/>
            </div>
            {[['img1','Image 1 (Required)'],['img2','Image 2 (Optional)'],['img3','Image 3 (Optional)']].map(([k,lbl])=>(
              <div key={k} className="space-y-1">
                <label className="block text-sm font-medium">{lbl}</label>
                <div className="flex gap-2 items-center">
                  <input value={prodForm[k]} onChange={e=>setProdForm({...prodForm,[k]:e.target.value})} placeholder="Paste image URL or upload below" className="flex-1 border border-charcoal/30 p-2.5 text-sm bg-white focus:outline-none focus:border-gold"/>
                  <input type="file" accept="image/*" onChange={e=>onFile(k,e.target.files?.[0])} className="text-xs w-44"/>
                </div>
              </div>
            ))}
            {prodErr&&<p className="text-red-700 text-sm">{prodErr}</p>}
            {prodOk&&<p role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-2 text-sm">{prodOk}</p>}
            <button type="submit" className="btn-gold w-full text-center">Add Product to Store</button>
          </form>
          <div className="bg-white border border-gold/40 p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-royal">Added Products ({customProducts.length})</h2>
            {customProducts.length===0?(
              <p className="text-sm text-charcoal/60">No custom products added yet.</p>
            ):(
              <div className="space-y-3">
                {customProducts.map(p=>(
                  <div key={p.id} className="flex gap-3 items-center border-b border-gold/20 pb-3">
                    <Img src={imgUrl(p)} alt={p.name} className="w-14 h-16 object-cover rounded-sm"/>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{p.name}</p>
                      <p className="text-xs text-charcoal/60">{p.category} · {money(p.price)} · {p.images?.length||1} image(s)</p>
                    </div>
                    <button onClick={()=>removeProduct(p.id)} className="text-xs text-red-700 underline">Delete</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ):(
      <>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Total Orders',orders.length],
          ['Pending',orders.filter(o=>o.status==='Pending').length],
          ['Delivered',orders.filter(o=>o.status==='Delivered').length],
          ['Revenue',money(revenue)]
        ].map(([label,val])=>(
          <div key={label} className="bg-white border border-gold/30 p-5">
            <p className="text-xs uppercase tracking-widest text-charcoal/60">{label}</p>
            <p className="font-serif text-3xl font-bold text-royal mt-1">{val}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {['All',...ORDER_STATUSES].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} className={`px-3 py-1.5 text-sm border ${filter===s?'bg-royal text-gold border-royal':'border-charcoal/30 hover:border-gold'}`}>{s}</button>
        ))}
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search order ID, name, email…" className="ml-auto border border-charcoal/30 px-3 py-2 text-sm bg-white w-full sm:w-64 focus:outline-none focus:border-gold"/>
      </div>

      {visible.length===0?(
        <div className="bg-white border border-gold/30 p-12 text-center text-charcoal/70">
          <p className="font-serif text-2xl text-royal">No orders found</p>
          <p className="text-sm mt-1">Orders placed through Checkout will appear here automatically.</p>
        </div>
      ):(
        <div className="space-y-4">
          {visible.map(o=>(
            <div key={o.id} className="bg-white border border-gold/30 p-6 grid gap-4 md:grid-cols-4 items-start">
              <div>
                <p className="font-serif text-xl font-bold text-royal">{o.id}</p>
                <p className="text-xs text-charcoal/60 mt-0.5">{o.createdAt?new Date(o.createdAt).toLocaleString():''}</p>
                <span className={`inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 border ${STATUS_STYLE[o.status]||STATUS_STYLE.Pending}`}>{o.status||'Pending'}</span>
              </div>
              <div className="text-sm">
                <p className="font-semibold text-royal">{o.shipping?.name}</p>
                <p className="text-charcoal/70">{o.email}</p>
                <p className="text-charcoal/70">{o.shipping?.phone}</p>
                <p className="text-charcoal/60 text-xs mt-1">{o.shipping?.address}, {o.shipping?.city} {o.shipping?.pincode}</p>
              </div>
              <div className="text-sm space-y-1">
                {o.items?.map(i=>(
                  <p key={i.id}>{i.name} × {i.qty}</p>
                ))}
                <p className="font-bold text-royal pt-1">Total: {money(o.total)}</p>
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <label className="text-xs text-charcoal/60">Update Status</label>
                <select value={o.status||'Pending'} onChange={e=>updateStatus(o.id,e.target.value)} className="border border-charcoal/30 px-3 py-1.5 text-sm bg-white">
                  {ORDER_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={()=>deleteOrder(o.id)} className="text-xs text-red-700 underline mt-1">Delete Order</button>
              </div>
            </div>
          ))}
        </div>
      )}
      </>
      )}
    </div>
  </>;
}

const TRACK_STEPS=['Pending','Processing','Shipped','Delivered'];
export function TrackOrders(){
  const {user,money,refreshNotifications}=useStore();
  const [orders,setOrders]=useState([]);
  const [loading,setLoading]=useState(true);
  const [lookupId,setLookupId]=useState('');

  const load=async()=>{
    setLoading(true);
    try{
      const list=await ordersApi.list();
      setOrders(Array.isArray(list)?list:[]);
    }catch{
      setOrders([]);
    }finally{
      setLoading(false);
      refreshNotifications();
    }
  };

  useEffect(()=>{load()},[user]);

  const q=lookupId.trim().toLowerCase();
  const myOrders=orders.filter(o=>{
    if(q)return o.id?.toLowerCase().includes(q);
    if(user?.email)return o.email?.toLowerCase()===user.email.toLowerCase();
    return false;
  });
  const processingList=myOrders.filter(o=>o.status==='Processing');

  return <>
    <section className="bg-royal text-center py-14 px-4">
      <h1 className="font-serif text-5xl font-bold text-gold">Track Your Order</h1>
      <p className="text-white/80 mt-2 text-sm">Follow your Barveen Palace order from confirmation to delivery.</p>
    </section>
    <div className="wrap py-12 max-w-4xl space-y-8">
      {processingList.length>0&&(
        <div role="status" className="bg-blue-50 border border-blue-300 text-blue-950 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-sm">Order Update: Processing</p>
            <p className="text-sm text-blue-900">Your order {processingList.map(o=>o.id).join(', ')} {processingList.length===1?'is':'are'} currently being prepared by our team.</p>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-blue-200 px-3 py-1">Processing</span>
        </div>
      )}

      <div className="bg-white border border-gold/30 p-6 flex flex-wrap gap-3 items-center">
        <input value={lookupId} onChange={e=>setLookupId(e.target.value)} placeholder="Search by Order ID (e.g. BP-XXXXXX)…" className="flex-1 min-w-[220px] border border-charcoal/30 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-gold"/>
        <button onClick={load} className="border border-royal px-4 py-2.5 text-sm hover:bg-royal hover:text-gold transition">{loading?'Refreshing…':'Refresh Status'}</button>
      </div>

      {!user&&!q?(
        <div className="bg-white border border-gold/30 p-10 text-center space-y-3">
          <p className="font-serif text-2xl text-royal">Sign in to view your orders</p>
          <p className="text-sm text-charcoal/70">Or enter your Order ID above to track a specific order.</p>
          <Link to="/login" className="btn-gold">Sign In</Link>
        </div>
      ):myOrders.length===0?(
        <div className="bg-white border border-gold/30 p-10 text-center space-y-3">
          <p className="font-serif text-2xl text-royal">No matching orders found</p>
          <p className="text-sm text-charcoal/70">Once you place an order, its live status will appear here.</p>
          <Link to="/products" className="btn-gold">Explore Collections</Link>
        </div>
      ):(
        <div className="space-y-6">
          {myOrders.map(o=>{
            const stepIdx=TRACK_STEPS.indexOf(o.status||'Pending');
            return (
              <div key={o.id} className="bg-white border border-gold/40 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-4">
                  <div>
                    <p className="font-serif text-2xl font-bold text-royal">{o.id}</p>
                    <p className="text-xs text-charcoal/60">{o.createdAt?new Date(o.createdAt).toLocaleString():''}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block text-xs font-semibold px-3 py-1 border ${STATUS_STYLE[o.status]||STATUS_STYLE.Pending}`}>{o.status||'Pending'}</span>
                    <p className="font-semibold text-royal mt-1">{money(o.total)}</p>
                  </div>
                </div>
                {o.status==='Cancelled'?(
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2">This order was cancelled.</p>
                ):(
                  <div className="grid grid-cols-4 gap-2">
                    {TRACK_STEPS.map((st,idx)=>{
                      const done=stepIdx>=idx;
                      return (
                        <div key={st} className="text-center">
                          <div className={`h-2 rounded-full mb-2 ${done?'bg-gold':'bg-charcoal/15'}`}/>
                          <p className={`text-xs font-medium ${done?'text-royal':'text-charcoal/45'}`}>{st}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="text-sm text-charcoal/80 flex flex-wrap justify-between gap-2 pt-1">
                  <div>{o.items?.map(i=><span key={i.id} className="mr-4">{i.name} × {i.qty}</span>)}</div>
                  <p className="text-xs text-charcoal/60">{o.shipping?.address}, {o.shipping?.city}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  </>;
}
