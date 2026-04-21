const cartToggle = document.getElementById('cartToggle');
const cartEl = document.getElementById('cart');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEl = document.getElementById('cartCount');
const clearCartBtn = document.getElementById('clearCart');
const checkoutBtn = document.getElementById('checkoutBtn');

let cart = JSON.parse(localStorage.getItem('dbk_cart') || '[]');

function formatPrice(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

function save(){ localStorage.setItem('dbk_cart', JSON.stringify(cart)); }

function renderCart(){
  cartItemsEl.innerHTML = '';
  let total = 0;
  cart.forEach((it, idx)=>{
    const li = document.createElement('li');
    li.innerHTML = `<span>${it.name} x${it.qty}</span><span>${formatPrice(it.price*it.qty)} FCFA <button data-idx="${idx}" class="remove">✕</button></span>`;
    cartItemsEl.appendChild(li);
    total += it.price*it.qty;
  });
  cartTotalEl.textContent = formatPrice(total);
  cartCountEl.textContent = cart.reduce((s,i)=>s+i.qty,0);
  save();
}

function addToCart(id,name,price){
  const found = cart.find(i=>i.id===id);
  if(found) found.qty += 1; else cart.push({id,name,price:parseInt(price,10),qty:1});
  renderCart();
  cartEl.style.display = 'block';
}

document.addEventListener('click', e=>{
  if(e.target.matches('.btn-add')){
    const btn = e.target;
    addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price);
  }
  if(e.target.matches('.remove')){
    const idx = parseInt(e.target.dataset.idx,10);
    cart.splice(idx,1);
    renderCart();
  }
  if(e.target.matches('.btn-download-card')){
    downloadLoyaltyCard();
  }
});

function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function downloadLoyaltyCard(){
  const card = document.querySelector('.loyalty-card');
  if(!card) return alert('Carte non trouvée');
  const name = card.querySelector('.loyalty-name')?.textContent || 'Délice BKO';
  const addr = card.querySelector('.loyalty-addr')?.textContent || '';
  const phone = card.querySelector('.loyalty-phone')?.textContent || '';

  const width = 900, height = 420; // output size
  const canvas = document.createElement('canvas');
  const scale = 2; // retina
  canvas.width = width * scale; canvas.height = height * scale;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // background rounded gradient
  const grad = ctx.createLinearGradient(0,0,width,height);
  grad.addColorStop(0, '#e53935');
  grad.addColorStop(1, '#ffca28');
  roundRect(ctx, 0, 0, width, height, 20);
  ctx.fillStyle = grad;
  ctx.fill();

  // white pill logo
  roundRect(ctx, width - 260, 30, 200, 48, 999);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.font = '700 28px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Délice BKO', width - 160, 66);

  // card text
  ctx.fillStyle = '#1b1b1b';
  ctx.textAlign = 'left';
  ctx.font = '700 40px Poppins, sans-serif';
  ctx.fillText(name, 40, 160);
  ctx.font = '500 26px Poppins, sans-serif';
  ctx.fillText(addr, 40, 210);
  ctx.fillText(phone, 40, 250);

  // small footer note
  ctx.font = '400 16px Poppins, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillText('Carte de fidélité — Délice BKO', 40, height - 40);

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url; a.download = 'carte_fidelite_delice_bko.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

cartToggle.addEventListener('click', ()=>{
  cartEl.style.display = cartEl.style.display === 'block' ? 'none' : 'block';
});

clearCartBtn.addEventListener('click', ()=>{
  cart = []; renderCart();
});

checkoutBtn.addEventListener('click', ()=>{
  if(cart.length===0){ alert('Votre panier est vide'); return; }
  const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
  alert(`Merci ! Total: ${formatPrice(total)} FCFA. (Simulation de commande)`);
  cart = []; renderCart();
});

function checkoutNow(){
  cartEl.style.display = 'block';
  window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'});
}

// init
renderCart();
