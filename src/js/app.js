import { api } from './api.js';
import { renderGarmentSvg } from './garmentSvg.js';

const state = {
  allProducts: [],
  filteredProducts: [],
  filters: {
    category: 'All',
    occasion: 'All',
    maxPrice: 6000,
    size: 'All',
    q: '',
    sort: 'featured'
  },
  builder: {
    Top: null,
    Bottom: null,
    'Footwear/Accessory': null
  },
  savedOutfits: [],
  cart: { items: [], summary: { itemCount: 0, subtotal: 0, bundleDiscount: 0, total: 0 } },
  orders: [],
  insights: null,
  fitProfile: loadSavedFitProfile(),
  modalProduct: null,
  modalSelectedSize: 'M'
};

function loadSavedFitProfile() {
  try {
    const raw = localStorage.getItem('myntra_fit_profile');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { heightCm: 174, weightKg: 70, preferredFit: 'Regular', recommendedSize: null, confidence: null };
}

function saveFitProfile(profile) {
  state.fitProfile = { ...state.fitProfile, ...profile };
  try {
    localStorage.setItem('myntra_fit_profile', JSON.stringify(state.fitProfile));
  } catch (_) {}
  updateHeaderFitChip();
}

function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

function discountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

function cmToFeetInches(cm) {
  const totalInches = Number(cm) / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = (totalInches % 12).toFixed(1);
  return `${feet} ft ${inches} in`;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// Navigation
function switchTab(tabName) {
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `tab-${tabName}`);
  });
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'insights') loadInsights();
  if (tabName === 'orders') loadOrders();
  if (tabName === 'builder') {
    renderBuilder();
    loadOutfits();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateHeaderFitChip() {
  const label = document.getElementById('header-fit-label');
  if (state.fitProfile.recommendedSize && state.fitProfile.confidence) {
    label.textContent = `My Size: ${state.fitProfile.recommendedSize} (${state.fitProfile.confidence}%)`;
  } else {
    label.textContent = 'Find My Size';
  }
}

// Catalog
async function fetchAndRenderCatalog() {
  try {
    const res = await api.getProducts(state.filters);
    state.filteredProducts = res.products;
    renderCatalogGrid();
  } catch (err) {
    showToast(err.message);
  }
}

function renderCatalogGrid() {
  const grid = document.getElementById('product-grid');
  const countLabel = document.getElementById('catalog-count-label');
  countLabel.textContent = `Showing ${state.filteredProducts.length} of ${state.allProducts.length} curated items`;

  if (!state.filteredProducts.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding:48px 20px; border:1px dashed var(--border-strong); border-radius:12px;">
        <h3>No matching pieces found</h3>
        <p class="muted-text" style="margin:6px 0 14px;">Try widening your budget range or clearing a filter.</p>
        <button class="btn btn-outline btn-sm" id="empty-reset-btn">Reset Filters</button>
      </div>`;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
    return;
  }

  const fitSize = state.fitProfile.recommendedSize;
  const fitConf = state.fitProfile.confidence;

  grid.innerHTML = state.filteredProducts
    .map((p) => {
      const off = discountPercent(p.price, p.mrp);
      const inBuilder = state.builder[p.category]?.id === p.id;
      const fitBadge =
        fitSize && fitConf
          ? `<span class="fit-mini-badge">Best Fit: ${fitSize} · ${fitConf}%</span>`
          : '';

      return `
        <article class="product-card">
          <div class="product-visual" data-open-modal="${p.id}">
            <span class="occasion-badge">${p.occasion}</span>
            ${fitBadge}
            ${renderGarmentSvg(p)}
            <span class="rating-badge">★ ${p.rating} (${p.reviewsCount})</span>
          </div>
          <div class="product-info">
            <div class="product-brand">${p.brand}</div>
            <div class="product-name" title="${p.name}">${p.name}</div>
            <div class="price-line">
              <span class="price-now">${formatINR(p.price)}</span>
              <span class="price-mrp">${formatINR(p.mrp)}</span>
              <span class="price-off">(${off}% OFF)</span>
            </div>
            <div class="product-meta-row">
              <span>${p.color} · ${p.fitType}</span>
              <span>Sizes: ${p.sizes.join(', ')}</span>
            </div>
            <div class="card-actions">
              <button class="btn ${inBuilder ? 'btn-secondary' : 'btn-outline'} btn-sm" data-add-outfit="${p.id}">
                ${inBuilder ? 'In Lookbook ✓' : '+ Lookbook'}
              </button>
              <button class="btn btn-primary btn-sm" data-open-modal="${p.id}">
                Fit &amp; Bag
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('[data-add-outfit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.allProducts.find((item) => item.id === btn.dataset.addOutfit);
      if (prod) {
        state.builder[prod.category] = prod;
        updateBuilderBadge();
        renderCatalogGrid();
        showToast(`Added ${prod.brand} ${prod.category} to Outfit Builder`);
      }
    });
  });

  grid.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', () => openProductModal(el.dataset.openModal));
  });
}

function resetFilters() {
  state.filters = { category: 'All', occasion: 'All', maxPrice: 6000, size: 'All', q: '', sort: 'featured' };
  document.getElementById('global-search').value = '';
  document.getElementById('filter-budget').value = '6000';
  document.getElementById('budget-value-label').textContent = '₹6,000';
  document.getElementById('catalog-sort').value = 'featured';
  syncFilterButtons();
  fetchAndRenderCatalog();
}

function syncFilterButtons() {
  document.querySelectorAll('#filter-category .filter-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.val === state.filters.category);
  });
  document.querySelectorAll('#filter-occasion .filter-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.val === state.filters.occasion);
  });
  document.querySelectorAll('#filter-size .size-pill').forEach((b) => {
    b.classList.toggle('active', b.dataset.val === state.filters.size);
  });
}

// Product Quick Fit & Add Modal
async function openProductModal(productId) {
  const product = state.allProducts.find((p) => p.id === productId);
  if (!product) return;
  state.modalProduct = product;

  let fitResult = null;
  try {
    fitResult = await api.calculateSize({
      heightCm: state.fitProfile.heightCm || 174,
      weightKg: state.fitProfile.weightKg || 70,
      preferredFit: state.fitProfile.preferredFit || 'Regular',
      productId: product.id
    });
    state.modalSelectedSize = product.sizes.includes(fitResult.recommendedSize)
      ? fitResult.recommendedSize
      : product.sizes[0];
  } catch (_) {
    state.modalSelectedSize = product.sizes[0];
  }

  const off = discountPercent(product.price, product.mrp);
  const content = document.getElementById('product-modal-content');
  content.innerHTML = `
    <div class="modal-grid">
      <div class="modal-visual">
        ${renderGarmentSvg(product)}
        <div style="margin-top:10px; font-size:12px; color:var(--muted); text-align:center;">
          ${product.fabric} · ${product.color}
        </div>
      </div>
      <div>
        <span class="eyebrow">${product.brand} · ${product.occasion}</span>
        <h3 id="modal-product-title" style="font-size:20px; margin-bottom:8px;">${product.name}</h3>
        <div class="price-line">
          <span class="price-now">${formatINR(product.price)}</span>
          <span class="price-mrp">${formatINR(product.mrp)}</span>
          <span class="price-off">(${off}% OFF)</span>
        </div>

        ${
          fitResult
            ? `
          <div class="modal-fit-banner">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <strong>Recommended Size: ${fitResult.recommendedSize}</strong>
              <span style="color:#027a61; font-weight:800;">${fitResult.confidence}% Fit Confidence</span>
            </div>
            <div style="color:var(--muted); font-size:12.5px;">${fitResult.brandBiasNote}</div>
            <div style="color:var(--muted); font-size:12px; margin-top:4px;">${fitResult.alternativeTip}</div>
          </div>`
            : ''
        }

        <div style="margin:14px 0;">
          <label class="filter-label">Select Size</label>
          <div class="size-pills" id="modal-size-pills">
            ${product.sizes
              .map(
                (sz) =>
                  `<button type="button" class="size-pill ${sz === state.modalSelectedSize ? 'active' : ''}" data-msz="${sz}">${sz}</button>`
              )
              .join('')}
          </div>
        </div>

        <p style="font-size:12.5px; color:var(--muted); margin-bottom:16px;">${product.fitNote}</p>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <button type="button" class="btn btn-outline" id="modal-add-builder">Add to Lookbook</button>
          <button type="button" class="btn btn-primary" id="modal-add-bag">Add to Bag</button>
        </div>
      </div>
    </div>`;

  content.querySelectorAll('[data-msz]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalSelectedSize = btn.dataset.msz;
      content.querySelectorAll('[data-msz]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('modal-add-builder').addEventListener('click', () => {
    state.builder[product.category] = product;
    updateBuilderBadge();
    closeProductModal();
    renderCatalogGrid();
    showToast(`Slotted ${product.brand} into Outfit Builder`);
  });

  document.getElementById('modal-add-bag').addEventListener('click', async () => {
    await api.addToCart({
      productId: product.id,
      size: state.modalSelectedSize,
      qty: 1,
      recommendedSize: fitResult?.recommendedSize || state.modalSelectedSize,
      confidence: fitResult?.confidence || 90
    });
    await loadCart();
    closeProductModal();
    showToast(`Added ${product.brand} (${state.modalSelectedSize}) to your Bag`);
  });

  document.getElementById('product-modal-backdrop').classList.add('open');
}

function closeProductModal() {
  document.getElementById('product-modal-backdrop').classList.remove('open');
}

// Outfit Builder
function updateBuilderBadge() {
  const count = ['Top', 'Bottom', 'Footwear/Accessory'].filter((k) => state.builder[k]).length;
  document.getElementById('nav-builder-count').textContent = `${count}/3`;
}

function populateBuilderDropdowns() {
  const slots = [
    { key: 'Top', label: 'Select a Top...' },
    { key: 'Bottom', label: 'Select a Bottom...' },
    { key: 'Footwear/Accessory', label: 'Select Footwear / Accessory...' }
  ];

  slots.forEach(({ key, label }) => {
    const sel = document.querySelector(`[data-slot-select="${key}"]`);
    const list = state.allProducts.filter((p) => p.category === key);
    sel.innerHTML =
      `<option value="">${label}</option>` +
      list.map((p) => `<option value="${p.id}">${p.brand} — ${p.name} (${formatINR(p.price)})</option>`).join('');
  });
}

async function renderBuilder() {
  updateBuilderBadge();
  const mapping = [
    { key: 'Top', elId: 'slot-Top' },
    { key: 'Bottom', elId: 'slot-Bottom' },
    { key: 'Footwear/Accessory', elId: 'slot-Accessory' }
  ];

  let selectedCount = 0;
  let subtotal = 0;

  mapping.forEach(({ key, elId }) => {
    const prod = state.builder[key];
    const body = document.getElementById(elId);
    const sel = document.querySelector(`[data-slot-select="${key}"]`);
    if (sel) sel.value = prod ? prod.id : '';

    if (prod) {
      selectedCount += 1;
      subtotal += prod.price;
      body.innerHTML = `
        ${renderGarmentSvg(prod)}
        <strong style="font-size:13.5px;">${prod.brand}</strong>
        <span style="font-size:12.5px; color:var(--muted);">${prod.name}</span>
        <span style="font-size:14px; font-weight:800;">${formatINR(prod.price)}</span>`;
    } else {
      body.innerHTML = `<span class="slot-empty-text">No ${key.toLowerCase()} selected yet.<br/>Choose below or pick from Catalog.</span>`;
    }
  });

  const savings = selectedCount === 3 ? Math.round(subtotal * 0.08) : 0;
  document.getElementById('builder-pieces-count').textContent = `${selectedCount} of 3`;
  document.getElementById('builder-subtotal').textContent = formatINR(subtotal);
  document.getElementById('builder-bundle-row').style.display = savings > 0 ? 'flex' : 'none';
  document.getElementById('builder-savings').textContent = `-${formatINR(savings)}`;
  document.getElementById('builder-total').textContent = formatINR(subtotal - savings);

  // Live harmony evaluation from backend Stylist Engine
  try {
    const evalRes = await api.evaluateLook({
      topId: state.builder.Top?.id || null,
      bottomId: state.builder.Bottom?.id || null,
      accessoryId: state.builder['Footwear/Accessory']?.id || null
    });
    document.getElementById('harmony-score').textContent = evalRes.harmony.score || '--';
    document.getElementById('harmony-label').textContent = evalRes.harmony.label;
    document.getElementById('harmony-tips').innerHTML = evalRes.harmony.tips.map((t) => `<li>${t}</li>`).join('');
  } catch (_) {}
}

async function loadOutfits() {
  try {
    const res = await api.getOutfits();
    state.savedOutfits = res.outfits;
    renderSavedOutfits();
  } catch (err) {
    showToast(err.message);
  }
}

function renderSavedOutfits() {
  const grid = document.getElementById('saved-outfits-grid');
  document.getElementById('saved-outfits-count').textContent = `${state.savedOutfits.length} saved looks`;

  grid.innerHTML = state.savedOutfits
    .map((o) => {
      const shareUrl = `${window.location.origin}/?outfit=${o.shareCode}`;
      return `
        <article class="saved-look-card">
          <div class="saved-look-top">
            <span class="harmony-badge">${o.occasion}</span>
            <span style="color:var(--muted); font-weight:700;">♥ ${o.savesCount || 1} saves</span>
          </div>
          <div>
            <strong style="font-size:14.5px; display:block;">${o.name}</strong>
            <span style="font-size:12px; color:var(--subtle);">by ${o.createdBy} · Harmony ${o.harmonyScore}/100</span>
          </div>
          <div class="saved-look-pieces">
            ${o.top ? renderGarmentSvg(o.top) : ''}
            ${o.bottom ? renderGarmentSvg(o.bottom) : ''}
            ${o.accessory ? renderGarmentSvg(o.accessory) : ''}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;">
            <span class="muted-text">Combined</span>
            <strong>${formatINR(o.totalPrice)}</strong>
          </div>
          <div class="saved-look-actions">
            <button class="btn btn-outline btn-sm" style="flex:1;" data-load-look="${o.shareCode}">Load Look</button>
            <button class="btn btn-secondary btn-sm" data-copy-look="${shareUrl}">Copy Link</button>
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('[data-load-look]').forEach((btn) => {
    btn.addEventListener('click', () => loadSharedOutfit(btn.dataset.loadLook));
  });

  grid.querySelectorAll('[data-copy-look]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyLook);
        showToast('Shareable outfit link copied to clipboard!');
      } catch (_) {
        showToast(btn.dataset.copyLook);
      }
    });
  });
}

async function loadSharedOutfit(shareCode) {
  try {
    const res = await api.getOutfitByCode(shareCode);
    const o = res.outfit;
    state.builder.Top = o.top || null;
    state.builder.Bottom = o.bottom || null;
    state.builder['Footwear/Accessory'] = o.accessory || null;
    document.getElementById('outfit-name-input').value = o.name;
    document.getElementById('outfit-occasion-input').value = o.occasion;
    const shareUrl = `${window.location.origin}/?outfit=${o.shareCode}`;
    document.getElementById('share-link-input').value = shareUrl;
    document.getElementById('share-link-box').style.display = 'block';
    switchTab('builder');
    showToast(`Loaded shared look "${o.name}"`);
  } catch (err) {
    showToast(err.message);
  }
}

// Size Advisor
function initSizeAdvisor() {
  const heightInput = document.getElementById('adv-height');
  const weightInput = document.getElementById('adv-weight');
  const ftHint = document.getElementById('adv-height-ft');
  const productSelect = document.getElementById('adv-product');

  heightInput.value = state.fitProfile.heightCm || 174;
  weightInput.value = state.fitProfile.weightKg || 70;
  ftHint.textContent = cmToFeetInches(heightInput.value);

  productSelect.innerHTML =
    '<option value="">General Storewide Profile</option>' +
    state.allProducts.map((p) => `<option value="${p.id}">${p.brand} — ${p.name} (${p.fitType})</option>`).join('');

  heightInput.addEventListener('input', () => {
    ftHint.textContent = cmToFeetInches(heightInput.value);
  });

  document.querySelectorAll('#adv-fit-group .fit-choice').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.fit === state.fitProfile.preferredFit);
    btn.addEventListener('click', () => {
      document.querySelectorAll('#adv-fit-group .fit-choice').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.fitProfile.preferredFit = btn.dataset.fit;
    });
  });

  document.getElementById('size-advisor-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await runSizeCalculation();
  });

  runSizeCalculation(true);
}

async function runSizeCalculation(silent = false) {
  const heightCm = Number(document.getElementById('adv-height').value);
  const weightKg = Number(document.getElementById('adv-weight').value);
  const activeFit = document.querySelector('#adv-fit-group .fit-choice.active')?.dataset.fit || 'Regular';
  const productId = document.getElementById('adv-product').value || null;

  try {
    const res = await api.calculateSize({ heightCm, weightKg, preferredFit: activeFit, productId });
    document.getElementById('res-size').textContent = res.recommendedSize;
    document.getElementById('res-confidence').textContent = `${res.confidence}%`;
    document.getElementById('res-tier').textContent = res.confidenceTier;
    document.getElementById('res-meter').style.width = `${res.confidence}%`;
    document.getElementById('res-brand-note').textContent = res.brandBiasNote;
    document.getElementById('res-alt-tip').textContent = res.alternativeTip;

    const prodWrap = document.getElementById('res-product-note-wrap');
    if (res.productFitNote) {
      prodWrap.style.display = 'block';
      document.getElementById('res-product-note').textContent = res.productFitNote;
    } else {
      prodWrap.style.display = 'none';
    }

    saveFitProfile({
      heightCm,
      weightKg,
      preferredFit: activeFit,
      recommendedSize: res.recommendedSize,
      confidence: res.confidence
    });

    renderCatalogGrid();
    if (!silent) showToast(`Fit profile updated: Size ${res.recommendedSize} (${res.confidence}% confidence)`);
  } catch (err) {
    showToast(err.message);
  }
}

// Cart & Checkout
async function loadCart() {
  try {
    state.cart = await api.getCart();
    renderCart();
  } catch (err) {
    showToast(err.message);
  }
}

function renderCart() {
  const badge = document.getElementById('bag-count-badge');
  badge.textContent = state.cart.summary.itemCount;

  const container = document.getElementById('bag-items-container');
  const summaryBox = document.getElementById('bag-summary-box');

  if (!state.cart.items.length) {
    container.innerHTML = `<p class="muted-text" style="text-align:center; padding:40px 10px;">Your shopping bag is empty. Add items from the Catalog or Outfit Builder.</p>`;
    summaryBox.innerHTML = '';
    document.getElementById('place-order-btn').disabled = true;
    return;
  }

  document.getElementById('place-order-btn').disabled = false;

  container.innerHTML = state.cart.items
    .map(
      (item) => `
      <div class="bag-item">
        ${renderGarmentSvg(item.product)}
        <div>
          <strong style="font-size:13px;">${item.product.brand}</strong>
          <div style="font-size:12.5px; color:var(--muted);">${item.product.name}</div>
          <div style="font-size:12px; color:#027a61; font-weight:700; margin-top:2px;">
            Size: ${item.size} ${item.confidence ? `· ${item.confidence}% Fit Confidence` : ''}
          </div>
          <div class="bag-item-controls">
            <div class="qty-group">
              <button type="button" data-qty-dec="${item.id}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-inc="${item.id}">+</button>
            </div>
            <strong>${formatINR(item.product.price * item.qty)}</strong>
            <button type="button" class="link-btn" data-remove-bag="${item.id}">Remove</button>
          </div>
        </div>
      </div>`
    )
    .join('');

  container.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.cart.items.find((i) => i.id === btn.dataset.qtyDec);
      await api.updateCartItem(target.id, { qty: target.qty - 1 });
      await loadCart();
    });
  });

  container.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.cart.items.find((i) => i.id === btn.dataset.qtyInc);
      await api.updateCartItem(target.id, { qty: target.qty + 1 });
      await loadCart();
    });
  });

  container.querySelectorAll('[data-remove-bag]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.removeCartItem(btn.dataset.removeBag);
      await loadCart();
    });
  });

  const s = state.cart.summary;
  summaryBox.innerHTML = `
    <div class="price-row"><span>Bag Subtotal</span><strong>${formatINR(s.subtotal)}</strong></div>
    ${
      s.bundleDiscount > 0
        ? `<div class="price-row savings-row"><span>Lookbook Bundle Discount (8%)</span><strong>-${formatINR(s.bundleDiscount)}</strong></div>`
        : ''
    }
    <div class="price-row total-row"><span>Total Payable</span><strong>${formatINR(s.total)}</strong></div>`;
}

function openBagDrawer() {
  document.getElementById('bag-backdrop').classList.add('open');
  document.getElementById('bag-drawer').classList.add('open');
}

function closeBagDrawer() {
  document.getElementById('bag-backdrop').classList.remove('open');
  document.getElementById('bag-drawer').classList.remove('open');
}

// Orders & Feedback
async function loadOrders() {
  try {
    const res = await api.getOrders();
    state.orders = res.orders;
    renderOrdersAndFeedbackSelects();
  } catch (err) {
    showToast(err.message);
  }
}

function renderOrdersAndFeedbackSelects() {
  const orderSel = document.getElementById('fb-order-select');
  const prodSel = document.getElementById('fb-product-select');

  orderSel.innerHTML = state.orders
    .map((o) => `<option value="${o.id}">${o.id} — ${formatINR(o.total)} (${o.status})</option>`)
    .join('');

  prodSel.innerHTML = state.allProducts
    .map((p) => `<option value="${p.id}">${p.brand} — ${p.name}</option>`)
    .join('');

  const list = document.getElementById('orders-list');
  list.innerHTML = state.orders
    .map(
      (o) => `
      <div class="order-card">
        <div class="order-card-head">
          <div>
            <strong>${o.id}</strong>
            <div style="font-size:12px; color:var(--subtle);">${o.customerName} · ${o.shippingCity} · ${o.paymentMethod}</div>
          </div>
          <span class="order-status">${o.status}</span>
        </div>
        ${o.items
          .map(
            (i) => `
          <div class="order-item-row">
            <span>${i.brand} ${i.name} (Size ${i.size} × ${i.qty})</span>
            <strong>${formatINR(i.price * i.qty)}</strong>
          </div>`
          )
          .join('')}
        <div class="order-item-row" style="border-top:1px solid var(--border); margin-top:8px; padding-top:8px; color:var(--ink);">
          <strong>Order Total</strong>
          <strong>${formatINR(o.total)}</strong>
        </div>
      </div>`
    )
    .join('');
}

// Store Insights Dashboard
async function loadInsights() {
  try {
    state.insights = await api.getInsights();
    renderInsights();
  } catch (err) {
    showToast(err.message);
  }
}

function renderInsights() {
  const data = state.insights;
  if (!data) return;

  document.getElementById('insights-kpis').innerHTML = `
    <div class="kpi-card">
      <span class="muted-label">Orders Placed</span>
      <div class="kpi-val">${data.kpis.totalOrders}</div>
      <div class="kpi-sub">Tracked with size confidence</div>
    </div>
    <div class="kpi-card">
      <span class="muted-label">Saved Lookbooks</span>
      <div class="kpi-val">${data.kpis.totalSavedOutfits}</div>
      <div class="kpi-sub">Shareable 3-piece outfits</div>
    </div>
    <div class="kpi-card">
      <span class="muted-label">First-Try Fit Match</span>
      <div class="kpi-val" style="color:var(--teal);">${data.kpis.fitMatchRate}%</div>
      <div class="kpi-sub">From ${data.kpis.totalFeedback} post-order logs</div>
    </div>
    <div class="kpi-card">
      <span class="muted-label">Fit Return Flag Rate</span>
      <div class="kpi-val" style="color:var(--primary);">${data.kpis.returnRate}%</div>
      <div class="kpi-sub">Feeds SKU calibration alerts</div>
    </div>`;

  document.getElementById('insights-issues-bars').innerHTML = data.sizingIssues.length
    ? data.sizingIssues
        .map(
          (row) => `
        <div class="issue-bar-row">
          <div class="issue-bar-head">
            <span>${row.issue}</span>
            <span>${row.count} reports (${row.sharePct}%)</span>
          </div>
          <div class="issue-track">
            <div class="issue-fill" style="width:${Math.max(10, row.sharePct)}%;"></div>
          </div>
        </div>`
        )
        .join('')
    : '<p class="muted-text">No sizing issues reported yet.</p>';

  document.getElementById('insights-alerts-list').innerHTML = data.calibrationAlerts
    .slice(0, 4)
    .map(
      (a) => `
      <div class="alert-row">
        <strong>${a.brand} · ${a.productName}</strong>
        <span>${a.dominantIssue} (${a.reports} report${a.reports > 1 ? 's' : ''}) — ${a.recommendedAction}</span>
      </div>`
    )
    .join('');

  document.getElementById('insights-top-outfits').innerHTML = data.topOutfits
    .map(
      (o, idx) => `
      <div class="leaderboard-row" data-insight-load="${o.shareCode}">
        <div>
          <strong style="font-size:14px;">#${idx + 1} ${o.name}</strong>
          <div style="font-size:12px; color:var(--muted);">${o.occasion} · ${formatINR(o.totalPrice)} · Harmony ${o.harmonyScore}/100</div>
        </div>
        <span class="harmony-badge">♥ ${o.savesCount} saves</span>
      </div>`
    )
    .join('');

  document.querySelectorAll('[data-insight-load]').forEach((el) => {
    el.addEventListener('click', () => loadSharedOutfit(el.dataset.insightLoad));
  });

  document.getElementById('insights-recent-feedback').innerHTML = data.recentFeedback
    .map(
      (fb) => `
      <div class="fb-log-card">
        <span class="fb-pill ${fb.fitOutcome === 'Perfect Fit' ? 'good' : 'warn'}">${fb.fitOutcome}</span>
        <strong style="display:block; margin-bottom:2px;">${fb.brand} — ${fb.productName}</strong>
        <div style="color:var(--subtle); margin-bottom:5px;">Size ${fb.orderedSize} · ${fb.willReturn ? 'Return Requested' : 'Kept Order'}</div>
        <p style="color:var(--muted);">${fb.notes || 'No additional comment.'}</p>
      </div>`
    )
    .join('');
}

// Event Wiring & Bootstrap
async function bootstrap() {
  updateHeaderFitChip();

  // Navigation tabs & jump buttons
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jump));
  });
  document.getElementById('header-fit-chip').addEventListener('click', () => switchTab('advisor'));

  // Search & Filters
  let searchDebounce = null;
  document.getElementById('global-search').addEventListener('input', (e) => {
    state.filters.q = e.target.value;
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      switchTab('catalog');
      fetchAndRenderCatalog();
    }, 180);
  });

  document.querySelectorAll('#filter-category .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.category = btn.dataset.val;
      syncFilterButtons();
      fetchAndRenderCatalog();
    });
  });

  document.querySelectorAll('#filter-occasion .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.occasion = btn.dataset.val;
      syncFilterButtons();
      fetchAndRenderCatalog();
    });
  });

  document.querySelectorAll('#filter-size .size-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.size = btn.dataset.val;
      syncFilterButtons();
      fetchAndRenderCatalog();
    });
  });

  document.getElementById('filter-budget').addEventListener('input', (e) => {
    state.filters.maxPrice = Number(e.target.value);
    document.getElementById('budget-value-label').textContent = formatINR(state.filters.maxPrice);
    fetchAndRenderCatalog();
  });

  document.getElementById('catalog-sort').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    fetchAndRenderCatalog();
  });

  document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);

  // Outfit Builder controls
  document.querySelectorAll('.slot-select').forEach((sel) => {
    sel.addEventListener('change', () => {
      const slot = sel.dataset.slotSelect;
      state.builder[slot] = state.allProducts.find((p) => p.id === sel.value) || null;
      renderBuilder();
    });
  });

  document.querySelectorAll('.slot-clear-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builder[btn.dataset.clear] = null;
      renderBuilder();
    });
  });

  document.getElementById('auto-style-btn').addEventListener('click', async () => {
    const occ = document.getElementById('stylist-occasion-select').value;
    const res = await api.suggestLook({ occasion: occ });
    state.builder.Top = res.top;
    state.builder.Bottom = res.bottom;
    state.builder['Footwear/Accessory'] = res.accessory;
    document.getElementById('outfit-occasion-input').value = res.occasion;
    renderBuilder();
    showToast(`Stylist built a ${res.occasion} look (${res.harmony.score}/100 harmony)`);
  });

  document.getElementById('save-outfit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api.saveOutfit({
        name: document.getElementById('outfit-name-input').value,
        occasion: document.getElementById('outfit-occasion-input').value,
        createdBy: document.getElementById('outfit-author-input').value,
        topId: state.builder.Top?.id || null,
        bottomId: state.builder.Bottom?.id || null,
        accessoryId: state.builder['Footwear/Accessory']?.id || null
      });
      const shareUrl = `${window.location.origin}/?outfit=${res.outfit.shareCode}`;
      document.getElementById('share-link-input').value = shareUrl;
      document.getElementById('share-link-box').style.display = 'block';
      await loadOutfits();
      showToast('Outfit saved! Shareable link ready.');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('copy-share-btn').addEventListener('click', async () => {
    const val = document.getElementById('share-link-input').value;
    try {
      await navigator.clipboard.writeText(val);
      showToast('Copied shareable outfit link!');
    } catch (_) {
      showToast('Link ready in box to copy.');
    }
  });

  document.getElementById('add-outfit-to-bag-btn').addEventListener('click', async () => {
    const pieces = [state.builder.Top, state.builder.Bottom, state.builder['Footwear/Accessory']].filter(Boolean);
    if (!pieces.length) return showToast('Select at least one item in the Outfit Builder first.');

    const size = state.fitProfile.recommendedSize || 'M';
    const conf = state.fitProfile.confidence || 90;

    await api.addToCart({
      items: pieces.map((p) => ({
        productId: p.id,
        size: p.sizes.includes(size) ? size : p.sizes[0],
        qty: 1,
        recommendedSize: size,
        confidence: conf
      }))
    });
    await loadCart();
    openBagDrawer();
    showToast(`Added ${pieces.length}-piece outfit to Bag!`);
  });

  // Bag & Modal controls
  document.getElementById('open-bag-btn').addEventListener('click', openBagDrawer);
  document.getElementById('close-bag-btn').addEventListener('click', closeBagDrawer);
  document.getElementById('bag-backdrop').addEventListener('click', closeBagDrawer);
  document.getElementById('close-modal-btn').addEventListener('click', closeProductModal);
  document.getElementById('product-modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'product-modal-backdrop') closeProductModal();
  });

  // Mock Checkout
  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api.placeOrder({
        customerName: document.getElementById('chk-name').value,
        shippingCity: document.getElementById('chk-city').value,
        paymentMethod: document.getElementById('chk-payment').value
      });
      await loadCart();
      await loadOrders();
      closeBagDrawer();
      switchTab('orders');
      showToast(`Order ${res.order.id} placed! Share fit feedback below.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Post-Order Fit Feedback form
  document.getElementById('fit-feedback-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api.submitFeedback({
        orderId: document.getElementById('fb-order-select').value,
        productId: document.getElementById('fb-product-select').value,
        orderedSize: document.getElementById('fb-size-select').value,
        fitOutcome: document.getElementById('fb-outcome-select').value,
        willReturn: document.getElementById('fb-will-return').checked,
        notes: document.getElementById('fb-notes').value
      });
      state.insights = res.insights;
      document.getElementById('fb-notes').value = '';
      document.getElementById('fb-will-return').checked = false;
      showToast('Fit feedback logged! Store Insights updated live.');
      switchTab('insights');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('refresh-insights-btn').addEventListener('click', () => {
    loadInsights();
    showToast('Store Insights refreshed');
  });

  // Initial Data Load
  const initialRes = await api.getProducts();
  state.allProducts = initialRes.products;
  state.filteredProducts = initialRes.products;

  populateBuilderDropdowns();
  initSizeAdvisor();
  renderCatalogGrid();
  await Promise.all([loadCart(), loadOutfits(), loadOrders()]);

  // Handle Shareable Outfit URL (?outfit=OUTFIT-XXXX)
  const urlParams = new URLSearchParams(window.location.search);
  const sharedCode = urlParams.get('outfit');
  if (sharedCode) {
    await loadSharedOutfit(sharedCode);
  }
}

bootstrap();
