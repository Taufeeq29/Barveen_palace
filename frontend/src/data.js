export const API_BASE=(import.meta.env?.VITE_API_BASE_URL||import.meta.env?.VITE_API_URL||'').replace(/\/$/,'');

async function apiFetch(path,opts={}){
  const r=await fetch(`${API_BASE}${path}`,{
    ...opts,
    headers:{'Content-Type':'application/json',...(opts.headers||{})}
  });
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(data.error||`Request failed (${r.status})`);
  return data;
}

export const ordersApi={
  list:async()=>((await apiFetch('/api/orders')).orders||[]),
  create:async order=>(await apiFetch('/api/orders',{method:'POST',body:JSON.stringify(order)})).order,
  updateStatus:async(id,status)=>(await apiFetch(`/api/orders/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({status})})).order,
  remove:async id=>apiFetch(`/api/orders/${encodeURIComponent(id)}`,{method:'DELETE'})
};

export const productsApi={
  list:async()=>((await apiFetch('/api/products')).products||[]),
  create:async product=>(await apiFetch('/api/products',{method:'POST',body:JSON.stringify(product)})).product,
  remove:async id=>apiFetch(`/api/products/${encodeURIComponent(id)}`,{method:'DELETE'})
};

export const authApi={
  register:async payload=>(await apiFetch('/api/auth/register',{method:'POST',body:JSON.stringify(payload)})).user,
  login:async payload=>(await apiFetch('/api/auth/login',{method:'POST',body:JSON.stringify(payload)})).user
};
export const CATS=[
{id:'boys',name:'Boys Clothing',short:'Boys'},{id:'girls',name:'Girls Clothing',short:'Girls'},
{id:'men',name:"Men's Clothing",short:'Men'},{id:'women',name:"Women's Clothing",short:'Women'},
{id:'elderly',name:'Elderly Clothing',short:'Elderly'},{id:'fabrics',name:'Fabrics and Materials',short:'Fabrics'}];
export const unsplashUrl=(id,w=600)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const HERO=unsplashUrl('photo-1445205170230-053b83016050',1200);
export const ABOUT_IMG=unsplashUrl('photo-1558769132-cb1aea458c5e');
export const IMG={ // replace with your own product photography any time
boys:['photo-1519238263530-99bdd11df2ea','photo-1503919545889-aef636e10ad4'],
girls:['photo-1518831959646-742c3a14ebf7','photo-1471286174890-9c112ffca5b4'],
men:['photo-1489987707025-afc232f7ea0f','photo-1507679799987-c73779587ccf'],
women:['photo-1490481651871-ab68de25d43d','photo-1539109136881-3be0616acf4b'],
elderly:['photo-1434389677669-e08b4cac3105','photo-1523381210434-271e8be1f52b'],
fabrics:['photo-1558769132-cb1aea458c5e','photo-1520006403909-838d6b92c22e']};
// [name, description, priceINR, isNew, isPopular]
const raw={
boys:[['Classic Cotton Polo Set','Soft breathable polo with matching shorts.',1299,1,1],['Denim Jacket','Rugged washed denim, fully lined.',1899,0,1],['Festive Kurta Pyjama','Embroidered kurta set for celebrations.',1599,1,0],['Everyday Graphic Tee','Pure cotton tee in playful prints.',599,0,0]],
girls:[['Floral Party Frock','Twirl-ready frock with satin ribbon.',1499,1,1],['Cotton Lehenga Choli','Light festive lehenga, easy to wear.',2299,0,1],['Pastel Dungaree Set','Comfy dungarees with a striped top.',1199,1,0],['Layered Tutu Dress','Soft tulle layers for special days.',1699,0,0]],
men:[['Tailored Linen Shirt','Breathable linen in a smart slim fit.',1999,1,1],['Charcoal Formal Blazer','Structured blazer for boardroom to dinner.',5999,0,1],['Silk Blend Sherwani','Regal sherwani with gold-thread detail.',8999,0,0],['Slim Fit Chinos','Stretch cotton chinos, all-day comfort.',1799,1,0]],
women:[['Banarasi Silk Saree','Handwoven-look saree with zari border.',6499,0,1],['Embroidered Anarkali','Flowing anarkali with fine thread work.',3999,1,1],['Chikankari Kurti','Hand-inspired chikankari on soft cotton.',1899,1,0],['Palazzo Co-ord Set','Relaxed modern two-piece set.',2499,0,0]],
elderly:[['Easy-Wear Cotton Kurta','Soft, loose fit with easy buttons.',1399,0,1],['Comfort Fit Trousers','Elastic waist, gentle on skin.',1199,1,0],['Cosy Wool Cardigan','Warm front-open cardigan.',2199,0,1],['Soft Cotton Nightwear Set','Breathable set for restful nights.',1299,1,0]],
fabrics:[['Pure Silk Fabric (per m)','Lustrous mulberry silk, rich colours.',1499,0,1],['Premium Cotton Roll (per m)','Soft, durable cotton for everyday wear.',349,0,0],['Linen Blend Fabric (per m)','Airy linen blend for summer tailoring.',699,1,1],['Velvet Fabric (per m)','Deep, plush velvet for festive outfits.',999,1,0]]};
export const PRODUCTS=CATS.flatMap(c=>raw[c.id].map((r,i)=>({id:`${c.id}-${i+1}`,cat:c.id,category:c.name,name:r[0],desc:r[1],price:r[2],isNew:!!r[3],popular:!!r[4],img:IMG[c.id][i%2]})));
export const imgUrl=p=>{const s=p?.images?.[0]||p?.img||'';return /^(https?:|data:|\/)/.test(s)?s:unsplashUrl(s)};
export const TESTIMONIALS=[{n:'Ananya R.',t:'The saree quality is stunning and delivery packaging felt truly royal.'},{n:'Mohammed S.',t:'Found everything for my sons and my father in one place. Wonderful range.'},{n:'Priya K.',t:'The silk fabric by the metre is exactly what my tailor wanted.'}];
let preloaded=false;
export function preloadImages(){
  if(preloaded||typeof Image==='undefined')return;
  preloaded=true;
  const urls=new Set([HERO,ABOUT_IMG,...PRODUCTS.map(imgUrl)]);
  urls.forEach(src=>{const i=new Image();i.decoding='async';i.src=src});
}
