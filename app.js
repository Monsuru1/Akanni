// Public storefront connection. Only the Supabase publishable key belongs in browser code.
const SUPABASE_URL = "https://jbjepiqxikikazbpgoje.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_gk6QlwHBpFMMdex2Mo1Yag_dXrQFbNC";
const state = { products: [], cart: [], country: "NG" };
const $ = (id) => document.getElementById(id);
const money = (minor, currency, digits) => new Intl.NumberFormat(undefined,{style:"currency",currency,minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Number(minor)/Math.pow(10,Number(digits)));
async function loadProducts(){
  state.country=$("market").value;
  $("status").textContent="Loading products…";
  $("product-grid").innerHTML="";
  try{
    const url=new URL(SUPABASE_URL+"/rest/v1/storefront_market_catalog");
    url.searchParams.set("select","product_id,sku,name,description,category,image_url,country_name,country_code,currency_code,currency_symbol,minor_unit_digits,price_minor,price_major");
    url.searchParams.set("country_code","eq."+state.country);
    url.searchParams.set("order","name.asc");
    const response=await fetch(url,{headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:"Bearer "+SUPABASE_PUBLISHABLE_KEY}});
    if(!response.ok) throw new Error("Store connection returned "+response.status);
    state.products=await response.json();
    renderProducts();
  }catch(error){
    $("status").textContent="We couldn't load the catalogue right now.";
    $("product-grid").innerHTML='<div class="empty">The store database connection needs attention. Please try again later.</div>';
    console.error(error);
  }
}
function renderProducts(){
  const term=$("search").value.trim().toLowerCase();
  const rows=state.products.filter(p=>(p.name+" "+(p.category||"")+" "+(p.description||"")).toLowerCase().includes(term));
  $("status").textContent=rows.length?rows.length+" product"+(rows.length===1?"":"s")+" available in "+(rows[0]?.country_name||state.country):"";
  if(!rows.length){
    $("product-grid").innerHTML='<div class="empty"><strong>Our shelves are being prepared.</strong><br>There are no active products with prices for this market yet. Products will appear here after they are approved and market prices are set.</div>';
    return;
  }
  $("product-grid").innerHTML=rows.map((p,i)=>'<article class="product"><div class="placeholder">'+(p.image_url?'<img src="'+escapeAttr(p.image_url)+'" alt="'+escapeAttr(p.name)+'" loading="lazy">':'🛍️')+'</div><div class="product-body"><div class="category">'+escapeHtml(p.category||"Everyday essentials")+'</div><h3>'+escapeHtml(p.name)+'</h3><div class="price">'+money(p.price_minor,p.currency_code,p.minor_unit_digits)+'</div><button data-add="'+i+'">Add to cart</button></div></article>').join("");
  $("product-grid").querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>{const p=rows[Number(btn.dataset.add)];const existing=state.cart.find(x=>x.product_id===p.product_id);if(existing)existing.quantity++;else state.cart.push({...p,quantity:1});renderCart();}));
}
function renderCart(){
  $("cart-count").textContent=state.cart.reduce((n,p)=>n+p.quantity,0);
  $("cart-items").innerHTML=state.cart.length?state.cart.map(p=>'<div class="cart-line"><div>'+escapeHtml(p.name)+'<small>Qty: '+p.quantity+'</small></div><strong>'+money(p.price_minor*p.quantity,p.currency_code,p.minor_unit_digits)+'</strong></div>').join(""):'<p>Your cart is empty.</p>';
  if(state.cart.length){const p=state.cart[0];const total=state.cart.reduce((n,x)=>n+Number(x.price_minor)*x.quantity,0);$("cart-total").textContent="Subtotal: "+money(total,p.currency_code,p.minor_unit_digits);}else $("cart-total").textContent="";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s){return escapeHtml(s);}
$("market").addEventListener("change",()=>{state.cart=[];renderCart();loadProducts();});
$("search").addEventListener("input",renderProducts);
$("cart-toggle").addEventListener("click",()=>{$("cart-panel").hidden=!$("cart-panel").hidden;});
$("cart-close").addEventListener("click",()=>{$("cart-panel").hidden=true;});
loadProducts();