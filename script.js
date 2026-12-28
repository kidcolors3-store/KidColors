/* =========================================================
   Kidcolors — Cute Aesthetic Coloring Adventures
   Shared Storefront, Cart, Checkout & Integrations Script
   ========================================================= */

const KIDCOLORS_CONFIG = {
    debug: false,
    emailJsPublicKey: 'Jwwq070H1nq9eOjzD',
    emailJsService: 'service_gbcpqmd',
    emailJsTemplate: 'template_pimd8s8',
    // IMPORTANT: For full production secrecy, proxy ImgBB uploads through a serverless function (Cloudflare Worker / Netlify Function) using an environment variable.
    imgbbKey: 'b3ae5fc4c8d1784c344cfc360e37735e',
    googleSheetURL: 'https://script.google.com/macros/s/AKfycbxrJ2wF7P03ohKk53aLeFlPTadmrpmbOHZkXRRRlNqYyXgsdQtWlGJbjMhpcwbOFRs-Ew/exec',
    whatsappNumber: '923110525587',
    freeShippingThreshold: 2500,
    bundleMinQty: 2,
    bundleDiscountRate: 0.30,
    couponCode: 'KIDCOLORS10',
    couponDiscountRate: 0.10,
    maxUploadBytes: 5 * 1024 * 1024, // 5 MB
    allowedUploadTypes: ['image/jpeg', 'image/png', 'image/webp'],
    orderCooldownMs: 30000,          // 30s client-side anti-spam cooldown
    newsletterCooldownMs: 15000,     // 15s cooldown
    maxCouponAttempts: 5,
    // Origin: Main 6th Road, Rawalpindi
    originCoords: { lat: 33.6352, lng: 73.0715, label: 'Main 6th Road, Rawalpindi' },
    // Estimated Bykea / inDrive Bike fare formula for Twin Cities (RWP / ISB)
    bikeFareBase: 80,
    bikeFarePerKm: 18,
    bikeFareMin: 100,
    bikeFareMax: 550,
    // Instant local Twin-City area distance estimates (km by road from Main 6th Road, RWP)
    localAreaKm: {
        '6th road': 0.5,
        'satellite town': 1.8,
        'commercial market': 1.5,
        'chandni chowk': 2.0,
        'rehmanabad': 2.2,
        'shamsabad': 2.4,
        'murree road': 2.8,
        'faizabad': 3.5,
        'i-8': 4.8,
        'i-9': 5.8,
        'i-10': 7.5,
        'i-11': 9.0,
        'i-14': 14.5,
        'saddar': 6.0,
        'committee chowk': 4.0,
        'raja bazar': 5.2,
        'liaquat bagh': 4.5,
        'waris khan': 3.5,
        'westridge': 8.2,
        'peshawar road': 9.0,
        'chaklala': 7.0,
        'scheme 3': 8.5,
        'gulzar e quaid': 9.5,
        'gulzar-e-quaid': 9.5,
        'koral': 10.5,
        'airport': 11.5,
        'shakarparian': 8.0,
        'rawal town': 7.5,
        'blue area': 10.5,
        'g-6': 11.0,
        'g-7': 10.5,
        'g-8': 9.5,
        'g-9': 10.2,
        'g-10': 12.0,
        'g-11': 13.5,
        'g-13': 16.5,
        'f-6': 13.5,
        'f-7': 13.0,
        'f-8': 12.0,
        'f-10': 14.0,
        'f-11': 16.0,
        'e-7': 14.5,
        'e-11': 17.5,
        'h-8': 7.5,
        'h-9': 8.5,
        'h-10': 10.5,
        'h-11': 12.0,
        'bari imam': 16.0,
        'pwd': 14.5,
        'soan garden': 15.0,
        'media town': 15.5,
        'bahria town': 20.5,
        'dha': 19.0,
        'adyala': 14.5,
        'morgah': 10.5,
        'lal kurti': 7.5,
        'khanna': 7.2,
        'tramri': 12.5,
    },
    // Courier parcel fallback rates for outside Rawalpindi / Islamabad
    deliveryRates: {
        'rawalpindi': 150,
        'islamabad': 180,
        'wah cantonment': 250,
        'lahore': 250,
        'faisalabad': 250,
        'gujranwala': 250,
        'sialkot': 250,
        'gujrat': 250,
        'multan': 250,
        'sargodha': 250,
        'sahiwal': 250,
        'okara': 250,
        'bahawalpur': 250,
        'abbottabad': 250,
        'mardan': 250,
        'peshawar': 250,
        'karachi': 300,
        'hyderabad': 300,
        'sukkur': 300,
        'quetta': 300,
    },
    defaultDeliveryRate: 250,
};

// Security helpers — XSS escaping, input sanitization, safe URL check, client-side rate limiting
function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeText(str, maxLen = 160) {
    return String(str || '')
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen);
}

function sanitizeImgUrl(url, fallback = 'images/Add.jpeg') {
    const u = String(url || '').trim();
    if (/^(images\/|https:\/\/|data:image\/(png|jpeg|jpg|webp|svg\+xml);)/i.test(u)) {
        return u;
    }
    return fallback;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function isValidPhone(phone) {
    const digits = String(phone || '').replace(/[^\d]/g, '');
    return digits.length >= 10 && digits.length <= 15;
}

function getRateLimitRemaining(key, cooldownMs) {
    try {
        const last = Number(sessionStorage.getItem(key) || '0');
        const elapsed = Date.now() - last;
        return elapsed < cooldownMs ? Math.ceil((cooldownMs - elapsed) / 1000) : 0;
    } catch {
        return 0;
    }
}

function markRateLimit(key) {
    try {
        sessionStorage.setItem(key, String(Date.now()));
    } catch {}
}

function logDebug(...args) {
    if (KIDCOLORS_CONFIG.debug) console.log(...args);
}

function fallbackSVG(title, bg = '#faf4ed', fg = '#8f6b67') {
    const safe = escapeHtml(title || 'Kidcolors');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="100%" height="100%" fill="${bg}"/><rect x="180" y="250" width="240" height="200" rx="20" fill="#fffdf9" stroke="#e7dcd5" stroke-width="4"/><text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Quicksand,sans-serif" font-weight="700" font-size="26">${safe}</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// Smart two-step fallback: original local file -> fallback photo -> branded SVG
function handleImgError(imgEl, fallbackUrl, title) {
    const step = Number(imgEl.dataset.fbStep || '0');
    if (step === 0 && fallbackUrl && imgEl.src !== fallbackUrl) {
        imgEl.dataset.fbStep = '1';
        imgEl.src = fallbackUrl;
    } else {
        imgEl.onerror = null;
        imgEl.src = fallbackSVG(title);
    }
}

// Catalog — ALL 5 products with 3 real images each from Kidcolors/images/
const PRODUCTS = [
    {
        id: 'little-artists-world',
        name: 'Little Artists World',
        price: 999,
        categories: ['personalized', 'bestseller'],
        badge: 'Personalized ★',
        rating: '5.0',
        featuredLandscape: true,
        desc: "Send one photo and your child's name—we craft 40 personalized coloring pages printed on thick 100gsm bleed-proof paper. COD not available. Add 2+ books for 30% OFF!",
        images: [
            'images/Little Artists World 1.jpeg',
            'images/Little Artists World 2.jpeg',
            'images/Little Artists World 3.jpeg'
        ],
        fallbacks: [
            'images/prod1-main.png.png',
            'images/for add video.jpeg',
            'images/Add.jpeg'
        ]
    },
    {
        id: 'beautiful-vibes',
        name: 'BEAUTIFUL VIBES',
        price: 888,
        categories: ['classic', 'bestseller'],
        badge: 'Best Seller',
        rating: '4.9',
        desc: 'Cozy aesthetic vibes, peaceful rooms, and heartwarming scenes printed on thick 100gsm no-bleed paper.',
        images: [
            'images/prod1-main.png',
            'images/prod1-a.png.png',
            'images/prod1-b.png.png'
        ],
        fallbacks: [
            'images/prod1-main.png',
            'images/prod1-b.png.png',
            'images/prod1-b.png.png'
        ]
    },
    {
        id: 'fun-time',
        name: 'FUN TIME',
        price: 888,
        categories: ['classic'],
        badge: 'Popular',
        rating: '4.8',
        desc: 'Playful everyday adventures designed to spark joy, focus, and screen-free creativity for all ages.',
        images: [
            'images/prod2-main.png.png',
            'images/prod2-a.png.png',
            'images/prod2-b.png.png'
        ],
        fallbacks: [
            'images/prod2-main.png.png',
            'images/prod2-a.png.png',
            'images/prod2-b.png.png'
        ]
    },
    {
        id: 'chunky-animal',
        name: 'CHUNKY ANIMAL',
        price: 888,
        categories: ['classic', 'bestseller'],
        badge: 'Kids Favorite',
        rating: '5.0',
        desc: 'Adorable chubby animals with bold, friendly outlines—super fun for markers, crayons, and colored pencils.',
        images: [
            'images/prod3-main.png.png',
            'images/prod3-a.png.png',
            'images/prod3-b.png.png'
        ],
        fallbacks: [
            'images/prod3-main.png.png',
            'images/prod3-a.png.png',
            'images/prod3-b.png.png'
        ]
    },
    {
        id: 'yummy-zone',
        name: 'YUMMY ZONE',
        price: 888,
        categories: ['classic'],
        badge: 'Sale',
        rating: '4.9',
        desc: 'Cute cupcakes, boba drinks, donuts, and sweet treats waiting for your favorite pastel colors.',
        images: [
            'images/prod4-main.png.png',
            'images/prod4-a.png.png',
            'images/prod4-b.png.png'
        ],
        fallbacks: [
            'images/prod4-main.png.png',
            'images/prod4-a.png.png',
            'images/prod4-b.png.png'
        ]
    }
];

// Global state
let cart = [];
let selectedPayment = '';
let currentFilter = 'all';
let finalPayableAmount = 0;
let currentUniqueDecimal = null;
let currentDeliveryFee = 0;
let currentDeliveryMeta = '';
let deliveryLookupTimer = null;
let geoCache = {};
let lastGeoDistanceKm = null;
let lastGeoQuery = '';
let customBookEntries = [];
let renderedCustomQty = -1;
let uploadedPhotoUrl = 'No Photo Uploaded';
let photoUploadInProgress = false;
let appliedCoupon = '';
let lastOrderSummaryText = '';

function getCustomBookQty() {
    return cart
        .filter(i => isCustomBookName(i.name))
        .reduce((sum, i) => sum + Number(i.qty || 1), 0);
}

function syncCustomBookEntries(qty) {
    while (customBookEntries.length < qty) {
        customBookEntries.push({
            fileSelected: false,
            previewUrl: '',
            photoUrl: 'No Photo Uploaded',
            uploading: false,
            bookName: ''
        });
    }
    if (customBookEntries.length > qty) {
        customBookEntries.length = qty;
    }
}

function isAnyPhotoUploading() {
    return customBookEntries.some(e => e.uploading);
}

function syncConfirmButtonState() {
    const confirmBtn = document.getElementById('co-confirm-btn');
    if (!confirmBtn) return;
    if (isAnyPhotoUploading()) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Uploading Photo...';
        photoUploadInProgress = true;
    } else {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Order';
        photoUploadInProgress = false;
    }
}

function updateCustomBookName(idx, value) {
    if (customBookEntries[idx]) {
        customBookEntries[idx].bookName = value;
    }
}

function renderPersonalizationSlots(force = false) {
    const qty = getCustomBookQty();
    const pBox = document.getElementById('personalization-box');
    const container = document.getElementById('personalization-slots');
    const badge = document.getElementById('personalization-count-badge');

    if (pBox) pBox.classList.toggle('hidden', qty === 0);
    if (badge) {
        badge.textContent = qty === 1 ? '1 photo needed' : `${qty} photos needed`;
    }

    syncCustomBookEntries(qty);

    if (!container) return;
    if (!force && renderedCustomQty === qty) return;
    renderedCustomQty = qty;

    if (qty === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = customBookEntries.map((entry, idx) => {
        const hasPreview = Boolean(entry.previewUrl);
        const statusText = entry.uploading
            ? 'Uploading photo...'
            : (entry.photoUrl !== 'No Photo Uploaded'
                ? 'Photo uploaded'
                : (entry.fileSelected ? 'Photo selected' : ''));
        return `
        <div class="bg-white rounded-xl p-3 border border-blush-border space-y-2.5 shadow-sm">
            <div class="flex items-center justify-between gap-2">
                <p class="text-[11px] font-bold text-ink">${qty > 1 ? `Book #${idx + 1}` : 'Child Photo &amp; Name'}</p>
                <span id="co-photo-status-${idx}" class="${statusText ? '' : 'hidden'} text-[10px] font-bold text-brand">${escapeHtml(statusText)}</span>
            </div>
            <div class="flex items-center gap-2.5">
                <input type="file" id="co-photo-${idx}" accept="image/jpeg,image/png,image/webp" class="hidden" onchange="previewChildPhoto(event, ${idx})">
                <label for="co-photo-${idx}" id="co-photo-label-${idx}" class="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-cream border border-dashed border-brand/45 rounded-xl text-center text-xs font-bold text-brand hover:bg-blush hover:border-brand transition cursor-pointer">
                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <span>${entry.fileSelected ? `Change Photo #${idx + 1}` : `Upload Photo #${idx + 1}`}</span>
                </label>
                <div id="co-photo-preview-wrap-${idx}" class="${hasPreview ? '' : 'hidden'} shrink-0">
                    <img id="co-photo-preview-${idx}" src="${escapeAttr(entry.previewUrl)}" alt="Preview ${idx + 1}" class="w-11 h-11 rounded-xl object-cover border border-blush-border shadow-sm">
                </div>
            </div>
            <input type="text"
                   id="co-book-name-${idx}"
                   maxlength="60"
                   value="${escapeAttr(entry.bookName)}"
                   oninput="updateCustomBookName(${idx}, this.value)"
                   placeholder="${qty > 1 ? `Name for Book #${idx + 1} (e.g. Ayan's World)` : "Name to print on Book (e.g. Ayan's World)"}"
                   class="co-input !py-2 !text-xs">
        </div>`;
    }).join('');
}

function bikeFareFromKm(km) {
    const raw = KIDCOLORS_CONFIG.bikeFareBase + (km * KIDCOLORS_CONFIG.bikeFarePerKm);
    const rounded = Math.round(raw / 10) * 10;
    return Math.min(KIDCOLORS_CONFIG.bikeFareMax, Math.max(KIDCOLORS_CONFIG.bikeFareMin, rounded));
}

function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateLocalAreaKm(addressText) {
    const norm = String(addressText || '').toLowerCase();
    if (!norm) return null;
    for (const [area, km] of Object.entries(KIDCOLORS_CONFIG.localAreaKm)) {
        if (norm.includes(area)) return { area, km };
    }
    return null;
}

function getDeliveryEstimate(addressText, cityName, baseAfterDiscount) {
    if (baseAfterDiscount >= KIDCOLORS_CONFIG.freeShippingThreshold) {
        return { fee: 0, label: 'Delivery (Over Rs. 2,500)', display: 'FREE', isFree: true };
    }

    const cityKey = String(cityName || '').trim().toLowerCase();
    const isTwinCity = cityKey === 'rawalpindi' || cityKey === 'islamabad' || cityKey === '';
    const fullQuery = `${addressText} ${cityName}`.trim().toLowerCase();

    // 1. Live geocoded distance from Main 6th Road, Rawalpindi (if available for current query)
    if (lastGeoDistanceKm !== null && lastGeoQuery === fullQuery) {
        if (lastGeoDistanceKm <= 38) {
            const fee = bikeFareFromKm(lastGeoDistanceKm);
            return {
                fee,
                label: `Est. Rider (${lastGeoDistanceKm.toFixed(1)} km from 6th Rd)`,
                display: `+ Rs. ${fee}`,
                isFree: false
            };
        }
        const courierFee = (cityKey === 'karachi' || cityKey === 'hyderabad' || cityKey === 'sukkur' || cityKey === 'quetta') ? 300 : 250;
        return {
            fee: courierFee,
            label: `Courier (${cityName || 'Nationwide'})`,
            display: `+ Rs. ${courierFee}`,
            isFree: false
        };
    }

    // 2. Instant local Twin-City area lookup (works offline immediately!)
    if (isTwinCity) {
        const match = estimateLocalAreaKm(addressText);
        if (match) {
            const fee = bikeFareFromKm(match.km);
            return {
                fee,
                label: `Est. Rider (~${match.km} km from 6th Rd)`,
                display: `+ Rs. ${fee}`,
                isFree: false
            };
        }
    }

    // 3. Fallback by city if address hasn't matched a local area yet
    if (cityKey) {
        const fee = KIDCOLORS_CONFIG.deliveryRates[cityKey] || KIDCOLORS_CONFIG.defaultDeliveryRate;
        return {
            fee,
            label: isTwinCity ? `Delivery (${cityName} — type area)` : `Courier (${cityName})`,
            display: `+ Rs. ${fee}`,
            isFree: false
        };
    }

    return { fee: 0, label: 'Delivery (from 6th Rd, RWP)', display: 'Enter address', isFree: false };
}

// Debounced live address lookup via OpenStreetMap Nominatim (free, no API key)
function scheduleAddressDistanceLookup() {
    clearTimeout(deliveryLookupTimer);
    const addrEl = document.getElementById('co-address');
    const cityEl = document.getElementById('co-city');
    const address = addrEl ? addrEl.value.trim() : '';
    const city = cityEl ? cityEl.value.trim() : '';
    const base = getBooksFinalTotal();

    // Update immediately with instant local estimate
    updateCheckoutSummary(false);

    if (base >= KIDCOLORS_CONFIG.freeShippingThreshold || address.length < 4) return;

    const queryKey = `${address} ${city}`.trim().toLowerCase();
    if (geoCache[queryKey] !== undefined) {
        lastGeoDistanceKm = geoCache[queryKey];
        lastGeoQuery = queryKey;
        updateCheckoutSummary(false);
        return;
    }

    deliveryLookupTimer = setTimeout(() => {
        const q = encodeURIComponent(`${address}${city ? ', ' + city : ''}, Pakistan`);
        fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&q=${q}`, {
            headers: { 'Accept': 'application/json' }
        })
        .then(res => res.json())
        .then(results => {
            if (Array.isArray(results) && results.length > 0) {
                const lat = parseFloat(results[0].lat);
                const lng = parseFloat(results[0].lon);
                const straightKm = haversineKm(
                    KIDCOLORS_CONFIG.originCoords.lat,
                    KIDCOLORS_CONFIG.originCoords.lng,
                    lat, lng
                );
                const roadKm = Math.max(0.5, straightKm * 1.3);
                geoCache[queryKey] = roadKm;
                lastGeoDistanceKm = roadKm;
                lastGeoQuery = queryKey;
                updateCheckoutSummary(false);
            }
        })
        .catch(() => {
            // Silent fallback to instant local area / city rates
        });
    }, 650);
}

// EmailJS Init (safe when offline or script absent)
function initEmailJS() {
    if (typeof emailjs !== 'undefined' && emailjs && typeof emailjs.init === 'function') {
        try {
            emailjs.init(KIDCOLORS_CONFIG.emailJsPublicKey);
        } catch (err) {
            logDebug('EmailJS init warning:', err);
        }
    }
}

// Persistent cart helpers (compatible with original myCart / cartTotal keys)
// Syncs prices from PRODUCTS so stale cached prices (e.g. Rs. 1000/1800) always update to Rs. 888/999
function loadCart() {
    try {
        const raw = localStorage.getItem('myCart');
        const parsed = raw ? JSON.parse(raw) : [];
        cart = Array.isArray(parsed) ? parsed.map(item => {
            const matched = getProductByName(item.name);
            return {
                name: matched ? matched.name : item.name,
                price: matched ? matched.price : (Number(item.price) || 888),
                image: (matched && matched.images[0]) || item.image || getProductFallback(item.name),
                fallback: (matched && matched.fallbacks[0]) || item.fallback || getProductFallback(item.name),
                qty: Number(item.qty || item.quantity) || 1
            };
        }) : [];
    } catch {
        cart = [];
    }
}

function saveCart() {
    localStorage.setItem('myCart', JSON.stringify(cart));
    localStorage.setItem('cartTotal', String(getBooksFinalTotal()));
}

function getTotalCartQty() {
    return cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
}

function getCartSubtotal() {
    return cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.qty || 1)), 0);
}

// Auto 30% bundle discount when cart has 2 or more coloring books (any combination)
function getBundleDiscountAmount() {
    const qty = getTotalCartQty();
    const subtotal = getCartSubtotal();
    if (qty >= KIDCOLORS_CONFIG.bundleMinQty && subtotal > 0) {
        const discounted = Math.round(subtotal * (1 - KIDCOLORS_CONFIG.bundleDiscountRate));
        return Math.max(0, subtotal - discounted);
    }
    return 0;
}

function getAfterBundleTotal() {
    return Math.max(0, getCartSubtotal() - getBundleDiscountAmount());
}

function getDiscountAmount() {
    if (appliedCoupon === KIDCOLORS_CONFIG.couponCode) {
        return Math.round(getAfterBundleTotal() * KIDCOLORS_CONFIG.couponDiscountRate);
    }
    return 0;
}

function getBooksFinalTotal() {
    return Math.max(0, getAfterBundleTotal() - getDiscountAmount());
}

function isCustomBookName(name) {
    return String(name || '').toLowerCase().includes('little artist');
}

function getProductByName(name) {
    return PRODUCTS.find(p => p.name.toLowerCase() === String(name || '').toLowerCase());
}

function getProductFallback(name) {
    const p = getProductByName(name);
    return p ? p.fallbacks[0] : 'images/for add video.jpeg';
}

function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/'/g, '&#39;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

// Render product grid
// - Mobile: Little Artists World = full-width landscape card, other 4 = compact 2-col cards
// - PC: BIG spacious 2-col grid (Little Artists World spans full width as landscape hero card)
function renderProducts(list = PRODUCTS) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    if (!list.length) {
        grid.innerHTML = `<p class="col-span-full text-center font-bold text-muted py-12">No coloring books found matching your search.</p>`;
        return;
    }

    grid.innerHTML = list.map((p, idx) => {
        const thumbs = p.images.map((src, i) => `
            <button type="button"
                    onclick="swapThumb('prod-img-${idx}', '${escapeAttr(src)}', '${escapeAttr(p.fallbacks[i])}', '${escapeAttr(p.name)}', this)"
                    class="${p.featuredLandscape ? 'w-8 h-8 sm:w-12 sm:h-12' : 'w-6 h-6 sm:w-12 sm:h-12'} rounded-lg sm:rounded-xl overflow-hidden border-2 ${i === 0 ? 'border-brand' : 'border-transparent'} hover:border-brand transition cursor-pointer bg-cream shrink-0"
                    aria-label="${escapeAttr(p.name)} view ${i + 1}">
                <img src="${src}"
                     onerror="handleImgError(this, '${escapeAttr(p.fallbacks[i])}', '${escapeAttr(p.name)}')"
                     alt=""
                     class="w-full h-full object-cover">
            </button>
        `).join('');

        // Horizontal LANDSCAPE card for Little Artists World (clean steady card, no wobble)
        if (p.featuredLandscape) {
            return `
            <article style="animation-delay: ${idx * 70}ms;" class="product-card card-enter-3d col-span-2 bg-white rounded-2xl sm:rounded-[2rem] p-2.5 sm:p-5 lg:p-6 border-2 border-blush-border shadow-sm grid grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center">
                <div class="col-span-5 sm:col-span-5 relative rounded-xl sm:rounded-2xl overflow-hidden bg-cream aspect-[4/4.2] sm:aspect-[4/4]">
                    <img id="prod-img-${idx}"
                         src="${p.images[0]}"
                         onerror="handleImgError(this, '${escapeAttr(p.fallbacks[0])}', '${escapeAttr(p.name)}')"
                         alt="${escapeAttr(p.name)}"
                         class="card-main-img w-full h-full object-cover transition duration-500">
                    <span class="badge-glow absolute top-1.5 left-1.5 sm:top-3 sm:left-3 bg-white/95 text-brand text-[8px] sm:text-xs font-bold px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-sm leading-tight">${p.badge}</span>
                </div>
                <div class="col-span-7 sm:col-span-7 flex flex-col justify-center space-y-1.5 sm:space-y-3 text-left pr-1">
                    <h3 class="font-display text-sm sm:text-2xl lg:text-3xl text-ink leading-tight">${p.name}</h3>
                    <div class="flex items-center gap-1 text-amber-400 text-[10px] sm:text-sm">
                        ★★★★★ <span class="text-muted font-bold">(${p.rating})</span>
                    </div>
                    <p class="hidden sm:block text-sm lg:text-base text-muted font-semibold leading-relaxed">${p.desc}</p>
                    <div class="flex items-center gap-1.5 sm:gap-2.5 pt-0.5">${thumbs}</div>
                    <p class="font-display text-base sm:text-2xl text-brand">Rs. ${p.price.toLocaleString()}</p>
                    <div class="flex items-center gap-2 pt-0.5">
                        <button type="button"
                                onclick="addToCart('${escapeAttr(p.name)}', this)"
                                class="btn-3d flex-1 bg-brand hover:bg-brand-dark text-white font-bold text-[11px] sm:text-base py-2 sm:py-3.5 px-3 sm:px-6 rounded-full shadow-md shadow-brand/15 cursor-pointer whitespace-nowrap">
                            Add to Cart
                        </button>
                        <button type="button"
                                onclick="openQuickView('${escapeAttr(p.name)}')"
                                class="bg-cream hover:bg-blush text-ink border border-blush-border text-[10px] sm:text-sm font-bold py-2 sm:py-3.5 px-2.5 sm:px-5 rounded-full transition cursor-pointer whitespace-nowrap shrink-0">
                            View
                        </button>
                    </div>
                </div>
            </article>`;
        }

        // Classic products — shorter compact 2-col on mobile, BIG steady cards on PC
        return `
        <article style="animation-delay: ${idx * 85}ms;" class="product-card card-enter-3d bg-white rounded-2xl sm:rounded-[2rem] p-2 sm:p-5 lg:p-6 border-2 border-blush-border shadow-sm flex flex-col">
            <div class="relative rounded-xl sm:rounded-2xl overflow-hidden bg-cream aspect-square mb-2 sm:mb-4">
                <img id="prod-img-${idx}"
                     src="${p.images[0]}"
                     onerror="handleImgError(this, '${escapeAttr(p.fallbacks[0])}', '${escapeAttr(p.name)}')"
                     alt="${escapeAttr(p.name)}"
                     class="card-main-img w-full h-full object-cover transition duration-500">
                <span class="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 bg-white/95 text-brand text-[9px] sm:text-xs font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-sm leading-tight">${p.badge}</span>
                <button type="button"
                        onclick="openQuickView('${escapeAttr(p.name)}')"
                        class="absolute bottom-1.5 right-1.5 sm:bottom-3 sm:right-3 bg-white/95 hover:bg-brand hover:text-white text-ink text-[9px] sm:text-xs font-bold px-2 sm:px-3.5 py-0.5 sm:py-1.5 rounded-full shadow transition cursor-pointer">
                    Quick View
                </button>
            </div>
            <div class="flex items-center justify-center gap-1 sm:gap-2.5 mb-1.5 sm:mb-3">${thumbs}</div>
            <h3 class="font-display text-[12px] sm:text-xl lg:text-2xl text-ink text-center leading-tight line-clamp-2 min-h-[1.85rem] sm:min-h-0 flex items-center justify-center">${p.name}</h3>
            <div class="flex items-center justify-center gap-0.5 sm:gap-1 text-amber-400 text-[9px] sm:text-xs my-0.5 sm:my-1.5">
                ★★★★★ <span class="text-muted font-bold">(${p.rating})</span>
            </div>
            <p class="font-display text-sm sm:text-xl text-brand text-center mb-2 sm:mb-4">Rs. ${p.price.toLocaleString()}</p>
            <button type="button"
                    onclick="addToCart('${escapeAttr(p.name)}', this)"
                    class="btn-3d mt-auto w-full bg-brand hover:bg-brand-dark text-white font-bold text-[10px] sm:text-base py-1.5 sm:py-3.5 rounded-full shadow-md shadow-brand/15 cursor-pointer whitespace-nowrap">
                Add to Cart
            </button>
        </article>`;
    }).join('');
}

function swapThumb(imgId, src, fallback, title, btn) {
    const el = document.getElementById(imgId);
    if (el) {
        el.dataset.fbStep = '0';
        el.onerror = function () { handleImgError(el, fallback, title); };
        el.src = src;
    }
    if (btn && btn.parentElement) {
        btn.parentElement.querySelectorAll('button').forEach(b => {
            b.classList.remove('border-brand');
            b.classList.add('border-transparent');
        });
        btn.classList.remove('border-transparent');
        btn.classList.add('border-brand');
    }
}

function filterProducts(cat, btn) {
    currentFilter = cat;
    document.querySelectorAll('.filter-btn').forEach(b => {
        b.className = 'filter-btn bg-white text-ink border border-blush-border hover:border-brand font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full transition cursor-pointer';
    });
    if (btn) {
        btn.className = 'filter-btn bg-brand text-white font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full shadow-sm transition cursor-pointer';
    }
    const filtered = cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.categories.includes(cat));
    renderProducts(filtered);
}

function handleSearch(q) {
    const term = String(q || '').trim().toLowerCase();
    const filtered = PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term)
    );
    renderProducts(filtered);
    if (term) {
        const shopEl = document.getElementById('shop');
        if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function toggleSearch() {
    const panel = document.getElementById('search-panel');
    if (!panel) return;
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
        const input = document.getElementById('search-input');
        if (input) input.focus();
    }
}

let isMobileMenuOpen = false;

function positionCircleBurst() {
    const btn = document.getElementById('hamburger-3d-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    document.documentElement.style.setProperty('--burst-left', `${cx}px`);
    document.documentElement.style.setProperty('--burst-top', `${cy}px`);
}

function toggleMobileNav() {
    if (isMobileMenuOpen) {
        closeMobileNav();
    } else {
        openMobileNav();
    }
}

function openMobileNav() {
    positionCircleBurst();
    isMobileMenuOpen = true;
    document.body.classList.add('menu-open');
    const btn = document.getElementById('hamburger-3d-btn');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    const searchPanel = document.getElementById('search-panel');
    if (searchPanel && !searchPanel.classList.contains('hidden')) {
        searchPanel.classList.add('hidden');
    }
}

function closeMobileNav() {
    isMobileMenuOpen = false;
    document.body.classList.remove('menu-open');
    const btn = document.getElementById('hamburger-3d-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

// Quick View Modal
function openQuickView(name) {
    const p = getProductByName(name);
    const modal = document.getElementById('quickview-modal');
    if (!p || !modal) return;

    const img = document.getElementById('qv-img');
    if (img) {
        img.dataset.fbStep = '0';
        img.onerror = function () { handleImgError(img, p.fallbacks[0], p.name); };
        img.src = p.images[0];
        img.className = p.fit === 'contain'
            ? `w-full max-h-64 sm:max-h-none aspect-[4/3] sm:aspect-[4/5] object-contain p-2 rounded-2xl sm:rounded-3xl ${p.imgBg || 'bg-cream'} border border-blush-border`
            : 'w-full max-h-64 sm:max-h-none aspect-[4/3] sm:aspect-[4/5] object-cover rounded-2xl sm:rounded-3xl bg-cream border border-blush-border';
    }
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('qv-badge', p.badge);
    set('qv-title', p.name);
    set('qv-rating', `(${p.rating})`);
    set('qv-price', `Rs. ${p.price.toLocaleString()}`);
    set('qv-desc', p.desc);

    const btn = document.getElementById('qv-btn');
    if (btn) {
        btn.onclick = () => {
            addToCart(p.name, document.getElementById('qv-img'));
            closeQuickView();
        };
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeQuickView() {
    const modal = document.getElementById('quickview-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// Smooth Fly-to-Bag Animation (clones product image & flies it to header Bag icon)
function flyToBag(sourceEl, imgSrc) {
    const bagTarget = document.getElementById('header-bag-btn') || document.getElementById('cart-badge');
    if (!bagTarget) return;

    const startRect = sourceEl
        ? sourceEl.getBoundingClientRect()
        : { left: window.innerWidth / 2 - 40, top: window.innerHeight / 2 - 40, width: 80, height: 80 };
    const endRect = bagTarget.getBoundingClientRect();

    const size = Math.min(82, Math.max(54, startRect.width * 0.65));
    const flyImg = document.createElement('img');
    flyImg.src = imgSrc || 'images/favicon.png.png';
    flyImg.className = 'fly-to-bag-img';
    flyImg.style.width = `${size}px`;
    flyImg.style.height = `${size}px`;
    flyImg.style.left = `${startRect.left + startRect.width / 2 - size / 2}px`;
    flyImg.style.top = `${startRect.top + startRect.height / 2 - size / 2}px`;
    flyImg.style.opacity = '1';
    flyImg.style.transform = 'translate(0px, 0px) scale(1) rotate(0deg)';
    document.body.appendChild(flyImg);

    const deltaX = (endRect.left + endRect.width / 2) - (startRect.left + startRect.width / 2);
    const deltaY = (endRect.top + endRect.height / 2) - (startRect.top + startRect.height / 2);

    // Force layout before animating
    void flyImg.offsetWidth;

    requestAnimationFrame(() => {
        flyImg.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.22) rotate(12deg)`;
        flyImg.style.opacity = '0.25';
    });

    setTimeout(() => {
        flyImg.remove();
        bagTarget.classList.remove('bag-bounce');
        void bagTarget.offsetWidth;
        bagTarget.classList.add('bag-bounce');
    }, 680);
}

// ==================== SMART 1-BOOK UPSELL POPUP (30% OFF DEAL) ====================
function openUpsellModal(addedProductName) {
    const modal = document.getElementById('upsell-modal');
    if (!modal) return false;

    const added = getProductByName(addedProductName) || (cart[0] && getProductByName(cart[0].name));
    const addedLabel = document.getElementById('upsell-added-name');
    if (addedLabel && added) addedLabel.textContent = added.name;

    // Reset picker to closed state first (so user sees the 2 clean buttons immediately)
    const pickerWrap = document.getElementById('upsell-books-wrap');
    const toggleBtn = document.getElementById('upsell-add-more-btn');
    if (pickerWrap) pickerWrap.classList.add('hidden');
    if (toggleBtn) toggleBtn.classList.remove('hidden');

    // Populate the other 4 books for 1-tap add
    const grid = document.getElementById('upsell-books-grid');
    if (grid) {
        const others = added
            ? PRODUCTS.filter(p => p.name.toLowerCase() !== added.name.toLowerCase())
            : PRODUCTS.slice(0, 4);

        grid.innerHTML = others.slice(0, 4).map(p => {
            const previewTotal = Math.round(((added ? added.price : 888) + p.price) * (1 - KIDCOLORS_CONFIG.bundleDiscountRate));
            return `
            <button type="button"
                    onclick="addSecondBookFromUpsell('${escapeAttr(p.name)}')"
                    class="flex items-center gap-2.5 p-2 rounded-2xl bg-cream hover:bg-blush border border-blush-border hover:border-brand text-left transition active:scale-95 cursor-pointer w-full">
                <img src="${p.images[0]}"
                     onerror="handleImgError(this, '${escapeAttr(p.fallbacks[0])}', '${escapeAttr(p.name)}')"
                     alt="${escapeAttr(p.name)}"
                     class="w-12 h-12 rounded-xl object-cover bg-white shrink-0 border border-blush-border">
                <div class="flex-1 min-w-0">
                    <p class="font-display text-[11px] sm:text-xs text-ink truncate">${p.name}</p>
                    <p class="text-[10px] font-bold text-brand">2 for Rs. ${previewTotal.toLocaleString()}</p>
                </div>
                <span class="bg-brand text-white text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0">+ Add</span>
            </button>`;
        }).join('');
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    return true;
}

function showUpsellBooks() {
    const pickerWrap = document.getElementById('upsell-books-wrap');
    const toggleBtn = document.getElementById('upsell-add-more-btn');
    if (pickerWrap) pickerWrap.classList.remove('hidden');
    if (toggleBtn) toggleBtn.classList.add('hidden');
}

function closeUpsellModal() {
    const modal = document.getElementById('upsell-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function continueWithOneBook() {
    closeUpsellModal();
    if (document.getElementById('cart-drawer')) {
        openCart();
    } else {
        window.location.href = 'cart.html';
    }
}

function addSecondBookFromUpsell(name) {
    closeUpsellModal();
    addToCart(name, null, true);
    const finalTotal = getBooksFinalTotal();
    showToast(`30% OFF unlocked. Total: Rs. ${finalTotal.toLocaleString()}`);
    if (document.getElementById('cart-drawer')) {
        setTimeout(() => openCart(), 250);
    } else {
        window.location.href = 'cart.html';
    }
}

// Cart Management
function addToCart(name, triggerEl, fromUpsell = false) {
    const p = getProductByName(name);
    if (!p) return;

    const existing = cart.find(i => i.name.toLowerCase() === p.name.toLowerCase());
    if (existing) {
        existing.qty = (Number(existing.qty) || 1) + 1;
        existing.price = p.price;
    } else {
        cart.push({
            name: p.name,
            price: p.price,
            image: p.images[0],
            fallback: p.fallbacks[0],
            qty: 1
        });
    }

    // Pick best visual element to fly from
    let sourceEl = null;
    if (triggerEl && typeof triggerEl.closest === 'function') {
        const card = triggerEl.closest('article');
        sourceEl = (card && card.querySelector('img')) || triggerEl;
    }

    if (!fromUpsell) {
        flyToBag(sourceEl, p.images[0]);
    }

    saveCart();
    updateCartUI();

    const totalQty = getTotalCartQty();

    // When user adds their FIRST book (total qty === 1), show the cute 30% OFF upsell popup!
    if (!fromUpsell && totalQty === 1 && document.getElementById('upsell-modal')) {
        setTimeout(() => openUpsellModal(p.name), 260);
        return;
    }

    if (!fromUpsell) {
        if (totalQty >= KIDCOLORS_CONFIG.bundleMinQty) {
            showToast(`Added "${p.name}" — 30% OFF applied.`);
        } else {
            showToast(`Added "${p.name}" to bag.`);
        }
        // Desktop opens drawer gently; mobile stays smooth with fly-to-bag animation
        if (document.getElementById('cart-drawer')) {
            if (window.innerWidth >= 1024) {
                setTimeout(() => openCart(), 480);
            }
        } else if (window.innerWidth >= 1024) {
            setTimeout(() => { window.location.href = 'cart.html'; }, 550);
        }
    }
}

function updateQty(idx, delta) {
    const item = cart[idx];
    if (!item) return;
    item.qty = Math.max(1, (item.qty || 1) + delta);
    saveCart();
    updateCartUI();
}

function removeCartItem(idx) {
    cart.splice(idx, 1);
    saveCart();
    updateCartUI();
}

function updateCartUI() {
    const count = getTotalCartQty();
    document.querySelectorAll('#cart-badge, .cart-count-badge').forEach(badge => {
        badge.textContent = count;
        badge.classList.remove('badge-pop');
        void badge.offsetWidth;
        badge.classList.add('badge-pop');
    });

    const finalBooksTotal = getBooksFinalTotal();
    const hasBundle = count >= KIDCOLORS_CONFIG.bundleMinQty && getBundleDiscountAmount() > 0;

    // Customer sees the clean final price (auto 30% off already calculated in background!)
    document.querySelectorAll('#cart-subtotal, #cart-page-subtotal').forEach(el => {
        el.textContent = `Rs. ${finalBooksTotal.toLocaleString()}`;
    });

    // Show cute status pill in cart drawer & cart page
    document.querySelectorAll('.cart-bundle-status').forEach(el => {
        if (count === 0) {
            el.classList.add('hidden');
        } else if (hasBundle) {
            el.textContent = '30% OFF applied to your order.';
            el.className = 'cart-bundle-status text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-1.5 px-2.5 text-center';
        } else {
            el.textContent = 'Add 1 more book for 30% OFF';
            el.className = 'cart-bundle-status text-[10px] sm:text-xs font-bold text-brand bg-blush border border-blush-border rounded-xl py-1.5 px-2.5 text-center cursor-pointer';
            el.onclick = () => {
                if (document.getElementById('upsell-modal')) {
                    closeCart();
                    openUpsellModal(cart[0] && cart[0].name);
                    showUpsellBooks();
                } else {
                    window.location.href = 'index.html#shop';
                }
            };
        }
    });

    const pct = Math.min(100, (finalBooksTotal / KIDCOLORS_CONFIG.freeShippingThreshold) * 100);
    const bar = document.getElementById('shipping-bar');
    if (bar) bar.style.width = `${pct}%`;

    const shipText = document.getElementById('shipping-text');
    if (shipText) {
        shipText.textContent = finalBooksTotal >= KIDCOLORS_CONFIG.freeShippingThreshold
            ? 'Free delivery across Pakistan unlocked.'
            : `Add Rs. ${(KIDCOLORS_CONFIG.freeShippingThreshold - finalBooksTotal).toLocaleString()} more for free delivery.`;
    }

    const listContainers = [
        document.getElementById('cart-items'),
        document.getElementById('cart-page-items')
    ].filter(Boolean);

    listContainers.forEach(list => {
        if (!cart.length) {
            list.innerHTML = `
                <div class="text-center py-12 space-y-2">
                    <p class="font-display text-base text-ink">Your bag is empty</p>
                    <p class="text-xs font-semibold text-muted/80">Explore our coloring books to start.</p>
                </div>`;
            return;
        }
        list.innerHTML = cart.map((item, idx) => {
            const safeName = escapeHtml(item.name);
            const safeImg = sanitizeImgUrl(item.image, 'images/Add.jpeg');
            const fb = sanitizeImgUrl(item.fallback || getProductFallback(item.name), 'images/Add.jpeg');
            const safeQty = Math.max(1, Math.min(99, parseInt(item.qty, 10) || 1));
            return `
            <div class="flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 bg-cream rounded-2xl border border-blush-border">
                <img src="${escapeAttr(safeImg)}"
                     data-fb="${escapeAttr(fb)}"
                     data-title="${escapeAttr(item.name)}"
                     onerror="handleImgError(this, this.dataset.fb, this.dataset.title)"
                     alt="${escapeAttr(item.name)}"
                     class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover bg-white shrink-0 border border-blush-border">
                <div class="flex-1 min-w-0">
                    <h4 class="font-display text-[11px] sm:text-xs text-ink truncate">${safeName}</h4>
                    <p class="text-[10px] sm:text-[11px] font-bold text-brand">Rs. ${Number(item.price).toLocaleString()}</p>
                    <div class="flex items-center gap-1.5 mt-1 bg-white border border-blush-border w-fit px-2 py-0.5 rounded-full">
                        <button type="button" onclick="updateQty(${idx}, -1)" class="text-brand font-bold cursor-pointer px-0.5 text-xs">−</button>
                        <span class="text-[10px] sm:text-xs font-bold">${safeQty}</span>
                        <button type="button" onclick="updateQty(${idx}, 1)" class="text-brand font-bold cursor-pointer px-0.5 text-xs">+</button>
                    </div>
                </div>
                <button type="button" onclick="removeCartItem(${idx})" class="text-red-400 hover:text-red-600 font-bold text-lg sm:text-xl px-1 cursor-pointer shrink-0" aria-label="Remove item">×</button>
            </div>`;
        }).join('');
    });
}

function openCart() {
    const backdrop = document.getElementById('cart-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop) backdrop.classList.remove('hidden');
    if (drawer) drawer.classList.remove('translate-x-full');
}

function closeCart() {
    const backdrop = document.getElementById('cart-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop) backdrop.classList.add('hidden');
    if (drawer) drawer.classList.add('translate-x-full');
}

// Checkout Calculation & Setup (total - 30% bundle off + address distance delivery from Main 6th Road, RWP!)
function updateCheckoutSummary(regenerateDecimal = false) {
    const subtotal = getCartSubtotal();
    const bundleDiscount = getBundleDiscountAmount();
    const couponDiscount = getDiscountAmount();
    const base = getBooksFinalTotal();

    const addrEl = document.getElementById('co-address');
    const cityEl = document.getElementById('co-city');
    const addressText = addrEl ? addrEl.value.trim() : '';
    const selectedCity = cityEl ? cityEl.value.trim() : '';

    const estimate = getDeliveryEstimate(addressText, selectedCity, base);
    currentDeliveryFee = estimate.fee;
    currentDeliveryMeta = estimate.label;

    if (regenerateDecimal || currentUniqueDecimal === null) {
        currentUniqueDecimal = (Math.random() * 0.98 + 0.01).toFixed(2);
    }

    const totalBeforeDecimal = base + currentDeliveryFee;
    finalPayableAmount = (totalBeforeDecimal + parseFloat(currentUniqueDecimal)).toFixed(2);

    const payableEl = document.getElementById('co-payable');
    if (payableEl) {
        payableEl.textContent = `Rs. ${finalPayableAmount}`;
    }

    const subEl = document.getElementById('co-subtotal-val');
    if (subEl) subEl.textContent = `Rs. ${subtotal.toLocaleString()}`;

    const bundleRow = document.getElementById('co-bundle-row');
    const bundleVal = document.getElementById('co-bundle-val');
    if (bundleRow && bundleVal) {
        if (bundleDiscount > 0) {
            bundleRow.classList.remove('hidden');
            bundleVal.textContent = `− Rs. ${bundleDiscount.toLocaleString()}`;
        } else {
            bundleRow.classList.add('hidden');
        }
    }

    const delLabel = document.getElementById('co-delivery-label');
    const delVal = document.getElementById('co-delivery-val');
    if (delLabel && delVal) {
        delLabel.textContent = estimate.label;
        delVal.textContent = estimate.display;
        delVal.className = estimate.isFree
            ? 'font-bold text-emerald-700'
            : (estimate.fee > 0 ? 'font-bold text-ink' : 'font-bold text-brand');
    }

    const discountLine = document.getElementById('co-discount-note');
    if (discountLine) {
        if (couponDiscount > 0) {
            discountLine.textContent = `Coupon ${appliedCoupon}: −Rs. ${couponDiscount.toLocaleString()}`;
            discountLine.classList.remove('hidden');
        } else {
            discountLine.classList.add('hidden');
        }
    }

    const customQty = getCustomBookQty();
    const hasCustom = customQty > 0;
    const codBtn = document.getElementById('co-cod-btn');
    const codNote = document.getElementById('cod-note');

    renderPersonalizationSlots(false);
    if (codBtn) {
        if (hasCustom) {
            codBtn.disabled = true;
            codBtn.classList.add('opacity-45', 'grayscale', 'cursor-not-allowed');
            codBtn.classList.remove('payment-active');
            const codLabel = codBtn.querySelector('.cod-label');
            if (codLabel) codLabel.textContent = 'COD (N/A)';
            else codBtn.textContent = 'COD (N/A)';
            if (selectedPayment === 'COD') selectedPayment = '';
        } else {
            codBtn.disabled = false;
            codBtn.classList.remove('opacity-45', 'grayscale', 'cursor-not-allowed');
            const codLabel = codBtn.querySelector('.cod-label');
            if (codLabel) codLabel.textContent = 'COD';
            else codBtn.textContent = 'COD';
        }
    }
    if (codNote) codNote.classList.toggle('hidden', !hasCustom);
}

let failedCouponAttempts = 0;

function applyCouponCode() {
    const input = document.getElementById('co-coupon');
    if (!input) return;
    if (failedCouponAttempts >= KIDCOLORS_CONFIG.maxCouponAttempts) {
        showToast('Too many invalid attempts. Try again later.');
        return;
    }
    const code = input.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
    if (!code) {
        showToast('Enter a coupon code first.');
        return;
    }
    if (code === KIDCOLORS_CONFIG.couponCode) {
        appliedCoupon = code;
        failedCouponAttempts = 0;
        updateCheckoutSummary();
        showToast('Coupon applied.');
    } else {
        appliedCoupon = '';
        failedCouponAttempts += 1;
        updateCheckoutSummary();
        showToast('Invalid coupon code.');
    }
}

function openCheckout() {
    if (!cart.length) {
        showToast('Add a coloring book first.');
        return;
    }
    closeCart();

    const modal = document.getElementById('checkout-modal');
    if (!modal) {
        window.location.href = 'checkout.html';
        return;
    }
    updateCheckoutSummary(true);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeCheckout() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// Photo preview + real ImgBB upload per book slot with strict MIME & 5MB size validation
function previewChildPhoto(event, idx = 0) {
    const inputEl = event.target;
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;

    if (!KIDCOLORS_CONFIG.allowedUploadTypes.includes(file.type)) {
        inputEl.value = '';
        showToast('Only JPG, PNG, or WEBP photos are allowed.');
        return;
    }
    if (file.size > KIDCOLORS_CONFIG.maxUploadBytes) {
        inputEl.value = '';
        showToast('Photo must be smaller than 5 MB.');
        return;
    }

    syncCustomBookEntries(getCustomBookQty());
    const entry = customBookEntries[idx];
    if (!entry) return;

    entry.fileSelected = true;
    entry.uploading = true;
    entry.photoUrl = 'No Photo Uploaded';

    const labelEl = document.getElementById(`co-photo-label-${idx}`);
    if (labelEl) {
        const span = labelEl.querySelector('span');
        if (span) span.textContent = `Change Photo #${idx + 1}`;
        else labelEl.textContent = `Change Photo #${idx + 1}`;
    }

    const reader = new FileReader();
    reader.onload = () => {
        entry.previewUrl = sanitizeImgUrl(reader.result, '');
        const preview = document.getElementById(`co-photo-preview-${idx}`);
        const wrap = document.getElementById(`co-photo-preview-wrap-${idx}`);
        if (preview && entry.previewUrl) preview.src = entry.previewUrl;
        if (wrap && entry.previewUrl) wrap.classList.remove('hidden');
    };
    reader.readAsDataURL(file);

    const statusEl = document.getElementById(`co-photo-status-${idx}`);
    if (statusEl) {
        statusEl.textContent = `Uploading Photo #${idx + 1}...`;
        statusEl.className = 'text-[10px] font-bold text-brand text-center';
    }
    syncConfirmButtonState();

    const formData = new FormData();
    formData.append('image', file);

    fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(KIDCOLORS_CONFIG.imgbbKey)}`, {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data && data.success && data.data && data.data.url && /^https:\/\//i.test(data.data.url)) {
            entry.photoUrl = data.data.url;
            if (statusEl) statusEl.textContent = `Photo #${idx + 1} uploaded.`;
            showToast(`Photo #${idx + 1} uploaded.`);
        } else {
            if (statusEl) statusEl.textContent = `Photo #${idx + 1} selected (cloud upload skipped).`;
        }
    })
    .catch(() => {
        if (statusEl) statusEl.textContent = `Photo #${idx + 1} selected locally (send via WhatsApp if offline).`;
    })
    .finally(() => {
        entry.uploading = false;
        syncConfirmButtonState();
    });
}

// Payment selection modals
function openPayModal(btn, title, num, name) {
    selectedPayment = title;
    document.querySelectorAll('.pay-opt').forEach(b => b.classList.remove('payment-active'));
    if (btn) btn.classList.add('payment-active');

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('pm-title', title);
    set('pm-num', num);
    set('pm-name', name);

    const tidWrap = document.getElementById('tid-wrap');
    if (tidWrap) tidWrap.classList.remove('hidden');

    const m = document.getElementById('pay-modal');
    if (m) {
        m.classList.remove('hidden');
        m.classList.add('flex');
    }
}

function closePayModal() {
    const m = document.getElementById('pay-modal');
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function selectCOD(btn) {
    if (btn && btn.disabled) return;
    selectedPayment = 'COD';
    document.querySelectorAll('.pay-opt').forEach(b => b.classList.remove('payment-active'));
    if (btn) btn.classList.add('payment-active');
    const tidWrap = document.getElementById('tid-wrap');
    if (tidWrap) tidWrap.classList.add('hidden');
}

// Clipboard helpers
function fallbackCopy(val) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(val).catch(() => legacyCopy(val));
    }
    legacyCopy(val);
    return Promise.resolve();
}

function legacyCopy(val) {
    const ta = document.createElement('textarea');
    ta.value = val;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
}

function copyText(srcId, btnId, origLabel) {
    const src = document.getElementById(srcId);
    const btn = document.getElementById(btnId);
    if (!src) return;
    fallbackCopy(src.textContent.trim()).then(() => {
        if (btn) btn.textContent = 'Copied';
        showToast('Account ID copied.');
        // Immediately hide the payment popup right after copying
        setTimeout(() => {
            closePayModal();
            if (btn) btn.textContent = origLabel;
        }, 180);
    });
}

function copyCoupon() {
    fallbackCopy(KIDCOLORS_CONFIG.couponCode).then(() => {
        showToast('Coupon copied.');
    });
}

// Google Sheet submission (preserved from original script.js)
function sendDataToGoogleSheet(orderData) {
    const params = new URLSearchParams();
    params.append('order_id', orderData.orderNo);
    params.append('name', orderData.name);
    params.append('whatsapp', orderData.whatsapp);
    params.append('address', orderData.address);
    params.append('payment_method', orderData.paymentMethod);
    params.append('total', orderData.total);
    params.append('items', orderData.product_details);

    return fetch(KIDCOLORS_CONFIG.googleSheetURL, {
        method: 'POST',
        mode: 'no-cors',
        body: params
    }).catch(err => logDebug('Sheet logging warning:', err));
}

// Place order (sanitized inputs + honeypot + rate limit + validations + EmailJS + Google Sheets)
async function placeOrder() {
    if (!cart.length) {
        showToast('Your bag is empty.');
        return;
    }

    // Anti-bot honeypot check
    const hp = document.getElementById('co-website');
    if (hp && hp.value.trim() !== '') {
        return;
    }

    // Client-side rate limiting against spam clicks
    const waitSec = getRateLimitRemaining('kc_last_order', KIDCOLORS_CONFIG.orderCooldownMs);
    if (waitSec > 0) {
        showToast(`Please wait ${waitSec}s before placing another order.`);
        return;
    }

    if (photoUploadInProgress || isAnyPhotoUploading()) {
        showToast('Please wait for all photos to finish uploading.');
        return;
    }

    const val = (id, max = 160) => {
        const el = document.getElementById(id);
        return el ? sanitizeText(el.value, max) : '';
    };

    const name = val('co-name', 80);
    const emailRaw = val('co-email', 120);
    const whatsappRaw = val('co-whatsapp', 20);
    const address = val('co-address', 240);
    const city = val('co-city', 60);
    const country = val('co-country', 60) || 'Pakistan';
    const tid = val('co-tid', 32).replace(/[^A-Za-z0-9-]/g, '');

    if (emailRaw && !isValidEmail(emailRaw)) {
        showToast('Please enter a valid email address.');
        return;
    }
    if (whatsappRaw && !isValidPhone(whatsappRaw)) {
        showToast('Please enter a valid WhatsApp number.');
        return;
    }

    const email = emailRaw || 'N/A';
    const whatsapp = whatsappRaw || 'N/A';

    const customQty = getCustomBookQty();
    const hasCustom = customQty > 0;
    syncCustomBookEntries(customQty);

    if (!name || !address || !city) {
        showToast('Please enter Name, Address and City.');
        return;
    }

    // Validate ALL photo & name slots (1 photo + 1 name per Little Artists World book!)
    if (hasCustom) {
        for (let i = 0; i < customQty; i++) {
            const entry = customBookEntries[i];
            const nameInput = document.getElementById(`co-book-name-${i}`);
            if (nameInput) entry.bookName = sanitizeText(nameInput.value, 60);

            if (!entry.fileSelected) {
                showToast(customQty > 1 ? `Please upload Photo #${i + 1} for Little Artists World.` : 'Please upload a photo for Little Artists World.');
                return;
            }
            if (!entry.bookName) {
                showToast(customQty > 1 ? `Please enter the name for Book #${i + 1}.` : 'Please enter the name to print on the book.');
                if (nameInput) nameInput.focus();
                return;
            }
        }
    }

    const bookName = !hasCustom
        ? 'Not Provided'
        : (customQty === 1
            ? customBookEntries[0].bookName
            : customBookEntries.map((e, i) => `Book ${i + 1}: ${e.bookName}`).join(' | '));

    const combinedPhotoLinks = !hasCustom
        ? 'No Photo Uploaded'
        : (customQty === 1
            ? customBookEntries[0].photoUrl
            : customBookEntries.map((e, i) => `Book ${i + 1}: ${e.photoUrl}`).join(' | '));

    if (!selectedPayment) {
        showToast('Please select a payment method.');
        return;
    }

    if (selectedPayment !== 'COD' && tid.length < 11) {
        showToast('Please enter a valid 11-digit TID.');
        return;
    }

    const confirmBtn = document.getElementById('co-confirm-btn');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Placing Order...';
    }

    // Guarantee exact latest final payable amount (subtotal - 30% bundle off - coupon + delivery + verification decimal)
    updateCheckoutSummary(false);

    const subtotal = getCartSubtotal();
    const bundleDiscount = getBundleDiscountAmount();
    const couponDiscount = getDiscountAmount();
    const orderNo = 'KC-' + Math.floor(Date.now() / 1000);
    const productDetailsText = cart.map(i => `${sanitizeText(i.name, 60)} (x${Math.max(1, parseInt(i.qty, 10) || 1)})`).join(' | ');
    const deliveryText = currentDeliveryFee === 0 ? 'FREE' : `Rs. ${currentDeliveryFee}`;

    const detailsParts = [productDetailsText];
    if (bundleDiscount > 0) detailsParts.push(`30% Bundle OFF: -Rs. ${bundleDiscount}`);
    if (couponDiscount > 0) detailsParts.push(`Coupon (${appliedCoupon}): -Rs. ${couponDiscount}`);
    detailsParts.push(`Delivery: ${deliveryText}`);

    const orderParams = {
        orderNo,
        name,
        whatsapp,
        email,
        address: `${address}, ${city}, ${country}`,
        product_details: detailsParts.join(' | '),
        bookName,
        photoLink: combinedPhotoLinks,
        paymentMethod: selectedPayment,
        tid: tid || 'N/A',
        subtotal: `Rs. ${subtotal}`,
        discount: bundleDiscount + couponDiscount > 0 ? `-Rs. ${bundleDiscount + couponDiscount}` : 'Rs. 0',
        delivery_fee: deliveryText,
        total: `Rs. ${finalPayableAmount}`
    };

    lastOrderSummaryText = [
        `Assalam-o-Alaikum Kidcolors!`,
        `Order ID: ${orderNo}`,
        `Name: ${name}`,
        `Items: ${productDetailsText}`,
        hasCustom ? `Book Name: ${bookName}` : null,
        bundleDiscount > 0 ? `Bundle Discount (30% OFF): -Rs. ${bundleDiscount}` : null,
        couponDiscount > 0 ? `Coupon (${appliedCoupon}): -Rs. ${couponDiscount}` : null,
        `Delivery (${city}): ${deliveryText}`,
        `Final Payable: Rs. ${finalPayableAmount}`,
        `Payment: ${selectedPayment}${tid ? ` (TID: ${tid})` : ''}`,
        `Address: ${address}, ${city}, ${country}`
    ].filter(Boolean).join('\n');

    markRateLimit('kc_last_order');

    let delivered = false;
    try {
        if (typeof emailjs !== 'undefined' && emailjs && typeof emailjs.send === 'function') {
            await emailjs.send(
                KIDCOLORS_CONFIG.emailJsService,
                KIDCOLORS_CONFIG.emailJsTemplate,
                orderParams
            );
            delivered = true;
        }
    } catch (err) {
        logDebug('EmailJS send warning:', err);
    }

    // Also send to Google Sheet (fire-and-forget)
    sendDataToGoogleSheet(orderParams);

    if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Order';
    }

    const orderIdEl = document.getElementById('success-order-id');
    if (orderIdEl) orderIdEl.textContent = `Order ID: ${orderNo}`;

    const waBtn = document.getElementById('success-wa-btn');
    if (waBtn) {
        waBtn.href = `https://wa.me/${KIDCOLORS_CONFIG.whatsappNumber}?text=${encodeURIComponent(lastOrderSummaryText)}`;
    }

    closeCheckout();
    const sm = document.getElementById('success-modal');
    if (sm) {
        sm.classList.remove('hidden');
        sm.classList.add('flex');
    }

    if (!delivered) {
        showToast('Order saved. Tap WhatsApp below to confirm faster.');
    }
}

function finishOrder() {
    const sm = document.getElementById('success-modal');
    if (sm) {
        sm.classList.add('hidden');
        sm.classList.remove('flex');
    }
    cart = [];
    selectedPayment = '';
    appliedCoupon = '';
    customBookEntries = [];
    renderedCustomQty = -1;
    uploadedPhotoUrl = 'No Photo Uploaded';
    photoUploadInProgress = false;
    saveCart();
    updateCartUI();

    if (window.location.pathname.toLowerCase().endsWith('checkout.html')) {
        window.location.href = 'index.html';
    }
}

// FAQ Accordion
function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    if (!item) return;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
}

// Newsletter Signup (honeypot + email check + rate limit)
function subscribeNewsletter(e) {
    e.preventDefault();
    const hp = document.getElementById('newsletter-website');
    if (hp && hp.value.trim() !== '') return;

    const emailInput = document.getElementById('newsletter-email');
    const email = emailInput ? sanitizeText(emailInput.value, 120) : '';
    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address.');
        return;
    }

    const waitSec = getRateLimitRemaining('kc_last_newsletter', KIDCOLORS_CONFIG.newsletterCooldownMs);
    if (waitSec > 0) {
        showToast(`Please wait ${waitSec}s before trying again.`);
        return;
    }

    markRateLimit('kc_last_newsletter');
    e.target.reset();
    showToast('Welcome to Kidcolors. You are on the list.');
}

// Toast Notification (clean text, no emojis)
let toastTimeout;
function showToast(msg) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    if (!toast || !msgEl) return;
    msgEl.textContent = sanitizeText(msg, 140);
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.add('hidden'), 2000);
}

// Close modals & mobile popup menu on Escape key or tap anywhere outside
function bindGlobalUX() {
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeMobileNav();
            closeUpsellModal();
            closeQuickView();
            closePayModal();
            closeCheckout();
            closeCart();
        }
    });

    // Tap anywhere outside the popup card & hamburger button closes the menu
    document.addEventListener('click', e => {
        if (!isMobileMenuOpen) return;
        const card = document.querySelector('#mobile-nav .glass-popup-card');
        const btn = document.getElementById('hamburger-3d-btn');
        if ((card && card.contains(e.target)) || (btn && btn.contains(e.target))) {
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        closeMobileNav();
    }, true);

    window.addEventListener('resize', () => {
        if (isMobileMenuOpen) {
            if (window.innerWidth >= 1024) {
                closeMobileNav();
            } else {
                positionCircleBurst();
            }
        }
    });

    ['quickview-modal', 'checkout-modal', 'pay-modal', 'upsell-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('click', e => {
            if (e.target === el) {
                if (id === 'quickview-modal') closeQuickView();
                if (id === 'checkout-modal') closeCheckout();
                if (id === 'pay-modal') closePayModal();
                if (id === 'upsell-modal') continueWithOneBook();
            }
        });
    });
}

// Scroll Reveal Observer (supports .reveal and .reveal-3d)
function initScrollReveal() {
    const items = document.querySelectorAll('.reveal, .reveal-3d');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('visible'));
        return;
    }
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });
    items.forEach(el => observer.observe(el));
}

// Subtle Scroll Parallax for Ambient Orbs
function initParallax() {
    const orbs = document.querySelectorAll('[data-parallax]');
    if (!orbs.length) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY || 0;
            orbs.forEach(el => {
                const speed = parseFloat(el.dataset.parallax || '0.12');
                el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
            });
            ticking = false;
        });
    }, { passive: true });
}

// Branded Loading Screen (Preloader)
function initPreloader() {
    const preloader = document.getElementById('site-preloader');
    if (!preloader) return;
    let hidden = false;
    const hide = () => {
        if (hidden) return;
        hidden = true;
        preloader.classList.add('preloader-hide');
        setTimeout(() => preloader.remove(), 600);
    };
    window.addEventListener('load', () => setTimeout(hide, 950));
    // Hard safety fallback so it never stays stuck
    setTimeout(hide, 2100);
}

// Boot on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initEmailJS();
    loadCart();
    renderProducts();
    updateCartUI();
    initScrollReveal();
    initParallax();
    bindGlobalUX();

    const addrInput = document.getElementById('co-address');
    if (addrInput) {
        addrInput.addEventListener('input', scheduleAddressDistanceLookup);
    }

    const citySelect = document.getElementById('co-city');
    if (citySelect) {
        citySelect.addEventListener('change', scheduleAddressDistanceLookup);
    }

    // If on standalone checkout.html page, initialize payable summary immediately
    if (document.getElementById('checkout-page-form')) {
        updateCheckoutSummary(true);
    }
});
