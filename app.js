/* =====================================================================
   Fawwaz Performance Shop — Interactive Application Logic
   Zero-dependency ES6 JavaScript with localStorage persistence
   ===================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'fawwaz_perf_shop_v1';
  const FREE_SHIP_THRESHOLD_MYR = 5000;
  const TAX_RATE = 0.06; // 6% Demo SST

  // -------- State --------
  const loadPersisted = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const saved = loadPersisted();

  const state = {
    currency: saved.currency || 'MYR',
    vehicle: saved.vehicle || 'all',
    category: 'all',
    brand: 'all',
    sort: 'featured',
    search: '',
    inStockOnly: false,

    cart: Array.isArray(saved.cart) ? saved.cart : [],
    wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
    compare: [],
    orders: Array.isArray(saved.orders) ? saved.orders : [],
    promoCode: saved.promoCode || '',

    // Active product modal selection
    modalProductId: null,
    modalVariantIdx: 0,
    modalQty: 1,
    modalTab: 'specs',
    modalVehicle: saved.vehicle || 'all',

    // Checkout state
    checkoutStep: 1,
    shippingMethod: 'standard',
    shippingForm: saved.shippingForm || {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: 'Selangor',
      postcode: '',
      notes: ''
    },
    paymentMethod: 'card', // card | fpx | wallet | split
    cardForm: {
      number: '',
      name: '',
      expiry: '',
      cvv: ''
    },
    selectedBank: 'maybank',
    fpxType: 'personal',
    selectedWallet: 'duitnow',
    splitMode: '6m', // 6m | 12m | cod
    lastOrder: null,
    qrTimerInterval: null
  };

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currency: state.currency,
        vehicle: state.vehicle,
        cart: state.cart,
        wishlist: state.wishlist,
        orders: state.orders,
        promoCode: state.promoCode,
        shippingForm: state.shippingForm
      }));
    } catch {
      // Ignore storage quota errors
    }
  };

  // -------- Helpers --------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatMoney = (amountMyr, forceDecimals = null) => {
    const cfg = CURRENCY_CONFIG[state.currency] || CURRENCY_CONFIG.MYR;
    const val = amountMyr * cfg.rate;
    const dec = forceDecimals !== null ? forceDecimals : cfg.decimals;
    const formatted = val.toLocaleString('en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
    return `${cfg.symbol} ${formatted}`;
  };

  const escapeHtml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const getProduct = (id) => PRODUCTS.find(p => p.id === id);
  const getVehicle = (id) => VEHICLES.find(v => v.id === id);

  const showToast = (msg, type = 'success') => {
    const container = $('#toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${type === 'error' ? '&#9888;' : type === 'info' ? '&#9432;' : '&#10003;'}</span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  };

  const getCartTotals = (overrideShippingMethod = null) => {
    let subtotal = 0;
    let totalHp = 0;
    let totalWeight = 0;
    let itemCount = 0;

    state.cart.forEach(item => {
      const p = getProduct(item.productId);
      if (!p) return;
      const variant = p.variants[item.variantIdx] || p.variants[0];
      const unitPrice = p.price + (variant ? variant.priceDelta : 0);
      subtotal += unitPrice * item.qty;
      totalHp += (p.hpGain || 0) * item.qty;
      totalWeight += (p.weightDelta || 0) * item.qty;
      itemCount += item.qty;
    });

    const promo = PROMO_CODES[state.promoCode];
    let discount = 0;
    let promoValid = false;
    let freeShipFromPromo = false;

    if (promo && subtotal >= promo.minSpend) {
      promoValid = true;
      if (promo.type === 'pct') {
        discount = Math.round(subtotal * (promo.value / 100));
      } else if (promo.type === 'freeship') {
        freeShipFromPromo = true;
      }
    }

    const shipId = overrideShippingMethod || state.shippingMethod;
    const shipObj = SHIPPING_METHODS.find(m => m.id === shipId) || SHIPPING_METHODS[0];
    let shipping = shipObj.price;
    if (subtotal === 0) {
      shipping = 0;
    } else if (freeShipFromPromo || (shipObj.freeOver !== null && subtotal >= shipObj.freeOver)) {
      shipping = 0;
    }

    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * TAX_RATE);
    const total = taxable + tax + shipping;

    return {
      subtotal,
      discount,
      tax,
      shipping,
      total,
      totalHp,
      totalWeight,
      itemCount,
      promoValid,
      promoLabel: promoValid ? promo.label : ''
    };
  };

  // -------- Render: Controls & Static Lists --------
  const initSelects = () => {
    const garageSelect = $('#garageSelect');
    VEHICLES.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = `${v.name} (${v.chassis})`;
      garageSelect.appendChild(opt);
    });
    garageSelect.value = state.vehicle;

    const brands = Array.from(new Set(PRODUCTS.map(p => p.brand))).sort();
    const brandSelect = $('#brandFilter');
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      brandSelect.appendChild(opt);
    });

    $('#currencySelect').value = state.currency;
  };

  const renderCategories = () => {
    const grid = $('#categoryGrid');
    grid.innerHTML = CATEGORIES.map(cat => {
      const count = cat.id === 'all'
        ? PRODUCTS.length
        : PRODUCTS.filter(p => p.category === cat.id).length;
      const active = state.category === cat.id ? 'active' : '';
      return `
        <button type="button" class="cat-card ${active}" data-cat="${cat.id}">
          <div class="cat-thumb">
            <img src="${cat.img}" alt="${escapeHtml(cat.name)}" loading="lazy" />
          </div>
          <div class="cat-meta">
            <span class="cat-name">${escapeHtml(cat.name)}</span>
            <span class="cat-count">${count}</span>
          </div>
        </button>
      `;
    }).join('');

    const pills = $('#filterPills');
    pills.innerHTML = CATEGORIES.map(cat => {
      const active = state.category === cat.id ? 'active' : '';
      const label = cat.id === 'all' ? 'All Parts' : cat.name;
      return `<button type="button" class="pill-btn ${active}" data-cat="${cat.id}">${escapeHtml(label)}</button>`;
    }).join('');
  };

  const getFilteredProducts = () => {
    const q = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter(p => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.brand !== 'all' && p.brand !== state.brand) return false;
      if (state.inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.sku} ${p.category} ${p.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Vehicle sort bonus or explicit sort
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sort === 'hp-desc') list.sort((a, b) => (b.hpGain || 0) - (a.hpGain || 0));
    else if (state.sort === 'rating-desc') list.sort((a, b) => b.rating - a.rating);
    else if (state.vehicle !== 'all') {
      list.sort((a, b) => {
        const af = a.fitment.includes(state.vehicle) ? 1 : 0;
        const bf = b.fitment.includes(state.vehicle) ? 1 : 0;
        return bf - af;
      });
    }

    return list;
  };

  const renderProducts = () => {
    const list = getFilteredProducts();
    const grid = $('#productGrid');
    const empty = $('#emptyState');

    $('#resultsCount').textContent = `Showing ${list.length} of ${PRODUCTS.length} parts`;

    const garageTag = $('#activeGarageTag');
    if (state.vehicle !== 'all') {
      const v = getVehicle(state.vehicle);
      garageTag.textContent = v ? `Fitment: ${v.name}` : '';
      garageTag.classList.remove('hidden');
    } else {
      garageTag.classList.add('hidden');
    }

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = list.map(p => {
      const wished = state.wishlist.includes(p.id);
      const compared = state.compare.includes(p.id);
      const fitsCar = state.vehicle !== 'all' && p.fitment.includes(state.vehicle);
      const isOut = p.stock <= 0;

      const weightText = p.weightDelta < 0
        ? `${p.weightDelta.toFixed(1)} kg`
        : p.weightDelta > 0
          ? `+${p.weightDelta.toFixed(1)} kg`
          : 'OEM';

      const hpText = p.hpGain > 0 ? `+${p.hpGain} WHP` : 'Chassis';

      return `
        <article class="product-card" data-id="${p.id}">
          <div class="product-media" data-view="${p.id}">
            <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />
            <div class="product-badges">
              ${isOut
                ? `<span class="badge badge-out">OUT OF STOCK</span>`
                : `<span class="badge ${p.badge === 'LOW STOCK' ? 'badge-gold' : 'badge-accent'}">${escapeHtml(p.badge)}</span>`}
              ${fitsCar
                ? `<span class="badge badge-fit">&#10003; Fits Your Car</span>`
                : p.universal
                  ? `<span class="badge badge-universal">Universal Fit</span>`
                  : ''}
            </div>
            <div class="card-quick-actions">
              <button type="button" class="card-action-icon ${wished ? 'active' : ''}" data-wish="${p.id}" title="${wished ? 'Remove from saved' : 'Save part'}" aria-label="Save part">
                <svg viewBox="0 0 24 24" fill="${wished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </button>
              <button type="button" class="card-action-icon ${compared ? 'compare-active' : ''}" data-compare="${p.id}" title="Compare part" aria-label="Compare part">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line>
                  <polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line>
                </svg>
              </button>
            </div>
          </div>

          <div class="product-body">
            <div class="product-meta-row">
              <span class="product-brand">${escapeHtml(p.brand)}</span>
              <span class="product-rating">&#9733; ${p.rating.toFixed(1)} <span>(${p.reviewCount})</span></span>
            </div>

            <h3 class="product-title" data-view="${p.id}">${escapeHtml(p.name)}</h3>
            <p class="product-subtitle">${escapeHtml(p.subtitle)}</p>

            <div class="product-specs-mini">
              <div class="mini-spec">
                <span class="mini-spec-label">Est. Gain</span>
                <span class="mini-spec-val ${p.hpGain > 0 ? 'gain' : ''}">${hpText}</span>
              </div>
              <div class="mini-spec">
                <span class="mini-spec-label">Weight</span>
                <span class="mini-spec-val">${weightText}</span>
              </div>
              <div class="mini-spec">
                <span class="mini-spec-label">Stock</span>
                <span class="mini-spec-val ${isOut ? 'text-accent' : ''}">${isOut ? '0' : `${p.stock} left`}</span>
              </div>
            </div>

            <div class="product-footer">
              <div class="price-wrap">
                ${p.comparePrice > p.price ? `<span class="price-old">${formatMoney(p.comparePrice)}</span>` : ''}
                <span class="price-current">${formatMoney(p.price)}</span>
              </div>
              <div class="product-btns">
                <button type="button" class="btn btn-ghost btn-sm" data-view="${p.id}">Select</button>
                <button type="button" class="btn btn-primary btn-sm" data-quick-add="${p.id}" ${isOut ? 'disabled' : ''}>
                  ${isOut ? 'Sold Out' : '+ Cart'}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  };

  const renderBundles = () => {
    const grid = $('#bundleGrid');
    grid.innerHTML = BUNDLES.map(b => {
      const items = b.productIds.map(id => getProduct(id)).filter(Boolean);
      const rawTotal = items.reduce((s, p) => s + p.price, 0);
      const bundlePrice = Math.round(rawTotal * (1 - b.discountPct / 100));
      const totalHp = items.reduce((s, p) => s + (p.hpGain || 0), 0);
      const totalWt = items.reduce((s, p) => s + (p.weightDelta || 0), 0);

      return `
        <div class="bundle-card ${b.featured ? 'featured' : ''}">
          <div class="bundle-stage">
            <span>${escapeHtml(b.stage)}</span>
            <span class="badge badge-accent">SAVE ${b.discountPct}%</span>
          </div>
          <h3 class="bundle-title">${escapeHtml(b.title)}</h3>
          <p class="bundle-desc">${escapeHtml(b.desc)}</p>

          <ul class="bundle-parts">
            ${items.map(p => `
              <li>
                <span>${escapeHtml(p.name)}</span>
                <span>${formatMoney(p.price)}</span>
              </li>
            `).join('')}
          </ul>

          <div class="bundle-gain">
            <span>Combined Impact</span>
            <strong>${totalHp > 0 ? `+${totalHp} WHP &bull; ` : ''}${totalWt.toFixed(1)} kg</strong>
          </div>

          <div class="bundle-footer">
            <div class="price-wrap">
              <span class="price-old">${formatMoney(rawTotal)}</span>
              <span class="price-current">${formatMoney(bundlePrice)}</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-add-bundle="${b.id}">Add Stage Pack</button>
          </div>
        </div>
      `;
    }).join('');
  };

  // -------- Badges & Floating Tray --------
  const updateHeaderBadges = () => {
    const totals = getCartTotals();
    $('#cartBadge').textContent = totals.itemCount;
    $('#cartHeaderCount').textContent = `(${totals.itemCount})`;

    const wishBadge = $('#wishlistBadge');
    wishBadge.textContent = state.wishlist.length;
    wishBadge.classList.toggle('hidden', state.wishlist.length === 0);

    const ordBadge = $('#ordersBadge');
    ordBadge.textContent = state.orders.length;
    ordBadge.classList.toggle('hidden', state.orders.length === 0);
  };

  const renderCompareTray = () => {
    const tray = $('#compareTray');
    if (state.compare.length === 0) {
      tray.classList.add('hidden');
      return;
    }
    tray.classList.remove('hidden');
    $('#compareCount').textContent = state.compare.length;
    $('#compareTrayItems').innerHTML = state.compare.map(id => {
      const p = getProduct(id);
      if (!p) return '';
      return `
        <div class="compare-chip">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" />
          <span>${escapeHtml(p.name.split(' ').slice(0, 3).join(' '))}</span>
          <button type="button" data-compare="${p.id}" aria-label="Remove from compare">&times;</button>
        </div>
      `;
    }).join('');
  };

  // -------- Part Detail Modal (Select Part) --------
  const openProductModal = (productId) => {
    const p = getProduct(productId);
    if (!p) return;
    state.modalProductId = p.id;
    state.modalVariantIdx = 0;
    state.modalQty = 1;
    state.modalTab = 'specs';
    state.modalVehicle = state.vehicle !== 'all' ? state.vehicle : '';

    renderProductModal();
    $('#productModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  const renderProductModal = () => {
    const p = getProduct(state.modalProductId);
    if (!p) return;
    const v = p.variants[state.modalVariantIdx] || p.variants[0];
    const unitPrice = p.price + (v ? v.priceDelta : 0);
    const activeSku = `${p.sku}-${v ? v.skuSuffix : 'STD'}`;
    const isOut = p.stock <= 0;
    const wished = state.wishlist.includes(p.id);

    const selectedVeh = state.modalVehicle ? getVehicle(state.modalVehicle) : null;
    const vehFits = selectedVeh && (p.universal || p.fitment.includes(selectedVeh.id));

    const specRows = Object.entries(p.specs).map(([k, val]) => `
      <tr><td>${escapeHtml(k)}</td><td>${escapeHtml(val)}</td></tr>
    `).join('');

    const reviewsHtml = p.reviews.map(r => `
      <div class="review-card">
        <div class="review-head">
          <strong>${escapeHtml(r.author)}</strong>
          <span class="text-gold">${'&#9733;'.repeat(r.rating)} <span class="muted">${escapeHtml(r.date)}</span></span>
        </div>
        <p>${escapeHtml(r.text)}</p>
      </div>
    `).join('');

    $('#productModalBody').innerHTML = `
      <div class="pm-visual">
        <div class="pm-img-wrap">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" />
        </div>
        <div class="pm-highlights">
          <div class="pm-stat-box">
            <span>Est. Power</span>
            <strong class="${p.hpGain > 0 ? 'text-success' : ''}">${p.hpGain > 0 ? `+${p.hpGain} HP` : 'Chassis'}</strong>
          </div>
          <div class="pm-stat-box">
            <span>Est. Torque</span>
            <strong class="${p.torqueGain > 0 ? 'text-success' : ''}">${p.torqueGain > 0 ? `+${p.torqueGain} Nm` : 'Handling'}</strong>
          </div>
          <div class="pm-stat-box">
            <span>Weight Delta</span>
            <strong>${p.weightDelta > 0 ? '+' : ''}${p.weightDelta.toFixed(1)} kg</strong>
          </div>
        </div>
      </div>

      <div class="pm-info">
        <div class="pm-top-meta">
          <span class="product-brand">${escapeHtml(p.brand)}</span>
          <span class="pm-sku">${escapeHtml(activeSku)}</span>
          <span class="product-rating">&#9733; ${p.rating.toFixed(1)} <span>(${p.reviewCount} reviews)</span></span>
        </div>

        <h2 class="pm-title" id="pmTitle">${escapeHtml(p.name)}</h2>

        <div class="pm-price-row">
          <span class="pm-price">${formatMoney(unitPrice)}</span>
          ${p.comparePrice > p.price ? `<span class="price-old">${formatMoney(p.comparePrice + (v ? v.priceDelta : 0))}</span>` : ''}
          <span class="pm-stock ${isOut ? 'out' : p.stock <= 4 ? 'low' : 'in'}">
            ${isOut ? 'Out of Stock' : p.stock <= 4 ? `Only ${p.stock} Left` : `In Stock (${p.stock})`}
          </span>
        </div>

        <p class="pm-desc">${escapeHtml(p.description)}</p>

        <div>
          <div class="pm-field-label">
            <span>Select Configuration / Spec</span>
            <span>${p.variants.length} options</span>
          </div>
          <div class="variant-grid">
            ${p.variants.map((opt, idx) => `
              <button type="button" class="variant-btn ${idx === state.modalVariantIdx ? 'active' : ''}" data-variant="${idx}">
                <span>${escapeHtml(opt.label)}</span>
                <small>${opt.priceDelta === 0 ? 'Base Price' : opt.priceDelta > 0 ? `+ ${formatMoney(opt.priceDelta)}` : `- ${formatMoney(Math.abs(opt.priceDelta))}`}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div>
          <div class="pm-field-label"><span>Verify Vehicle Fitment</span></div>
          <div class="fitment-check-row">
            <select id="modalVehicleSelect">
              <option value="">Choose your vehicle...</option>
              ${VEHICLES.map(veh => `<option value="${veh.id}" ${state.modalVehicle === veh.id ? 'selected' : ''}>${escapeHtml(veh.name)}</option>`).join('')}
            </select>
            ${selectedVeh
              ? `<span class="fitment-status ${vehFits ? 'ok' : 'warn'}">${vehFits ? '&#10003; Guaranteed Fit' : '&#9888; Custom Bracket Needed'}</span>`
              : ''}
          </div>
        </div>

        <div class="pm-buy-row">
          <div class="qty-stepper">
            <button type="button" id="pmQtyMinus" aria-label="Decrease quantity">&minus;</button>
            <span id="pmQtyVal">${state.modalQty}</span>
            <button type="button" id="pmQtyPlus" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn btn-secondary" id="pmAddCartBtn" style="flex:1" ${isOut ? 'disabled' : ''}>
            Add to Cart &bull; ${formatMoney(unitPrice * state.modalQty)}
          </button>
          <button type="button" class="btn btn-primary" id="pmBuyNowBtn" style="flex:1" ${isOut ? 'disabled' : ''}>
            Buy Now
          </button>
          <button type="button" class="icon-btn ${wished ? 'active' : ''}" data-wish="${p.id}" title="Save part" style="${wished ? 'background:var(--accent);color:#fff;border-color:var(--accent);' : ''}">
            <svg viewBox="0 0 24 24" fill="${wished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>

        <div class="pm-tabs">
          <button type="button" class="pm-tab ${state.modalTab === 'specs' ? 'active' : ''}" data-pm-tab="specs">Specifications</button>
          <button type="button" class="pm-tab ${state.modalTab === 'reviews' ? 'active' : ''}" data-pm-tab="reviews">Driver Reviews (${p.reviews.length})</button>
        </div>

        <div>
          ${state.modalTab === 'specs'
            ? `<table class="specs-table">${specRows}</table>`
            : `<div class="review-list">${reviewsHtml}</div>`}
        </div>
      </div>
    `;
  };

  // -------- Cart Operations --------
  const addToCart = (productId, variantIdx = 0, qty = 1, vehicleId = null, silent = false) => {
    const p = getProduct(productId);
    if (!p || p.stock <= 0) return false;

    const veh = vehicleId || (state.vehicle !== 'all' ? state.vehicle : '');
    const existing = state.cart.find(i =>
      i.productId === productId && i.variantIdx === variantIdx && i.vehicleId === veh
    );

    if (existing) {
      existing.qty = Math.min(existing.qty + qty, p.stock);
    } else {
      state.cart.push({ productId, variantIdx, qty: Math.min(qty, p.stock), vehicleId: veh });
    }

    persist();
    updateHeaderBadges();
    renderCart();
    if (!silent) showToast(`Added ${p.name} to cart`);
    return true;
  };

  const renderCart = () => {
    const totals = getCartTotals();
    const prog = $('#shippingProgress');
    const body = $('#cartItemsContainer');
    const footer = $('#cartFooter');

    const pct = Math.min(100, Math.round((totals.subtotal / FREE_SHIP_THRESHOLD_MYR) * 100));
    const rem = Math.max(0, FREE_SHIP_THRESHOLD_MYR - totals.subtotal);
    prog.innerHTML = rem === 0
      ? `<span class="text-success">&#10003; <strong>Free Standard Insured Shipping</strong> unlocked!</span><div class="progress-track"><div class="progress-fill" style="width:100%"></div></div>`
      : `Add <strong>${formatMoney(rem)}</strong> more for <strong>Free Insured Shipping</strong><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding:40px 18px;border:none;background:transparent;">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <h3>Your cart is empty</h3>
          <p>Explore turbo kits, exhausts, forged wheels, and coilovers to start building your setup.</p>
          <button type="button" class="btn btn-primary btn-sm" data-close="cartDrawer">Browse Catalog</button>
        </div>
      `;
      footer.innerHTML = '';
      return;
    }

    body.innerHTML = state.cart.map((item, idx) => {
      const p = getProduct(item.productId);
      if (!p) return '';
      const v = p.variants[item.variantIdx] || p.variants[0];
      const unitPrice = p.price + (v ? v.priceDelta : 0);
      const veh = item.vehicleId ? getVehicle(item.vehicleId) : null;
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" />
          <div>
            <h4 class="cart-item-title">${escapeHtml(p.name)}</h4>
            <div class="cart-item-meta">
              ${escapeHtml(v ? v.label : '')}
              ${veh ? `<br /><span class="text-success">&#10003; ${escapeHtml(veh.name)}</span>` : ''}
            </div>
            <div class="cart-item-actions">
              <div class="qty-stepper" style="height:30px;">
                <button type="button" data-cart-dec="${idx}" style="min-height:30px;width:28px;">&minus;</button>
                <span style="min-width:26px;font-size:12px;">${item.qty}</span>
                <button type="button" data-cart-inc="${idx}" style="min-height:30px;width:28px;">+</button>
              </div>
              <span class="cart-item-price">${formatMoney(unitPrice * item.qty)}</span>
              <button type="button" class="remove-btn" data-cart-rem="${idx}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    footer.innerHTML = `
      ${totals.totalHp > 0 || totals.totalWeight < 0 ? `
        <div class="build-hp-banner">
          <span>Estimated Build Gain</span>
          <strong>${totals.totalHp > 0 ? `+${totals.totalHp} WHP` : ''}${totals.totalHp > 0 && totals.totalWeight < 0 ? ' • ' : ''}${totals.totalWeight < 0 ? `${totals.totalWeight.toFixed(1)} kg` : ''}</strong>
        </div>
      ` : ''}

      <div class="promo-row">
        <input type="text" id="promoInput" placeholder="Promo code (e.g. FAWWAZ10)" value="${escapeHtml(state.promoCode)}" />
        <button type="button" class="btn btn-secondary btn-sm" id="applyPromoBtn">Apply</button>
      </div>
      ${state.promoCode && totals.promoValid ? `<div style="font-size:11.5px;color:var(--success);margin:-8px 0 10px;">&#10003; ${escapeHtml(state.promoCode)} applied — ${escapeHtml(totals.promoLabel)}</div>` : ''}

      <div class="summary-lines">
        <div class="summary-line"><span>Subtotal</span><strong>${formatMoney(totals.subtotal)}</strong></div>
        ${totals.discount > 0 ? `<div class="summary-line discount"><span>Promo Discount</span><strong>&minus; ${formatMoney(totals.discount)}</strong></div>` : ''}
        <div class="summary-line"><span>Est. Shipping</span><strong>${totals.shipping === 0 ? 'FREE' : formatMoney(totals.shipping)}</strong></div>
        <div class="summary-line"><span>SST (6% Demo)</span><strong>${formatMoney(totals.tax)}</strong></div>
        <div class="summary-line summary-total"><span>Total</span><strong>${formatMoney(totals.total)}</strong></div>
      </div>

      <button type="button" class="btn btn-primary btn-block btn-lg" id="proceedCheckoutBtn">
        Proceed to Checkout &amp; Payment
      </button>
    `;
  };

  // -------- Wishlist & Orders --------
  const renderWishlist = () => {
    const container = $('#wishlistContainer');
    if (state.wishlist.length === 0) {
      container.innerHTML = `<div class="empty-state" style="border:none;background:transparent;"><p>No saved parts yet. Click the heart icon on any part to shortlist it.</p></div>`;
      return;
    }
    container.innerHTML = state.wishlist.map(id => {
      const p = getProduct(id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" />
          <div>
            <h4 class="cart-item-title">${escapeHtml(p.name)}</h4>
            <div class="cart-item-meta">${escapeHtml(p.brand)} &bull; <strong style="color:#fff">${formatMoney(p.price)}</strong></div>
            <div class="cart-item-actions" style="justify-content:flex-start;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-quick-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>Add to Cart</button>
              <button type="button" class="btn btn-ghost btn-sm" data-view="${p.id}">Select</button>
              <button type="button" class="remove-btn" data-wish="${p.id}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  };

  const renderOrders = () => {
    const container = $('#ordersContainer');
    if (state.orders.length === 0) {
      container.innerHTML = `<div class="empty-state" style="border:none;background:transparent;"><p>You haven't placed any orders yet. Complete a demo checkout to see your receipt here.</p></div>`;
      return;
    }
    container.innerHTML = state.orders.map((ord, idx) => `
      <div class="order-card">
        <div class="order-card-head">
          <span class="order-id">${escapeHtml(ord.id)}</span>
          <span class="badge badge-fit">PAID</span>
        </div>
        <div class="order-meta">
          ${escapeHtml(ord.date)} &bull; ${ord.items.reduce((s, i) => s + i.qty, 0)} item(s)<br />
          Payment: ${escapeHtml(ord.paymentLabel)} &bull; Total: <strong style="color:#fff">${formatMoney(ord.totals.total)}</strong>
        </div>
        <button type="button" class="btn btn-secondary btn-sm btn-block" data-view-order="${idx}">View Receipt</button>
      </div>
    `).join('');
  };

  // -------- Compare Modal --------
  const openCompareModal = () => {
    const items = state.compare.map(id => getProduct(id)).filter(Boolean);
    if (items.length < 2) {
      showToast('Select at least 2 parts to compare', 'info');
      return;
    }
    const rows = [
      ['Brand', p => p.brand],
      ['Price', p => formatMoney(p.price)],
      ['Est. HP Gain', p => p.hpGain > 0 ? `+${p.hpGain} WHP` : 'Chassis / Handling'],
      ['Est. Torque', p => p.torqueGain > 0 ? `+${p.torqueGain} Nm` : '—'],
      ['Weight Delta', p => `${p.weightDelta > 0 ? '+' : ''}${p.weightDelta.toFixed(1)} kg`],
      ['Rating', p => `★ ${p.rating.toFixed(1)} (${p.reviewCount})`],
      ['Availability', p => p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'],
      ['Universal Fit', p => p.universal ? 'Yes' : 'Vehicle Specific']
    ];

    $('#compareModalBody').innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Specification</th>
            ${items.map(p => `
              <th class="compare-part-head">
                <img src="${p.img}" alt="${escapeHtml(p.name)}" />
                <div style="font-family:var(--font-display);font-size:15px;color:#fff;text-transform:none;">${escapeHtml(p.name)}</div>
                <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-quick-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>+ Add to Cart</button>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(([label, fn]) => `
            <tr>
              <th>${label}</th>
              ${items.map(p => `<td class="mono">${escapeHtml(fn(p))}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    $('#compareModal').classList.remove('hidden');
  };

  // -------- Checkout & Payment Flow --------
  const stopQrTimer = () => {
    if (state.qrTimerInterval) {
      clearInterval(state.qrTimerInterval);
      state.qrTimerInterval = null;
    }
  };

  const openCheckout = (step = 1) => {
    if (step !== 3 && state.cart.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    stopQrTimer();
    state.checkoutStep = step;
    closeDrawer('cartDrawer');
    closeDrawer('productModal');
    renderCheckout();
    $('#checkoutModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  const updateCheckoutStepPills = () => {
    $$('#checkoutSteps .step-pill').forEach(el => {
      const s = Number(el.dataset.step);
      el.classList.remove('active', 'done');
      if (s === state.checkoutStep) el.classList.add('active');
      else if (s < state.checkoutStep) el.classList.add('done');
    });
  };

  const renderOrderSummarySidebar = () => {
    const totals = getCartTotals();
    return `
      <aside class="checkout-panel">
        <h4>Order Summary <span class="mono muted" style="font-size:12px;">${totals.itemCount} items</span></h4>
        <div class="checkout-summary-items">
          ${state.cart.map(item => {
            const p = getProduct(item.productId);
            if (!p) return '';
            const v = p.variants[item.variantIdx] || p.variants[0];
            const unit = p.price + (v ? v.priceDelta : 0);
            return `
              <div class="mini-cart-row">
                <img src="${p.img}" alt="${escapeHtml(p.name)}" />
                <div class="mini-cart-info">
                  <strong>${escapeHtml(p.name)}</strong>
                  <small>${item.qty}&times; ${escapeHtml(v ? v.label : '')}</small>
                </div>
                <span class="mono" style="font-size:12px;">${formatMoney(unit * item.qty)}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="promo-row">
          <input type="text" id="checkoutPromoInput" placeholder="Promo code" value="${escapeHtml(state.promoCode)}" />
          <button type="button" class="btn btn-secondary btn-sm" id="checkoutApplyPromoBtn">Apply</button>
        </div>

        <div class="summary-lines">
          <div class="summary-line"><span>Subtotal</span><strong>${formatMoney(totals.subtotal)}</strong></div>
          ${totals.discount > 0 ? `<div class="summary-line discount"><span>Discount (${escapeHtml(state.promoCode)})</span><strong>&minus; ${formatMoney(totals.discount)}</strong></div>` : ''}
          <div class="summary-line"><span>Shipping</span><strong>${totals.shipping === 0 ? 'FREE' : formatMoney(totals.shipping)}</strong></div>
          <div class="summary-line"><span>SST (6%)</span><strong>${formatMoney(totals.tax)}</strong></div>
          <div class="summary-line summary-total"><span>Total Due</span><strong>${formatMoney(totals.total)}</strong></div>
        </div>

        ${totals.totalHp > 0 ? `
          <div class="build-hp-banner" style="margin-top:10px;margin-bottom:0;">
            <span>Total Est. Gain</span>
            <strong>+${totals.totalHp} WHP</strong>
          </div>
        ` : ''}
      </aside>
    `;
  };

  const detectCardNetwork = (num) => {
    const clean = num.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'MASTERCARD';
    if (/^3[47]/.test(clean)) return 'AMEX';
    return 'CARD';
  };

  const formatCardNumber = (val) => val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const buildDemoQrSvg = () => {
    // Crisp deterministic decorative QR-like SVG pattern
    const cells = [];
    const size = 21;
    const drawFinder = (ox, oy) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const on = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          if (on) cells.push(`<rect x="${ox + c}" y="${oy + r}" width="1" height="1" fill="#0d1016"/>`);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(14, 0);
    drawFinder(0, 14);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= 13) || (r >= 13 && c < 8);
        if (inFinder) continue;
        const hash = (r * 31 + c * 17 + r * c * 7) % 11;
        if (hash < 5) cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0d1016"/>`);
      }
    }
    return `<svg viewBox="0 0 ${size} ${size}" width="128" height="128" shape-rendering="crispEdges" aria-label="Demo DuitNow QR Code">${cells.join('')}</svg>`;
  };

  const renderPaymentMethodBody = (totals) => {
    if (state.paymentMethod === 'card') {
      const formatted = state.cardForm.number || '•••• •••• •••• ••••';
      const holder = state.cardForm.name || 'CARDHOLDER NAME';
      const exp = state.cardForm.expiry || 'MM/YY';
      const net = detectCardNetwork(state.cardForm.number);
      return `
        <div class="cc-preview-wrap">
          <div class="cc-card">
            <div class="cc-top">
              <div class="cc-chip"></div>
              <span class="cc-network" id="ccNetPreview">${net}</span>
            </div>
            <div class="cc-number" id="ccNumPreview">${escapeHtml(formatted)}</div>
            <div class="cc-bottom">
              <div>
                <span class="cc-label">Cardholder</span>
                <span class="cc-value" id="ccNamePreview">${escapeHtml(holder)}</span>
              </div>
              <div>
                <span class="cc-label">Expires</span>
                <span class="cc-value" id="ccExpPreview">${escapeHtml(exp)}</span>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button type="button" class="btn btn-ghost btn-sm" id="fillDemoCardBtn">&#9889; Fill Test Card</button>
        </div>

        <div class="form-grid">
          <div class="form-group full">
            <label for="ccNumber">Card Number *</label>
            <input id="ccNumber" type="text" inputmode="numeric" maxlength="19" placeholder="4242 4242 4242 4242" value="${escapeHtml(state.cardForm.number)}" class="mono" />
          </div>
          <div class="form-group full">
            <label for="ccName">Name on Card *</label>
            <input id="ccName" type="text" placeholder="FAWWAZ BIN AHMAD" value="${escapeHtml(state.cardForm.name)}" />
          </div>
          <div class="form-group">
            <label for="ccExpiry">Expiry (MM/YY) *</label>
            <input id="ccExpiry" type="text" inputmode="numeric" maxlength="5" placeholder="08/29" value="${escapeHtml(state.cardForm.expiry)}" class="mono" />
          </div>
          <div class="form-group">
            <label for="ccCvv">CVV / CVC *</label>
            <input id="ccCvv" type="password" inputmode="numeric" maxlength="4" placeholder="123" value="${escapeHtml(state.cardForm.cvv)}" class="mono" />
          </div>
        </div>
      `;
    }

    if (state.paymentMethod === 'fpx') {
      return `
        <div class="pm-field-label" style="margin-bottom:8px;"><span>Account Type</span></div>
        <div class="wallet-pills">
          <button type="button" class="pill-btn ${state.fpxType === 'personal' ? 'active' : ''}" data-fpx-type="personal">Individual Account</button>
          <button type="button" class="pill-btn ${state.fpxType === 'corporate' ? 'active' : ''}" data-fpx-type="corporate">Corporate Account</button>
        </div>
        <div class="pm-field-label" style="margin-bottom:8px;"><span>Select Your Bank (FPX)</span></div>
        <div class="bank-grid">
          ${FPX_BANKS.map(b => `
            <button type="button" class="bank-btn ${state.selectedBank === b.id ? 'active' : ''}" data-bank="${b.id}">
              <span class="bank-dot" style="background:${b.color}">${b.code}</span>
              <span>${escapeHtml(b.name)}</span>
            </button>
          `).join('')}
        </div>
        <p style="margin:0;font-size:12px;color:var(--text-muted);">
          In this demo, clicking <strong>Pay Now</strong> simulates an instant FPX authorization without leaving this page.
        </p>
      `;
    }

    if (state.paymentMethod === 'wallet') {
      return `
        <div class="pm-field-label" style="margin-bottom:8px;"><span>Choose E-Wallet / Instant QR</span></div>
        <div class="wallet-pills">
          ${EWALLETS.map(w => `
            <button type="button" class="pill-btn ${state.selectedWallet === w.id ? 'active' : ''}" data-wallet="${w.id}">${escapeHtml(w.name)}</button>
          `).join('')}
        </div>
        <div class="qr-panel">
          <div class="qr-frame">${buildDemoQrSvg()}</div>
          <div style="flex:1;min-width:180px;">
            <span class="badge badge-accent" style="margin-bottom:8px;">${escapeHtml(EWALLETS.find(w => w.id === state.selectedWallet)?.name || 'QR')}</span>
            <h4 style="margin:0 0 4px;font-size:17px;">${formatMoney(totals.total)}</h4>
            <p style="margin:0 0 8px;font-size:12px;color:var(--text-secondary);">
              Demo QR reference: <strong class="mono">FPS-${new Date().getFullYear()}-QR</strong><br />
              Expires in: <strong class="mono text-gold" id="qrTimer">04:59</strong>
            </p>
            <p style="margin:0;font-size:11.5px;color:var(--text-muted);">
              Click "Confirm Demo Payment" below once ready.
            </p>
          </div>
        </div>
      `;
    }

    // Split / COD
    const m6 = totals.total / 6;
    const m12 = totals.total / 12;
    return `
      <div class="option-list">
        <label class="option-card ${state.splitMode === '6m' ? 'active' : ''}">
          <div class="option-left">
            <input type="radio" name="splitOpt" value="6m" ${state.splitMode === '6m' ? 'checked' : ''} />
            <div>
              <strong>0% Interest &bull; 6 Monthly Payments</strong>
              <small>Instant demo installment plan &bull; First payment today</small>
            </div>
          </div>
          <span class="option-price">${formatMoney(m6)}/mo</span>
        </label>
        <label class="option-card ${state.splitMode === '12m' ? 'active' : ''}">
          <div class="option-left">
            <input type="radio" name="splitOpt" value="12m" ${state.splitMode === '12m' ? 'checked' : ''} />
            <div>
              <strong>0% Interest &bull; 12 Monthly Payments</strong>
              <small>Extended build financing (Demo)</small>
            </div>
          </div>
          <span class="option-price">${formatMoney(m12)}/mo</span>
        </label>
        <label class="option-card ${state.splitMode === 'cod' ? 'active' : ''}">
          <div class="option-left">
            <input type="radio" name="splitOpt" value="cod" ${state.splitMode === 'cod' ? 'checked' : ''} />
            <div>
              <strong>Cash / Card on Pickup (Shah Alam HQ)</strong>
              <small>Reserve parts now, settle in person when collecting</small>
            </div>
          </div>
          <span class="option-price">${formatMoney(totals.total)}</span>
        </label>
      </div>
    `;
  };

  const renderCheckout = () => {
    stopQrTimer();
    updateCheckoutStepPills();
    const body = $('#checkoutBody');
    const totals = getCartTotals();

    if (state.checkoutStep === 1) {
      $('#checkoutTitle').textContent = 'Shipping & Delivery Details';
      const f = state.shippingForm;
      body.innerHTML = `
        <div class="demo-alert">
          <span>&#9888;</span>
          <span><strong>Demo Mode:</strong> Do not enter sensitive real personal or banking details. Everything stays in your browser.</span>
        </div>
        <div class="checkout-grid">
          <div class="checkout-panel">
            <h4>Customer &amp; Delivery Address</h4>
            <div class="form-grid" id="shippingFormWrap">
              <div class="form-group">
                <label for="shipName">Full Name *</label>
                <input id="shipName" type="text" placeholder="e.g. Fawwaz Ahmad" value="${escapeHtml(f.fullName)}" />
              </div>
              <div class="form-group">
                <label for="shipPhone">Phone Number *</label>
                <input id="shipPhone" type="tel" placeholder="e.g. 012-345 6789" value="${escapeHtml(f.phone)}" />
              </div>
              <div class="form-group full">
                <label for="shipEmail">Email Address (for Receipt) *</label>
                <input id="shipEmail" type="email" placeholder="e.g. fawwaz@example.com" value="${escapeHtml(f.email)}" />
              </div>
              <div class="form-group full">
                <label for="shipAddress">Street Address *</label>
                <input id="shipAddress" type="text" placeholder="No. 12, Jalan Motorsport 2/1" value="${escapeHtml(f.address)}" />
              </div>
              <div class="form-group">
                <label for="shipCity">City *</label>
                <input id="shipCity" type="text" placeholder="Shah Alam" value="${escapeHtml(f.city)}" />
              </div>
              <div class="form-group">
                <label for="shipPostcode">Postcode *</label>
                <input id="shipPostcode" type="text" placeholder="40200" value="${escapeHtml(f.postcode)}" class="mono" />
              </div>
              <div class="form-group full">
                <label for="shipState">State / Region</label>
                <select id="shipState">
                  ${['Selangor', 'Kuala Lumpur', 'Johor', 'Penang', 'Perak', 'Melaka', 'Sabah', 'Sarawak', 'Other / International'].map(s => `<option value="${s}" ${f.state === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group full">
                <label for="shipNotes">Vehicle / Order Notes (Optional)</label>
                <input id="shipNotes" type="text" placeholder="e.g. 2024 Civic Type R FL5, call before delivery" value="${escapeHtml(f.notes)}" />
              </div>
            </div>

            <h4 style="margin-top:22px;">Delivery Method</h4>
            <div class="option-list">
              ${SHIPPING_METHODS.map(m => {
                const isFree = m.freeOver !== null && totals.subtotal >= m.freeOver;
                return `
                  <label class="option-card ${state.shippingMethod === m.id ? 'active' : ''}">
                    <div class="option-left">
                      <input type="radio" name="shippingMethod" value="${m.id}" ${state.shippingMethod === m.id ? 'checked' : ''} />
                      <div>
                        <strong>${escapeHtml(m.name)}</strong>
                        <small>${escapeHtml(m.eta)}</small>
                      </div>
                    </div>
                    <span class="option-price">${m.price === 0 || isFree ? 'FREE' : formatMoney(m.price)}</span>
                  </label>
                `;
              }).join('')}
            </div>

            <div class="checkout-nav-btns">
              <button type="button" class="btn btn-ghost" data-close="checkoutModal">Back to Shop</button>
              <button type="button" class="btn btn-primary" id="toPaymentStepBtn">Continue to Payment &rarr;</button>
            </div>
          </div>

          ${renderOrderSummarySidebar()}
        </div>
      `;
      return;
    }

    if (state.checkoutStep === 2) {
      $('#checkoutTitle').textContent = 'Select Payment Method';
      body.innerHTML = `
        <div class="demo-alert">
          <span>&#128274;</span>
          <span><strong>Simulated Checkout:</strong> No real card charge or bank redirect occurs. Pick any method to complete your test order.</span>
        </div>
        <div class="checkout-grid">
          <div class="checkout-panel">
            <h4>Payment Method</h4>
            <div class="pay-tabs">
              <button type="button" class="pay-tab ${state.paymentMethod === 'card' ? 'active' : ''}" data-pay-tab="card">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                <span>Card</span>
              </button>
              <button type="button" class="pay-tab ${state.paymentMethod === 'fpx' ? 'active' : ''}" data-pay-tab="fpx">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>
                <span>FPX Bank</span>
              </button>
              <button type="button" class="pay-tab ${state.paymentMethod === 'wallet' ? 'active' : ''}" data-pay-tab="wallet">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                <span>QR / eWallet</span>
              </button>
              <button type="button" class="pay-tab ${state.paymentMethod === 'split' ? 'active' : ''}" data-pay-tab="split">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
                <span>0% / COD</span>
              </button>
            </div>

            <div id="paymentMethodBody">
              ${renderPaymentMethodBody(totals)}
            </div>

            <div class="checkout-nav-btns">
              <button type="button" class="btn btn-ghost" id="backToShippingBtn">&larr; Back</button>
              <button type="button" class="btn btn-success btn-lg" id="confirmPayBtn">
                ${state.paymentMethod === 'split' && state.splitMode === 'cod'
                  ? `Reserve Order (${formatMoney(totals.total)})`
                  : `Pay ${formatMoney(totals.total)} Now`}
              </button>
            </div>
          </div>

          ${renderOrderSummarySidebar()}
        </div>
      `;

      if (state.paymentMethod === 'wallet') {
        let secs = 299;
        state.qrTimerInterval = setInterval(() => {
          secs = Math.max(0, secs - 1);
          const m = String(Math.floor(secs / 60)).padStart(2, '0');
          const s = String(secs % 60).padStart(2, '0');
          const t = $('#qrTimer');
          if (t) t.textContent = `${m}:${s}`;
        }, 1000);
      }
      return;
    }

    // Step 3: Receipt
    const ord = state.lastOrder;
    if (!ord) return;
    $('#checkoutTitle').textContent = `Order Confirmed • ${ord.id}`;
    body.innerHTML = `
      <div class="receipt-shell">
        <div class="receipt-banner">
          <div class="receipt-check">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div style="flex:1;">
            <h3>Payment Successful — Thank You!</h3>
            <p>Your demo receipt <strong class="mono">${escapeHtml(ord.id)}</strong> has been saved to <strong>My Orders</strong>.</p>
          </div>
          <span class="badge badge-fit" style="font-size:12px;padding:6px 12px;">${escapeHtml(ord.status)}</span>
        </div>

        <div class="receipt-timeline">
          <div class="timeline-step active"><strong>1. Order Confirmed</strong>${escapeHtml(ord.date)}</div>
          <div class="timeline-step active"><strong>2. Quality Check</strong>Bench inspection &amp; serial log</div>
          <div class="timeline-step"><strong>3. Dispatched</strong>Courier / pickup handoff</div>
          <div class="timeline-step"><strong>4. Delivered</strong>Ready to install</div>
        </div>

        <div class="receipt-grid">
          <div class="receipt-info-box">
            <span>Customer &amp; Shipping</span>
            <strong>${escapeHtml(ord.shipping.fullName)}</strong><br />
            ${escapeHtml(ord.shipping.address)}<br />
            ${escapeHtml(ord.shipping.postcode)} ${escapeHtml(ord.shipping.city)}, ${escapeHtml(ord.shipping.state)}<br />
            ${escapeHtml(ord.shipping.phone)}
          </div>
          <div class="receipt-info-box">
            <span>Payment Summary</span>
            <strong>${escapeHtml(ord.paymentLabel)}</strong><br />
            Ref: <span class="mono" style="display:inline;color:#fff;font-size:11.5px;">${escapeHtml(ord.paymentRef)}</span><br />
            Email: ${escapeHtml(ord.shipping.email)}
          </div>
          <div class="receipt-info-box">
            <span>Delivery &amp; Build Stats</span>
            <strong>${escapeHtml(ord.shippingMethodName)}</strong><br />
            Est. Gain: <strong class="text-success">${ord.totals.totalHp > 0 ? `+${ord.totals.totalHp} WHP` : 'Chassis Upgrade'}</strong><br />
            Weight Delta: <strong class="mono">${ord.totals.totalWeight.toFixed(1)} kg</strong>
          </div>
        </div>

        <table class="receipt-table">
          <thead>
            <tr>
              <th>Part &amp; Configuration</th>
              <th>SKU</th>
              <th>Qty</th>
              <th>Line Total</th>
            </tr>
          </thead>
          <tbody>
            ${ord.items.map(item => `
              <tr>
                <td>
                  <strong>${escapeHtml(item.name)}</strong><br />
                  <small class="muted">${escapeHtml(item.variantLabel)}</small>
                </td>
                <td class="mono">${escapeHtml(item.sku)}</td>
                <td class="mono">${item.qty}</td>
                <td>${formatMoney(item.unitPrice * item.qty)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary-lines" style="max-width:340px;margin-left:auto;">
          <div class="summary-line"><span>Subtotal</span><strong>${formatMoney(ord.totals.subtotal)}</strong></div>
          ${ord.totals.discount > 0 ? `<div class="summary-line discount"><span>Discount</span><strong>&minus; ${formatMoney(ord.totals.discount)}</strong></div>` : ''}
          <div class="summary-line"><span>Shipping</span><strong>${ord.totals.shipping === 0 ? 'FREE' : formatMoney(ord.totals.shipping)}</strong></div>
          <div class="summary-line"><span>SST (6% Demo)</span><strong>${formatMoney(ord.totals.tax)}</strong></div>
          <div class="summary-line summary-total"><span>Total Paid</span><strong>${formatMoney(ord.totals.total)}</strong></div>
        </div>

        <div class="receipt-actions">
          <button type="button" class="btn btn-secondary" id="printReceiptBtn">&#128424; Print / Save Receipt</button>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost" id="receiptViewOrdersBtn">My Orders</button>
            <button type="button" class="btn btn-primary" data-close="checkoutModal">Continue Shopping</button>
          </div>
        </div>
      </div>
    `;
  };

  const syncShippingFormFromDom = () => {
    const map = {
      shipName: 'fullName',
      shipPhone: 'phone',
      shipEmail: 'email',
      shipAddress: 'address',
      shipCity: 'city',
      shipPostcode: 'postcode',
      shipState: 'state',
      shipNotes: 'notes'
    };
    Object.entries(map).forEach(([id, key]) => {
      const el = $(`#${id}`);
      if (el) state.shippingForm[key] = el.value.trim();
    });
    persist();
  };

  const validateShipping = () => {
    syncShippingFormFromDom();
    const required = [
      ['shipName', 'fullName'],
      ['shipPhone', 'phone'],
      ['shipEmail', 'email'],
      ['shipAddress', 'address'],
      ['shipCity', 'city'],
      ['shipPostcode', 'postcode']
    ];
    let ok = true;
    required.forEach(([id, key]) => {
      const el = $(`#${id}`);
      if (!el) return;
      const val = state.shippingForm[key];
      const bad = !val || (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val));
      el.classList.toggle('error', bad);
      if (bad) ok = false;
    });
    if (!ok) showToast('Please complete all required shipping fields', 'error');
    return ok;
  };

  const validatePayment = () => {
    if (state.paymentMethod === 'card') {
      const num = state.cardForm.number.replace(/\D/g, '');
      const name = state.cardForm.name.trim();
      const exp = state.cardForm.expiry.trim();
      const cvv = state.cardForm.cvv.replace(/\D/g, '');
      if (num.length < 13 || !name || !/^\d{2}\/\d{2}$/.test(exp) || cvv.length < 3) {
        showToast('Enter valid demo card details or click "Fill Test Card"', 'error');
        return false;
      }
    }
    return true;
  };

  const processPayment = () => {
    if (!validatePayment()) return;
    stopQrTimer();

    const overlay = $('#processingOverlay');
    const title = $('#processingTitle');
    const sub = $('#processingSub');
    const fill = $('#processingBarFill');

    overlay.classList.remove('hidden');
    fill.style.width = '20%';
    title.textContent = 'Verifying Inventory...';
    sub.textContent = 'Locking your selected performance hardware.';

    setTimeout(() => {
      fill.style.width = '62%';
      title.textContent = 'Authorizing Demo Payment...';
      sub.textContent = 'Communicating with simulated payment gateway.';
    }, 650);

    setTimeout(() => {
      fill.style.width = '100%';
      title.textContent = 'Generating Receipt...';
      sub.textContent = 'Finalizing order record.';
    }, 1350);

    setTimeout(() => {
      const totals = getCartTotals();
      const shipObj = SHIPPING_METHODS.find(m => m.id === state.shippingMethod) || SHIPPING_METHODS[0];
      const orderId = `FPS-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 90000))}`;
      const payRef = `TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

      let paymentLabel = 'Card';
      let status = 'PAID • DEMO';
      if (state.paymentMethod === 'card') {
        const last4 = state.cardForm.number.replace(/\D/g, '').slice(-4) || '4242';
        paymentLabel = `${detectCardNetwork(state.cardForm.number)} •••• ${last4}`;
      } else if (state.paymentMethod === 'fpx') {
        const bank = FPX_BANKS.find(b => b.id === state.selectedBank);
        paymentLabel = `FPX (${bank ? bank.name : 'Online Banking'})`;
      } else if (state.paymentMethod === 'wallet') {
        const w = EWALLETS.find(x => x.id === state.selectedWallet);
        paymentLabel = w ? w.name : 'E-Wallet';
      } else {
        if (state.splitMode === 'cod') {
          paymentLabel = 'Cash on Pickup (Reserved)';
          status = 'RESERVED';
        } else {
          paymentLabel = `0% Split (${state.splitMode === '6m' ? '6 Months' : '12 Months'})`;
        }
      }

      const items = state.cart.map(item => {
        const p = getProduct(item.productId);
        const v = p.variants[item.variantIdx] || p.variants[0];
        return {
          productId: p.id,
          name: p.name,
          variantLabel: v ? v.label : '',
          sku: `${p.sku}-${v ? v.skuSuffix : 'STD'}`,
          qty: item.qty,
          unitPrice: p.price + (v ? v.priceDelta : 0)
        };
      });

      const order = {
        id: orderId,
        date: new Date().toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' }),
        status,
        paymentLabel,
        paymentRef: payRef,
        shippingMethodName: shipObj.name,
        shipping: { ...state.shippingForm },
        items,
        totals
      };

      state.orders.unshift(order);
      state.lastOrder = order;
      state.cart = [];
      state.promoCode = '';
      state.checkoutStep = 3;
      persist();

      overlay.classList.add('hidden');
      updateHeaderBadges();
      renderCart();
      renderOrders();
      renderCheckout();
      showToast(`Order ${orderId} confirmed!`);
    }, 2000);
  };

  // -------- Utility Open/Close --------
  const closeDrawer = (id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    if (id === 'checkoutModal') stopQrTimer();
    const anyOpen = $$('.modal-backdrop, .drawer-backdrop').some(x => !x.classList.contains('hidden'));
    if (!anyOpen) document.body.style.overflow = '';
  };

  const openDrawer = (id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  const applyPromoCode = (raw) => {
    const code = (raw || '').trim().toUpperCase();
    if (!code) {
      state.promoCode = '';
      persist();
      renderCart();
      if (!$('#checkoutModal').classList.contains('hidden')) renderCheckout();
      return;
    }
    const promo = PROMO_CODES[code];
    if (!promo) {
      showToast('Invalid promo code. Try FAWWAZ10 or TRACK15', 'error');
      return;
    }
    const sub = state.cart.reduce((s, item) => {
      const p = getProduct(item.productId);
      if (!p) return s;
      const v = p.variants[item.variantIdx] || p.variants[0];
      return s + (p.price + (v ? v.priceDelta : 0)) * item.qty;
    }, 0);
    if (sub < promo.minSpend) {
      showToast(`${code} requires a minimum spend of ${formatMoney(promo.minSpend)}`, 'error');
      return;
    }
    state.promoCode = code;
    persist();
    renderCart();
    if (!$('#checkoutModal').classList.contains('hidden')) renderCheckout();
    showToast(`Promo ${code} applied: ${promo.label}`);
  };

  // -------- Event Delegation --------
  const bindEvents = () => {
    // Global click handler
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) {
        closeDrawer(closeBtn.dataset.close);
        return;
      }

      // Click backdrop to close
      if (e.target.classList.contains('modal-backdrop') || e.target.classList.contains('drawer-backdrop')) {
        closeDrawer(e.target.id);
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.category = catBtn.dataset.cat;
        renderCategories();
        renderProducts();
        if (catBtn.classList.contains('cat-card')) {
          $('#catalog').scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) {
        closeDrawer('wishlistDrawer');
        openProductModal(viewBtn.dataset.view);
        return;
      }

      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) {
        const id = wishBtn.dataset.wish;
        const idx = state.wishlist.indexOf(id);
        if (idx >= 0) {
          state.wishlist.splice(idx, 1);
          showToast('Removed from saved parts', 'info');
        } else {
          state.wishlist.push(id);
          showToast('Saved to garage shortlist');
        }
        persist();
        updateHeaderBadges();
        renderProducts();
        renderWishlist();
        if (state.modalProductId === id && !$('#productModal').classList.contains('hidden')) {
          renderProductModal();
        }
        return;
      }

      const compBtn = e.target.closest('[data-compare]');
      if (compBtn) {
        const id = compBtn.dataset.compare;
        const idx = state.compare.indexOf(id);
        if (idx >= 0) {
          state.compare.splice(idx, 1);
        } else if (state.compare.length >= 3) {
          showToast('Compare tray holds up to 3 parts', 'info');
          return;
        } else {
          state.compare.push(id);
        }
        renderCompareTray();
        renderProducts();
        return;
      }

      const qAdd = e.target.closest('[data-quick-add]');
      if (qAdd) {
        addToCart(qAdd.dataset.quickAdd, 0, 1);
        return;
      }

      const bundleBtn = e.target.closest('[data-add-bundle]');
      if (bundleBtn) {
        const b = BUNDLES.find(x => x.id === bundleBtn.dataset.addBundle);
        if (b) {
          b.productIds.forEach(id => addToCart(id, 0, 1, null, true));
          state.promoCode = 'FAWWAZ10';
          persist();
          renderCart();
          openDrawer('cartDrawer');
          showToast(`${b.title} added with FAWWAZ10 applied!`);
        }
        return;
      }

      // Modal Variant / Tabs / Qty
      const varBtn = e.target.closest('[data-variant]');
      if (varBtn) {
        state.modalVariantIdx = Number(varBtn.dataset.variant);
        renderProductModal();
        return;
      }

      const pmTab = e.target.closest('[data-pm-tab]');
      if (pmTab) {
        state.modalTab = pmTab.dataset.pmTab;
        renderProductModal();
        return;
      }

      if (e.target.closest('#pmQtyMinus')) {
        state.modalQty = Math.max(1, state.modalQty - 1);
        renderProductModal();
        return;
      }

      if (e.target.closest('#pmQtyPlus')) {
        const p = getProduct(state.modalProductId);
        state.modalQty = Math.min(p ? p.stock : 1, state.modalQty + 1);
        renderProductModal();
        return;
      }

      if (e.target.closest('#pmAddCartBtn')) {
        if (addToCart(state.modalProductId, state.modalVariantIdx, state.modalQty, state.modalVehicle)) {
          closeDrawer('productModal');
          openDrawer('cartDrawer');
        }
        return;
      }

      if (e.target.closest('#pmBuyNowBtn')) {
        if (addToCart(state.modalProductId, state.modalVariantIdx, state.modalQty, state.modalVehicle, true)) {
          openCheckout(1);
        }
        return;
      }

      // Cart actions
      const inc = e.target.closest('[data-cart-inc]');
      if (inc) {
        const item = state.cart[Number(inc.dataset.cartInc)];
        const p = item && getProduct(item.productId);
        if (item && p) item.qty = Math.min(p.stock, item.qty + 1);
        persist(); updateHeaderBadges(); renderCart();
        return;
      }

      const dec = e.target.closest('[data-cart-dec]');
      if (dec) {
        const idx = Number(dec.dataset.cartDec);
        const item = state.cart[idx];
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) state.cart.splice(idx, 1);
        }
        persist(); updateHeaderBadges(); renderCart();
        return;
      }

      const rem = e.target.closest('[data-cart-rem]');
      if (rem) {
        state.cart.splice(Number(rem.dataset.cartRem), 1);
        persist(); updateHeaderBadges(); renderCart();
        return;
      }

      if (e.target.closest('#applyPromoBtn')) {
        applyPromoCode($('#promoInput')?.value);
        return;
      }

      if (e.target.closest('#checkoutApplyPromoBtn')) {
        applyPromoCode($('#checkoutPromoInput')?.value);
        return;
      }

      if (e.target.closest('#proceedCheckoutBtn')) {
        openCheckout(1);
        return;
      }

      // Checkout Navigation & Payment Tabs
      if (e.target.closest('#toPaymentStepBtn')) {
        if (validateShipping()) {
          state.checkoutStep = 2;
          renderCheckout();
        }
        return;
      }

      if (e.target.closest('#backToShippingBtn')) {
        state.checkoutStep = 1;
        renderCheckout();
        return;
      }

      const payTab = e.target.closest('[data-pay-tab]');
      if (payTab) {
        state.paymentMethod = payTab.dataset.payTab;
        renderCheckout();
        return;
      }

      if (e.target.closest('#fillDemoCardBtn')) {
        state.cardForm = {
          number: '4242 4242 4242 4242',
          name: (state.shippingForm.fullName || 'FAWWAZ BIN AHMAD').toUpperCase(),
          expiry: '09/29',
          cvv: '888'
        };
        renderCheckout();
        showToast('Demo test card filled', 'info');
        return;
      }

      const fpxType = e.target.closest('[data-fpx-type]');
      if (fpxType) {
        state.fpxType = fpxType.dataset.fpxType;
        renderCheckout();
        return;
      }

      const bankBtn = e.target.closest('[data-bank]');
      if (bankBtn) {
        state.selectedBank = bankBtn.dataset.bank;
        renderCheckout();
        return;
      }

      const walletBtn = e.target.closest('[data-wallet]');
      if (walletBtn) {
        state.selectedWallet = walletBtn.dataset.wallet;
        renderCheckout();
        return;
      }

      if (e.target.closest('#confirmPayBtn')) {
        processPayment();
        return;
      }

      if (e.target.closest('#printReceiptBtn')) {
        window.print();
        return;
      }

      if (e.target.closest('#receiptViewOrdersBtn')) {
        closeDrawer('checkoutModal');
        renderOrders();
        openDrawer('ordersDrawer');
        return;
      }

      const viewOrd = e.target.closest('[data-view-order]');
      if (viewOrd) {
        const ord = state.orders[Number(viewOrd.dataset.viewOrder)];
        if (ord) {
          state.lastOrder = ord;
          state.checkoutStep = 3;
          closeDrawer('ordersDrawer');
          renderCheckout();
          openDrawer('checkoutModal');
        }
        return;
      }
    });

    // Input & Change listeners
    document.addEventListener('change', (e) => {
      if (e.target.id === 'currencySelect') {
        state.currency = e.target.value;
        persist();
        renderProducts();
        renderBundles();
        renderCart();
        renderWishlist();
        renderOrders();
        if (!$('#checkoutModal').classList.contains('hidden')) renderCheckout();
        if (!$('#productModal').classList.contains('hidden')) renderProductModal();
        showToast(`Currency set to ${state.currency}`, 'info');
      } else if (e.target.id === 'garageSelect') {
        state.vehicle = e.target.value;
        persist();
        renderProducts();
      } else if (e.target.id === 'modalVehicleSelect') {
        state.modalVehicle = e.target.value;
        renderProductModal();
      } else if (e.target.id === 'brandFilter') {
        state.brand = e.target.value;
        renderProducts();
      } else if (e.target.id === 'sortSelect') {
        state.sort = e.target.value;
        renderProducts();
      } else if (e.target.id === 'inStockOnly') {
        state.inStockOnly = e.target.checked;
        renderProducts();
      } else if (e.target.name === 'shippingMethod') {
        syncShippingFormFromDom();
        state.shippingMethod = e.target.value;
        renderCheckout();
      } else if (e.target.name === 'splitOpt') {
        state.splitMode = e.target.value;
        renderCheckout();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target.id === 'searchInput') {
        state.search = e.target.value;
        $('#clearSearchBtn').classList.toggle('hidden', !state.search);
        renderProducts();
      } else if (e.target.id === 'ccNumber') {
        const formatted = formatCardNumber(e.target.value);
        e.target.value = formatted;
        state.cardForm.number = formatted;
        const p = $('#ccNumPreview');
        if (p) p.textContent = formatted || '•••• •••• •••• ••••';
        const net = $('#ccNetPreview');
        if (net) net.textContent = detectCardNetwork(formatted);
      } else if (e.target.id === 'ccName') {
        state.cardForm.name = e.target.value;
        const p = $('#ccNamePreview');
        if (p) p.textContent = e.target.value.toUpperCase() || 'CARDHOLDER NAME';
      } else if (e.target.id === 'ccExpiry') {
        let digits = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (digits.length >= 3) digits = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        e.target.value = digits;
        state.cardForm.expiry = digits;
        const p = $('#ccExpPreview');
        if (p) p.textContent = digits || 'MM/YY';
      } else if (e.target.id === 'ccCvv') {
        state.cardForm.cvv = e.target.value.replace(/\D/g, '').slice(0, 4);
        e.target.value = state.cardForm.cvv;
      }
    });

    // Direct toolbar/header button handlers
    $('#clearSearchBtn').addEventListener('click', () => {
      state.search = '';
      $('#searchInput').value = '';
      $('#clearSearchBtn').classList.add('hidden');
      renderProducts();
    });

    const resetAllFilters = () => {
      state.category = 'all';
      state.brand = 'all';
      state.sort = 'featured';
      state.search = '';
      state.inStockOnly = false;
      $('#searchInput').value = '';
      $('#clearSearchBtn').classList.add('hidden');
      $('#brandFilter').value = 'all';
      $('#sortSelect').value = 'featured';
      $('#inStockOnly').checked = false;
      renderCategories();
      renderProducts();
    };

    $('#resetFiltersBtn').addEventListener('click', resetAllFilters);
    $('#emptyResetBtn').addEventListener('click', resetAllFilters);

    $('#openCartBtn').addEventListener('click', () => { renderCart(); openDrawer('cartDrawer'); });
    $('#openWishlistBtn').addEventListener('click', () => { renderWishlist(); openDrawer('wishlistDrawer'); });
    $('#openOrdersBtn').addEventListener('click', () => { renderOrders(); openDrawer('ordersDrawer'); });
    $('#footerOrdersBtn').addEventListener('click', () => { renderOrders(); openDrawer('ordersDrawer'); });
    $('#clearCompareBtn').addEventListener('click', () => { state.compare = []; renderCompareTray(); renderProducts(); });
    $('#openCompareBtn').addEventListener('click', openCompareModal);

    // Close modals with Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.modal-backdrop, .drawer-backdrop').forEach(el => {
          if (!el.classList.contains('hidden')) closeDrawer(el.id);
        });
      }
    });
  };

  // -------- Boot --------
  const init = () => {
    initSelects();
    renderCategories();
    renderProducts();
    renderBundles();
    renderCart();
    renderWishlist();
    renderOrders();
    updateHeaderBadges();
    renderCompareTray();
    bindEvents();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
