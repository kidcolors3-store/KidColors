/* =========================================================
   Kidcolors — Cute Aesthetic Coloring Adventures
   Shared Storefront, Cart, Checkout & Integrations Script
   ========================================================= */

const KIDCOLORS_CONFIG = {
    emailJsPublicKey: 'Jwwq070H1nq9eOjzD',
    emailJsService: 'service_gbcpqmd',
    emailJsTemplate: 'template_pimd8s8',
    imgbbKey: 'b3ae5fc4c8d1784c344cfc360e37735e',
    googleSheetURL: 'https://script.google.com/macros/s/AKfycbxrJ2wF7P03ohKk53aLeFlPTadmrpmbOHZkXRRRlNqYyXgsdQtWlGJbjMhpcwbOFRs-Ew/exec',
    whatsappNumber: '923110525587',
    freeShippingThreshold: 2500,
    couponCode: 'KIDCOLORS10',
    couponDiscountRate: 0.10,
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

function fallbackSVG(title, bg = '#fcf5ee', fg = '#a68686') {
    const safe = String(title || 'Kidcolors')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="100%" height="100%" fill="${bg}"/><circle cx="300" cy="310" r="95" fill="#fff5f5"/><text x="50%" y="43%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Quicksand,sans-serif" font-weight="700" font-size="68">🎨</text><text x="50%" y="59%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Quicksand,sans-serif" font-weight="700" font-size="30">${safe}</text></svg>`;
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
        price: 1800,
        categories: ['personalized', 'bestseller'],
        badge: 'Personalized ★',
        rating: '5.0',
        featuredLandscape: true,
        desc: "Send one photo and your child's name—we craft 40 personalized coloring pages printed on thick 100gsm bleed-proof paper. COD not available; qty limit 1 per order.",
        images: [
            'images/Little Artists World 1.jpeg',
            'images/Little Artists World 2.jpeg',
            'images/Little Artists World 3.jpeg'
        ],
        fallbacks: [
            'images/prod1-main.png.png',
            'images/about.png.png',
            'images/hero.png.png'
        ]
    },
    {
        id: 'beautiful-vibes',
        name: 'BEAUTIFUL VIBES',
        price: 1000,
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
        price: 1000,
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
        price: 1000,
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
        price: 1000,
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
let uploadedPhotoUrl = 'No Photo Uploaded';
let photoUploadInProgress = false;
let appliedCoupon = '';
let lastOrderSummaryText = '';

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
        return { fee: 0, label: 'Delivery (Over Rs. 2,500)', display: 'FREE 🎉', isFree: true };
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
    const subtotal = getCartSubtotal();
    const base = Math.max(0, subtotal - getDiscountAmount());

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
            console.warn('EmailJS init warning:', err);
        }
    }
}

// Persistent cart helpers (compatible with original myCart / cartTotal keys)
function loadCart() {
    try {
        const raw = localStorage.getItem('myCart');
        const parsed = raw ? JSON.parse(raw) : [];
        cart = Array.isArray(parsed) ? parsed.map(item => ({
            name: item.name,
            price: Number(item.price) || 1000,
            image: item.image || getProductFallback(item.name),
            fallback: item.fallback || getProductFallback(item.name),
            qty: Number(item.qty || item.quantity) || 1
        })) : [];
    } catch {
        cart = [];
    }
}

function saveCart() {
    localStorage.setItem('myCart', JSON.stringify(cart));
    const subtotal = getCartSubtotal();
    localStorage.setItem('cartTotal', String(subtotal));
}

function getCartSubtotal() {
    return cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.qty || 1)), 0);
}

function getDiscountAmount() {
    if (appliedCoupon === KIDCOLORS_CONFIG.couponCode) {
        return Math.round(getCartSubtotal() * KIDCOLORS_CONFIG.couponDiscountRate);
    }
    return 0;
}

function isCustomBookName(name) {
    return String(name || '').toLowerCase().includes('little artist');
}

function getProductByName(name) {
    return PRODUCTS.find(p => p.name.toLowerCase() === String(name || '').toLowerCase());
}

function getProductFallback(name) {
    const p = getProductByName(name);
    return p ? p.fallbacks[0] : 'images/about.png.png';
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
                            Add to Cart 🛒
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
                Add to Cart 🛒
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

// Cart Management
function addToCart(name, triggerEl) {
    const p = getProductByName(name);
    if (!p) return;

    const existing = cart.find(i => i.name.toLowerCase() === p.name.toLowerCase());
    if (existing) {
        if (isCustomBookName(p.name) && existing.qty >= 1) {
            showToast('Little Artists World is limited to 1 per order!', '⚠️');
            if (window.innerWidth >= 1024) openCart();
            return;
        }
        existing.qty += 1;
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

    flyToBag(sourceEl, p.images[0]);

    saveCart();
    updateCartUI();
    showToast(`Added "${p.name}" to bag!`, '🛒');

    // Mobile: DO NOT pop open the cart drawer — smooth fly animation into Bag icon instead!
    // Desktop: open drawer gently after flight lands
    if (document.getElementById('cart-drawer')) {
        if (window.innerWidth >= 1024) {
            setTimeout(() => openCart(), 480);
        }
    } else if (window.innerWidth >= 1024) {
        setTimeout(() => { window.location.href = 'cart.html'; }, 550);
    }
}

function updateQty(idx, delta) {
    const item = cart[idx];
    if (!item) return;
    if (isCustomBookName(item.name) && delta > 0) {
        showToast('Limit is 1 Little Artists World per order!', '⚠️');
        return;
    }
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
    const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
    document.querySelectorAll('#cart-badge, .cart-count-badge').forEach(badge => {
        badge.textContent = count;
        badge.classList.remove('badge-pop');
        void badge.offsetWidth;
        badge.classList.add('badge-pop');
    });

    const subtotal = getCartSubtotal();
    document.querySelectorAll('#cart-subtotal, #cart-page-subtotal').forEach(el => {
        el.textContent = `Rs. ${subtotal.toLocaleString()}`;
    });

    const pct = Math.min(100, (subtotal / KIDCOLORS_CONFIG.freeShippingThreshold) * 100);
    const bar = document.getElementById('shipping-bar');
    if (bar) bar.style.width = `${pct}%`;

    const shipText = document.getElementById('shipping-text');
    if (shipText) {
        shipText.textContent = subtotal >= KIDCOLORS_CONFIG.freeShippingThreshold
            ? 'Yay! You unlocked FREE delivery across Pakistan! 🎉'
            : `Add Rs. ${(KIDCOLORS_CONFIG.freeShippingThreshold - subtotal).toLocaleString()} more for FREE delivery!`;
    }

    const listContainers = [
        document.getElementById('cart-items'),
        document.getElementById('cart-page-items')
    ].filter(Boolean);

    listContainers.forEach(list => {
        if (!cart.length) {
            list.innerHTML = `
                <div class="text-center py-14 space-y-2">
                    <span class="text-5xl block">🛍️</span>
                    <p class="font-bold text-muted">Your bag is empty!</p>
                    <p class="text-xs font-semibold text-muted/80">Explore our cute coloring books to start.</p>
                </div>`;
            return;
        }
        list.innerHTML = cart.map((item, idx) => {
            const fb = item.fallback || getProductFallback(item.name);
            return `
            <div class="flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 bg-cream rounded-2xl border border-blush-border">
                <img src="${item.image}"
                     onerror="handleImgError(this, '${escapeAttr(fb)}', '${escapeAttr(item.name)}')"
                     alt="${escapeAttr(item.name)}"
                     class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover bg-white shrink-0 border border-blush-border">
                <div class="flex-1 min-w-0">
                    <h4 class="font-display text-[11px] sm:text-xs text-ink truncate">${item.name}</h4>
                    <p class="text-[10px] sm:text-[11px] font-bold text-brand">Rs. ${Number(item.price).toLocaleString()}</p>
                    <div class="flex items-center gap-1.5 mt-1 bg-white border border-blush-border w-fit px-2 py-0.5 rounded-full">
                        <button type="button" onclick="updateQty(${idx}, -1)" class="text-brand font-bold cursor-pointer px-0.5 text-xs">−</button>
                        <span class="text-[10px] sm:text-xs font-bold">${item.qty || 1}</span>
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

// Checkout Calculation & Setup (includes address distance delivery from Main 6th Road, RWP!)
function updateCheckoutSummary(regenerateDecimal = false) {
    const subtotal = getCartSubtotal();
    const discount = getDiscountAmount();
    const base = Math.max(0, subtotal - discount);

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
        if (discount > 0) {
            discountLine.textContent = `Coupon ${appliedCoupon}: −Rs. ${discount.toLocaleString()} 🎉`;
            discountLine.classList.remove('hidden');
        } else {
            discountLine.classList.add('hidden');
        }
    }

    const hasCustom = cart.some(i => isCustomBookName(i.name));
    const pBox = document.getElementById('personalization-box');
    const codBtn = document.getElementById('co-cod-btn');
    const codNote = document.getElementById('cod-note');

    if (pBox) pBox.classList.toggle('hidden', !hasCustom);
    if (codBtn) {
        if (hasCustom) {
            codBtn.disabled = true;
            codBtn.classList.add('opacity-45', 'grayscale', 'cursor-not-allowed');
            codBtn.classList.remove('payment-active');
            codBtn.textContent = '🚚 COD (N/A)';
            if (selectedPayment === 'COD') selectedPayment = '';
        } else {
            codBtn.disabled = false;
            codBtn.classList.remove('opacity-45', 'grayscale', 'cursor-not-allowed');
            codBtn.textContent = '🚚 COD';
        }
    }
    if (codNote) codNote.classList.toggle('hidden', !hasCustom);
}

function applyCouponCode() {
    const input = document.getElementById('co-coupon');
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (!code) {
        showToast('Enter a coupon code first!', '🎟️');
        return;
    }
    if (code === KIDCOLORS_CONFIG.couponCode) {
        appliedCoupon = code;
        updateCheckoutSummary();
        showToast('10% Off with KIDCOLORS10 applied! 🎉', '✅');
    } else {
        appliedCoupon = '';
        updateCheckoutSummary();
        showToast('Invalid coupon code.', '⚠️');
    }
}

function openCheckout() {
    if (!cart.length) {
        showToast('Add a coloring book first!', '🛍️');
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

// Photo preview + real ImgBB upload (preserved from original Kidcolors site)
function previewChildPhoto(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const preview = document.getElementById('co-photo-preview');
        const wrap = document.getElementById('co-photo-preview-wrap');
        if (preview) preview.src = reader.result;
        if (wrap) wrap.classList.remove('hidden');
    };
    reader.readAsDataURL(file);

    const statusEl = document.getElementById('co-photo-status');
    const confirmBtn = document.getElementById('co-confirm-btn');
    photoUploadInProgress = true;
    uploadedPhotoUrl = 'No Photo Uploaded';
    if (statusEl) {
        statusEl.textContent = 'Uploading photo... 📷';
        statusEl.className = 'text-[11px] font-bold text-brand mt-2 text-center';
    }
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Uploading Photo... 📷';
    }

    const formData = new FormData();
    formData.append('image', file);

    fetch(`https://api.imgbb.com/1/upload?key=${KIDCOLORS_CONFIG.imgbbKey}`, {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data && data.success && data.data && data.data.url) {
            uploadedPhotoUrl = data.data.url;
            if (statusEl) statusEl.textContent = 'Photo uploaded & ready! ✅';
            showToast('Photo uploaded successfully!', '📷');
        } else {
            if (statusEl) statusEl.textContent = 'Photo selected (cloud upload skipped).';
        }
    })
    .catch(() => {
        if (statusEl) statusEl.textContent = 'Photo selected locally (send via WhatsApp if offline).';
    })
    .finally(() => {
        photoUploadInProgress = false;
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Confirm Order ✨';
        }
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
        if (btn) btn.textContent = 'Copied! ✅';
        showToast('Account ID copied! ✅', '📋');
        // Immediately hide the payment popup right after copying
        setTimeout(() => {
            closePayModal();
            if (btn) btn.textContent = origLabel;
        }, 180);
    });
}

function copyCoupon() {
    fallbackCopy(KIDCOLORS_CONFIG.couponCode).then(() => {
        showToast(`Coupon ${KIDCOLORS_CONFIG.couponCode} copied!`, '🎟️');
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
    }).catch(err => console.warn('Sheet logging warning:', err));
}

// Place order (validations + EmailJS + Google Sheets + Success Popup)
async function placeOrder() {
    if (!cart.length) {
        showToast('Your bag is empty!', '🛍️');
        return;
    }

    if (photoUploadInProgress) {
        showToast('Please wait for photo upload to finish!', '⏳');
        return;
    }

    const val = id => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    };

    const name = val('co-name');
    const email = val('co-email') || 'N/A';
    const whatsapp = val('co-whatsapp') || 'N/A';
    const address = val('co-address');
    const city = val('co-city');
    const country = val('co-country') || 'Pakistan';
    const tid = val('co-tid');
    const bookName = val('co-book-name') || 'Not Provided';

    const hasCustom = cart.some(i => isCustomBookName(i.name));
    const totalCustomQty = cart
        .filter(i => isCustomBookName(i.name))
        .reduce((sum, i) => sum + (i.qty || 1), 0);

    if (!name || !address || !city) {
        showToast('Please enter Name, Address & City!', '⚠️');
        return;
    }

    if (totalCustomQty > 1) {
        showToast("Please order 'Little Artists World' 1 per order!", '⚠️');
        return;
    }

    if (hasCustom) {
        const photoInput = document.getElementById('co-photo');
        if (!photoInput || !photoInput.files || !photoInput.files.length) {
            showToast('Please upload a photo for Little Artists World!', '📷');
            return;
        }
        if (bookName === 'Not Provided' || !bookName) {
            showToast('Please enter the name to print on the book!', '📖');
            return;
        }
    }

    if (!selectedPayment) {
        showToast('Please select a payment method!', '💳');
        return;
    }

    if (selectedPayment !== 'COD' && tid.length < 11) {
        showToast('Please enter a valid 11-digit TID!', '❌');
        return;
    }

    const confirmBtn = document.getElementById('co-confirm-btn');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Placing Order... ⏳';
    }

    const orderNo = 'KC-' + Math.floor(Date.now() / 1000);
    const productDetailsText = cart.map(i => `${i.name} (x${i.qty || 1})`).join(' | ');
    const deliveryText = currentDeliveryFee === 0 ? 'FREE' : `Rs. ${currentDeliveryFee}`;
    const orderParams = {
        orderNo,
        name,
        whatsapp,
        email,
        address: `${address}, ${city}, ${country}`,
        product_details: `${productDetailsText} | Delivery: ${deliveryText}`,
        bookName,
        photoLink: uploadedPhotoUrl,
        paymentMethod: selectedPayment,
        tid: tid || 'N/A',
        total: `Rs. ${finalPayableAmount}`
    };

    lastOrderSummaryText = [
        `Assalam-o-Alaikum Kidcolors!`,
        `Order ID: ${orderNo}`,
        `Name: ${name}`,
        `Items: ${productDetailsText}`,
        hasCustom ? `Book Name: ${bookName}` : null,
        `Delivery (${city}): ${deliveryText}`,
        `Total: Rs. ${finalPayableAmount}`,
        `Payment: ${selectedPayment}${tid ? ` (TID: ${tid})` : ''}`,
        `Address: ${address}, ${city}, ${country}`
    ].filter(Boolean).join('\n');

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
        console.warn('EmailJS send warning:', err);
    }

    // Also send to Google Sheet (fire-and-forget)
    sendDataToGoogleSheet(orderParams);

    if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Order ✨';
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
        showToast('Order saved! Please tap WhatsApp below to confirm faster.', '💬');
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
    uploadedPhotoUrl = 'No Photo Uploaded';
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

// Newsletter Signup
function subscribeNewsletter(e) {
    e.preventDefault();
    e.target.reset();
    showToast(`Welcome to Kidcolors VIP Club! Use ${KIDCOLORS_CONFIG.couponCode} 🎉`, '💌');
}

// Toast Notification
let toastTimeout;
function showToast(msg, icon = '✅') {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const iconEl = document.getElementById('toast-icon');
    if (!toast || !msgEl) return;
    msgEl.textContent = msg;
    if (iconEl) iconEl.textContent = icon;
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.add('hidden'), 1800);
}

// Close modals & mobile popup menu on Escape key or tap anywhere outside
function bindGlobalUX() {
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeMobileNav();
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

    ['quickview-modal', 'checkout-modal', 'pay-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('click', e => {
            if (e.target === el) {
                if (id === 'quickview-modal') closeQuickView();
                if (id === 'checkout-modal') closeCheckout();
                if (id === 'pay-modal') closePayModal();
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

// Interactive 3D Perspective Tilt + Dynamic Glare Sheen
function initTilt3D() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer) return; // keep touch scrolling buttery smooth on mobile

    document.querySelectorAll('[data-tilt-3d]').forEach(card => {
        if (card.dataset.tiltBound === '1') return;
        card.dataset.tiltBound = '1';

        if (!card.querySelector('.tilt-glare')) {
            const glare = document.createElement('div');
            glare.className = 'tilt-glare';
            card.appendChild(glare);
        }
        const glare = card.querySelector('.tilt-glare');

        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const rotY = (px - 0.5) * 14; // max +/- 7deg
            const rotX = (0.5 - py) * 12; // max +/- 6deg
            card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px) scale(1.015)`;
            if (glare) {
                glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 62%)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
        });
    });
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
