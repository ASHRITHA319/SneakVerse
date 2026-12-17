const products = [
  {id:1,name:"Air Pulse Runner",category:"Running",price:5499,tag:"Bestseller",color:"Crimson / White",description:"A lightweight everyday runner with a bold profile, cushioned feel and a clean athletic finish.",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"},
  {id:2,name:"Court Classic Low",category:"Lifestyle",price:4299,tag:"Everyday",color:"White / Sand",description:"A timeless low-top silhouette made for easy styling, everyday plans and all-day comfort.",image:"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85"},
  {id:3,name:"Street Form 02",category:"Streetwear",price:6199,tag:"New drop",color:"Black / Grey",description:"A confident streetwear-inspired sneaker with layered details and a versatile neutral palette.",image:"https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85"},
  {id:4,name:"Cloudstep Knit",category:"Running",price:4999,tag:"Lightweight",color:"Grey / White",description:"A streamlined knit-look sneaker designed for a light, flexible feel on busy days.",image:"https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=85"},
  {id:5,name:"Retro Motion",category:"Lifestyle",price:4599,tag:"Popular",color:"Blue / White",description:"Retro-inspired lines meet a modern everyday shape. An easy pair to wear on repeat.",image:"https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=85"},
  {id:6,name:"Urban Edge High",category:"Streetwear",price:6799,tag:"Statement",color:"White / Black",description:"A high-top profile with a bold presence, made to bring a little edge to your rotation.",image:"https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85"},
  {id:7,name:"Daily Flex",category:"Lifestyle",price:3899,tag:"Essential",color:"Cream / Gum",description:"A versatile everyday sneaker with a minimal look that works with almost anything.",image:"https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=85"},
  {id:8,name:"Track Sprint",category:"Running",price:5899,tag:"Performance",color:"Black / Lime",description:"Sporty styling and a supportive feel for active days, walks and weekend plans.",image:"https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85"}
];

const $ = (selector) => document.querySelector(selector);
const productGrid = $("#productGrid");
let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("sneakverse-cart") || "[]");
let toastTimer;

const money = (value) => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);

function renderProducts(){
  const term = $("#searchInput").value.trim().toLowerCase();
  const visible = products.filter(p => (activeCategory === "All" || p.category === activeCategory) &&
    `${p.name} ${p.category} ${p.color}`.toLowerCase().includes(term));
  productGrid.innerHTML = visible.map(p => `
    <article class="product-card" data-id="${p.id}" tabindex="0" aria-label="View ${p.name} details">
      <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.tag}</span>
        <button class="quick-add" data-add="${p.id}" aria-label="Add ${p.name} to bag">+</button></div>
      <div class="product-info"><div><h3>${p.name}</h3><p>${p.category} · ${p.color}</p></div><span class="product-price">${money(p.price)}</span></div>
    </article>`).join("");
  $("#emptyState").hidden = visible.length > 0;
}

function saveCart(){ localStorage.setItem("sneakverse-cart", JSON.stringify(cart)); renderCart(); }
function addToCart(id){
  const found = cart.find(item => item.id === id);
  if(found) found.quantity += 1; else cart.push({id,quantity:1});
  saveCart(); showToast("Added to your bag ✳");
}
function changeQuantity(id, amount){
  const item = cart.find(x => x.id === id);
  if(!item) return;
  item.quantity += amount;
  if(item.quantity <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
}
function removeItem(id){ cart = cart.filter(x => x.id !== id); saveCart(); }
function renderCart(){
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal = cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);
  $("#cartCount").textContent = count; $("#drawerCount").textContent = `(${count})`;
  $("#cartSubtotal").textContent = money(subtotal);
  $("#cartItems").innerHTML = cart.map(item => {
    const p = products.find(product=>product.id===item.id);
    return `<div class="cart-row"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><p>${money(p.price)}</p><div class="quantity"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div><button class="remove-item" data-remove="${p.id}">Remove</button></div><strong>${money(p.price*item.quantity)}</strong></div>`;
  }).join("");
  $("#cartEmpty").hidden = count > 0; $("#cartSummary").hidden = count === 0;
}
function openCart(){ $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("show"); $("#cartDrawer").setAttribute("aria-hidden","false"); }
function closePanels(){ $("#cartDrawer").classList.remove("open"); $("#productModal").classList.remove("open"); $("#overlay").classList.remove("show"); $("#cartDrawer").setAttribute("aria-hidden","true"); $("#productModal").setAttribute("aria-hidden","true"); }
function showToast(message){
  const toast=$("#toast"); toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);
}
function openProduct(id){
  const p=products.find(x=>x.id===id); if(!p) return;
  $("#modalContent").innerHTML=`<div class="modal-product"><img src="${p.image}" alt="${p.name}"><div><p class="eyebrow">${p.category} / ${p.tag}</p><h2>${p.name}</h2><p>${p.description}</p><p><strong>Colour:</strong> ${p.color}</p><div class="modal-price">${money(p.price)}</div><button class="primary-button" data-modal-add="${p.id}">Add to bag <span>↗</span></button></div></div>`;
  $("#productModal").classList.add("open"); $("#overlay").classList.add("show"); $("#productModal").setAttribute("aria-hidden","false");
}

$("#filters").addEventListener("click",e=>{
  const button=e.target.closest("[data-category]"); if(!button)return;
  activeCategory=button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b===button)); renderProducts();
});
$("#searchInput").addEventListener("input",renderProducts);
productGrid.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");
  if(add){e.stopPropagation();addToCart(Number(add.dataset.add));return;}
  const card=e.target.closest("[data-id]"); if(card)openProduct(Number(card.dataset.id));
});
productGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".product-card")){e.preventDefault();openProduct(Number(e.target.dataset.id));}});
$("#cartItems").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]"), remove=e.target.closest("[data-remove]");
  if(qty)changeQuantity(Number(qty.dataset.qty),Number(qty.dataset.change));
  if(remove)removeItem(Number(remove.dataset.remove));
});
$("#modalContent").addEventListener("click",e=>{
  const button=e.target.closest("[data-modal-add]"); if(button){addToCart(Number(button.dataset.modalAdd));closePanels();openCart();}
});
$("#cartToggle").addEventListener("click",openCart);
$("#closeCart").addEventListener("click",closePanels);
$("#closeModal").addEventListener("click",closePanels);
$("#overlay").addEventListener("click",closePanels);
$("#continueShopping").addEventListener("click",()=>{closePanels();$("#shop").scrollIntoView({behavior:"smooth"});});
$("#checkoutButton").addEventListener("click",()=>showToast("Checkout is a demo feature — no payment is taken."));
$("#menuToggle").addEventListener("click",()=>{
  const open=$("#mainNav").classList.toggle("open"); $("#menuToggle").setAttribute("aria-expanded",String(open));
});
$("#mainNav").addEventListener("click",e=>{if(e.target.tagName==="A"){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");}});
$("#newsletterForm").addEventListener("submit",e=>{
  e.preventDefault(); const email=$("#emailInput").value.trim();
  if(email){$("#newsletterMessage").textContent="Thanks for subscribing! (Demo form)";e.target.reset();}
});
$("#year").textContent=new Date().getFullYear();
renderProducts(); renderCart();
