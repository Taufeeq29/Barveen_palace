import {useState} from 'react';import {Link,Navigate,useLocation,useNavigate,useSearchParams} from 'react-router-dom';
import {CATS,PRODUCTS,HERO,ABOUT_IMG,IMG,TESTIMONIALS,unsplashUrl,imgUrl} from './data.js';import {useStore} from './store.jsx';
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
export function Products(){const [params,setParams]=useSearchParams();const {query,setQuery}=useStore();const [sel,setSel]=useState(null);const [sort,setSort]=useState('default');
const cat=params.get('cat')||'all',view=params.get('view')||'all';
const set=(k,v)=>{const n=new URLSearchParams(params);v==='all'?n.delete(k):n.set(k,v);setParams(n)};
const q=query.trim().toLowerCase();
let list=PRODUCTS.filter(p=>(cat==='all'||p.cat===cat)&&(view==='all'||(view==='new'?p.isNew:p.popular))&&(!q||p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));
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
  const {user,login,logout,count,subtotal,money}=useStore();
  const loc=useLocation();const nav=useNavigate();
  const pendingOrder=Boolean(loc.state?.pendingOrder);
  const redirectTo=loc.state?.from||(count>0?'/checkout':'/');
  const [mode,setMode]=useState('signin');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [err,setErr]=useState({});
  const switchMode=next=>{setMode(next);setErr({})};
  const submit=e=>{
    e.preventDefault();
    const n={};
    if(mode==='register'&&!form.name.trim())n.name='Please enter your full name.';
    if(!/^\S+@\S+\.\S+$/.test(form.email.trim()))n.email='Please enter a valid email address.';
    if(form.password.length<6)n.password='Password must be at least 6 characters.';
    setErr(n);
    if(Object.keys(n).length)return;
    login({name:mode==='register'?form.name:'',email:form.email});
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
            <p className="text-xs text-charcoal/60 text-center">Demo login: any valid email and 6+ character password works.</p>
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
          <div className="text-center pt-2"><Link to="/products" className="btn-gold">Continue Shopping</Link></div>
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
  const submit=e=>{
    e.preventDefault();
    const n={};
    if(!form.name.trim())n.name='Please enter recipient name.';
    if(form.phone.replace(/\D/g,'').length<7)n.phone='Please enter a valid phone number.';
    if(form.address.trim().length<5)n.address='Please enter your street address.';
    if(!form.city.trim())n.city='Please enter your city.';
    if(form.pincode.trim().length<4)n.pincode='Please enter a valid postal code.';
    setErr(n);
    if(Object.keys(n).length)return;
    const id='BP-'+Math.random().toString(36).slice(2,8).toUpperCase();
    setOrder({id,email:user.email,items:[...items],total:subtotal,shipping:{...form}});
    clearCart();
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
        <button type="submit" className="btn-gold w-full text-center">Confirm Order ({money(subtotal)})</button>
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
