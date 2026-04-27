    // ══════════════════════════════════════════════
//  FORMA — Lógica principal
//  Secciones: data → estado → render → carrito
//             → wishlist → modal → búsqueda
//             → toast → navbar
// ══════════════════════════════════════════════

// ── DATA ──────────────────────────────────────
const products = [
  { id:1,  name:"Campera Oversize",    brand:"FORMA", emoji:"🧥", tags:["mujer"],            price:24999, oldPrice:39999, colors:["#1a1a18","#c8502a","#d8d2c8"], sizes:["XS","S","M","L","XL"],        badge:"nuevo",  desc:"Campera oversize de algodón orgánico. Corte amplio, bolsillos funcionales y tejido de 380 g/m². Perfecta para transiciones de temporada." },
  { id:2,  name:"Remera Esencial",     brand:"FORMA", emoji:"👕", tags:["hombre","mujer"],   price:8999,  oldPrice:null,  colors:["#fff","#1a1a18","#4a6741"],    sizes:["S","M","L","XL","XXL"],       badge:null,     desc:"Remera unisex de jersey suave. 100% algodón peinado, costuras reforzadas y cuello redondo con acabado premium." },
  { id:3,  name:"Zapatillas Urban",    brand:"FORMA", emoji:"👟", tags:["calzado","hombre"], price:34999, oldPrice:44999, colors:["#fff","#1a1a18"],               sizes:["38","39","40","41","42","43","44"], badge:"oferta", desc:"Zapatilla urbana con suela de goma vulcanizada, interior acolchado y capellada de cuero sintético vegano." },
  { id:4,  name:"Bolso Tote Lino",     brand:"FORMA", emoji:"👜", tags:["accesorios","mujer"], price:12999, oldPrice:null, colors:["#e8e0d4","#1a1a18"],           sizes:["Único"],                      badge:"nuevo",  desc:"Bolso tote de lino lavado con asa reforzada de cuero. Capacidad 18 L, bolsillo interior con cierre." },
  { id:5,  name:"Jean Slim Fit",       brand:"FORMA", emoji:"👖", tags:["hombre"],            price:18999, oldPrice:26999, colors:["#2a3a5a","#1a1a18"],           sizes:["28","30","32","34","36"],      badge:"oferta", desc:"Jean slim fit de denim stretch. 2% elastano para máxima comodidad, tiro medio y lavado stone." },
  { id:6,  name:"Falda Midi Plisada",  brand:"FORMA", emoji:"👗", tags:["mujer"],             price:16999, oldPrice:null,  colors:["#c8502a","#2a3a5a","#4a6741"], sizes:["XS","S","M","L"],              badge:"nuevo",  desc:"Falda midi de tela plisada 100% poliéster reciclado. Cintura elástica, caída fluida, forro interior." },
  { id:7,  name:"Gorra Structurada",   brand:"FORMA", emoji:"🧢", tags:["accesorios"],        price:6999,  oldPrice:9999,  colors:["#1a1a18","#4a6741","#c8502a"], sizes:["Único"],                      badge:"oferta", desc:"Gorra de 6 paneles con frente estructurado, cierre snapback ajustable y bordado tonal en frente." },
  { id:8,  name:"Pullover Knit",       brand:"FORMA", emoji:"🧶", tags:["hombre","mujer"],    price:22999, oldPrice:null,  colors:["#e8e0d4","#1a1a18","#c8502a"], sizes:["S","M","L","XL"],              badge:null,     desc:"Pullover de punto grueso merino blend. Costuras planas, cuello redondo holgado y acabado brushed por dentro." },
  { id:9,  name:"Sandalia Plana",      brand:"FORMA", emoji:"👡", tags:["calzado","mujer"],   price:14999, oldPrice:19999, colors:["#e8e0d4","#1a1a18"],           sizes:["36","37","38","39","40"],      badge:"oferta", desc:"Sandalia de cuero genuino con plantilla anatómica acolchada. Hebilla metálica ajustable, suela de goma antideslizante." },
  { id:10, name:"Cinturón Cuero",      brand:"FORMA", emoji:"🩱", tags:["accesorios","hombre"], price:8499, oldPrice:null, colors:["#1a1a18","#8B4513"],            sizes:["S","M","L"],                  badge:null,     desc:"Cinturón de cuero curtido al vegetal, hebilla metálica de latón. Ancho 3.5 cm, disponible en largo ajustable." },
  { id:11, name:"Rompevientos Tech",   brand:"FORMA", emoji:"🥋", tags:["hombre"],            price:29999, oldPrice:42999, colors:["#1a1a18","#2a3a5a"],           sizes:["S","M","L","XL"],              badge:"oferta", desc:"Rompevientos ultra ligero con tecnología DryShield. Capucha plegable, bolsillos con cierre YKK, packable." },
  { id:12, name:"Sombrero Bucket",     brand:"FORMA", emoji:"🎩", tags:["accesorios","mujer"], price:7999,  oldPrice:null,  colors:["#e8e0d4","#4a6741"],           sizes:["Único"],                      badge:"nuevo",  desc:"Bucket hat de algodón ripstop con cinta interior de sudor, ala perimetral de 6 cm y ojales laterales." },
];

// ── ESTADO ────────────────────────────────────
let cart         = [];
let activeFilter = 'todos';
let searchQuery  = '';
let modalInst    = null;
let selectedSize = null;
let wishlist     = new Set();

// ══════════════════════════════════════════════
//  RENDER — Grilla de productos
// ══════════════════════════════════════════════
function renderProducts() {
  const grid  = document.getElementById('productGrid');
  const noRes = document.getElementById('noResults');
  const q     = searchQuery.toLowerCase().trim();

  const filtered = products.filter(p => {
    const matchF = activeFilter === 'todos'  ? true
                 : activeFilter === 'oferta' ? p.oldPrice !== null
                 : p.tags.includes(activeFilter);
    const matchS = !q || p.name.toLowerCase().includes(q) || p.tags.some(t => t.includes(q));
    return matchF && matchS;
  });

  grid.innerHTML = '';
  noRes.style.display = filtered.length === 0 ? 'block' : 'none';

  filtered.forEach(p => {
    const inCart    = cart.some(c => c.id === p.id);
    const pct       = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const badgeHtml = p.badge === 'nuevo'  ? `<span class="tag-new">Nuevo</span>`
                    : p.badge === 'oferta' ? `<span class="tag-sale">−${pct}%</span>`
                    : p.badge === 'hot'    ? `<span class="tag-hot">🔥 Hot</span>` : '';
    const dotsHtml  = p.colors.map(c =>
      `<div class="color-dot" style="background:${c}" title="${c}"></div>`
    ).join('');
    const priceHtml = p.oldPrice
      ? `<span class="price-current">$${p.price.toLocaleString('es-AR')}</span>
         <span class="price-old">$${p.oldPrice.toLocaleString('es-AR')}</span>
         <span class="price-off">−${pct}%</span>`
      : `<span class="price-current">$${p.price.toLocaleString('es-AR')}</span>`;

    const col = document.createElement('div');
    col.className = 'col-6 col-md-4 col-lg-3';
    col.innerHTML = `
      <div class="product-card" onclick="openModal(${p.id})">
        <div class="product-img">
          ${badgeHtml}
          <button class="wishlist-btn ${wishlist.has(p.id) ? 'active' : ''}"
            onclick="event.stopPropagation(); toggleWishlist(${p.id}, this)"
            title="Guardar">♡</button>
          <span class="product-emoji">${p.emoji}</span>
        </div>
        <div class="product-body">
          <div class="product-brand">${p.brand}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-colors">${dotsHtml}</div>
          <div class="product-footer">
            <div>${priceHtml}</div>
            <button class="add-btn" onclick="event.stopPropagation(); quickAdd(${p.id})">
              ${inCart ? '✓' : '+'}
            </button>
          </div>
        </div>
      </div>`;
    grid.appendChild(col);
  });
}

// ══════════════════════════════════════════════
//  FILTROS
// ══════════════════════════════════════════════
function setFilter(f, btn) {
  activeFilter = f;
  document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    document.querySelectorAll('.filter-pill').forEach(b => {
      if (b.textContent.toLowerCase().includes(f === 'oferta' ? 'oferta' : f))
        b.classList.add('active');
    });
  }
  renderProducts();
}

function filterByTag(tag) {
  setFilter(tag, null);
  document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
}

// ══════════════════════════════════════════════
//  BÚSQUEDA
// ══════════════════════════════════════════════
function toggleSearch() {
  const overlay = document.getElementById('searchOverlay');
  overlay.classList.toggle('open');
  if (overlay.classList.contains('open')) {
    setTimeout(() => document.getElementById('searchInput').focus(), 100);
  }
}

function handleSearch() {
  searchQuery = document.getElementById('searchInput').value;
  renderProducts();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('searchOverlay').classList.remove('open');
  }
});

// ══════════════════════════════════════════════
//  CARRITO
// ══════════════════════════════════════════════
function quickAdd(id) {
  const p = products.find(x => x.id === id);
  if (!p || cart.some(c => c.id === id)) return;
  cart.push({ ...p, qty: 1, size: p.sizes[0] });
  updateCartUI();
  renderProducts();
  showToast(`${p.emoji} ${p.name} agregado`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCartUI();
  renderProducts();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const dot   = document.getElementById('cartCount');
  dot.textContent   = count;
  dot.style.display = count > 0 ? 'flex' : 'none';

  const body   = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty-msg">
        <span class="cart-empty-icon">🛍</span>
        Tu carrito está vacío.<br>
        <small>Explorá la colección y encontrá algo que te guste.</small>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  body.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="cart-item-img">${c.emoji}</div>
      <div style="flex:1;min-width:0">
        <div class="cart-item-name">${c.name}</div>
        <div class="cart-item-detail">Talle: ${c.size}</div>
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="changeQty(${c.id}, -1)">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" onclick="changeQty(${c.id}, 1)">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="cart-item-price">$${(c.price * c.qty).toLocaleString('es-AR')}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${c.id})">Eliminar</button>
      </div>
    </div>`).join('');

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  document.getElementById('subtotalPrice').textContent = `$${total.toLocaleString('es-AR')}`;
  footer.style.display = 'block';
}

function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function checkout() {
  toggleCart();
  cart = [];
  updateCartUI();
  renderProducts();
  showToast('✅ ¡Compra realizada! Gracias por elegirnos.');
}

// ══════════════════════════════════════════════
//  WISHLIST
// ══════════════════════════════════════════════
function toggleWishlist(id, btn) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    btn.classList.remove('active');
  } else {
    wishlist.add(id);
    btn.classList.add('active');
    showToast('♡ Guardado en favoritos');
  }
}

// ══════════════════════════════════════════════
//  MODAL DE PRODUCTO
// ══════════════════════════════════════════════
function openModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  selectedSize = p.sizes[0];

  document.getElementById('modalImg').textContent    = p.emoji;
  document.getElementById('modalImg').style.fontSize = '9rem';
  document.getElementById('modalBrand').textContent  = p.brand;
  document.getElementById('modalName').textContent   = p.name;
  document.getElementById('modalDesc').textContent   = p.desc;

  const pct = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  document.getElementById('modalPriceBlock').innerHTML = p.oldPrice
    ? `<span class="price-current" style="font-size:1.4rem">$${p.price.toLocaleString('es-AR')}</span>
       <span class="price-old">$${p.oldPrice.toLocaleString('es-AR')}</span>
       <span class="price-off">−${pct}%</span>`
    : `<span class="price-current" style="font-size:1.4rem">$${p.price.toLocaleString('es-AR')}</span>`;

  document.getElementById('modalSizes').innerHTML = p.sizes.map((s, i) =>
    `<button class="size-btn ${i === 0 ? 'active' : ''}"
      onclick="selectSize('${s}', this)">${s}</button>`
  ).join('');

  document.getElementById('modalColors').innerHTML = p.colors.map(c =>
    `<div class="color-dot" style="background:${c};width:20px;height:20px" title="${c}"></div>`
  ).join('');

  const addBtn = document.getElementById('modalAddBtn');
  addBtn.onclick = () => {
    const inCart = cart.some(c => c.id === p.id);
    if (!inCart) {
      cart.push({ ...p, qty: 1, size: selectedSize });
    } else {
      cart.find(c => c.id === p.id).qty++;
    }
    updateCartUI();
    renderProducts();
    showToast(`${p.emoji} ${p.name} agregado`);
    modalInst.hide();
  };

  if (!modalInst) {
    modalInst = new bootstrap.Modal(document.getElementById('productModal'));
  }
  modalInst.show();
}

function selectSize(s, btn) {
  selectedSize = s;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ══════════════════════════════════════════════
//  TOAST (notificaciones)
// ══════════════════════════════════════════════
function showToast(msg) {
  const wrap  = document.getElementById('toastWrap');
  const toast = document.createElement('div');
  toast.className   = 'forma-toast';
  toast.textContent = msg;
  wrap.appendChild(toast);
  setTimeout(() => toast.remove(), 2700);
}

// ══════════════════════════════════════════════
//  NEWSLETTER
// ══════════════════════════════════════════════
function subscribeNewsletter() {
  showToast('📩 ¡Suscripto! Revisá tu email para el 10% off.');
}

// ══════════════════════════════════════════════
//  NAVBAR — sombra al hacer scroll
// ══════════════════════════════════════════════
window.addEventListener('scroll', () => {
  document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 40);
});

// ══════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
});