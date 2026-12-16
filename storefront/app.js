'use strict';

const main = document.querySelector('main');
const tray = document.querySelector('#compare-tray');
const status = document.querySelector('#status');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const budgetOptions = [20, 35, 50, 75, 100];
const dimensions = { category: 'Clothing type', size: 'Size', style: 'Style', color: 'Color', material: 'Material', brand: 'Brand', retailer: 'Retailer' };
const icons = {
  search: '<circle cx="10.7" cy="10.7" r="6.2"/><path d="m15.2 15.2 4.3 4.3"/>',
  heart: '<path d="M20.4 9c0 4.3-8.4 9.2-8.4 9.2S3.6 13.3 3.6 9a4.3 4.3 0 0 1 8.4-1.4A4.3 4.3 0 0 1 20.4 9Z"/>',
  compare: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
  tag: '<path d="M3 4h8l10 10-7 7L4 11Z"/><circle cx="8" cy="8" r="1"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8m-10 11a2 2 0 0 0 4 0"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  sparkle: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
};

function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function webUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function read(key, kind) {
  try {
    const value = JSON.parse(localStorage.getItem(`tsy:${key}`));
    if (kind === 'array') return Array.isArray(value) ? value : [];
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return kind === 'array' ? [] : {};
  }
}

function write(key, value) {
  try {
    localStorage.setItem(`tsy:${key}`, JSON.stringify(value));
  } catch {
    status.textContent = 'Storage is unavailable. Changes will last until this page is closed.';
  }
}

function amount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function recent(date, days = 7) {
  const age = Date.now() - Date.parse(date);
  return age >= 0 && age <= days * 86400000;
}

function isPublished(offer) {
  return offer.kind === 'retailer' && offer.permissionStatus === 'public_display'
    && offer.currency === 'USD' && offer.sizes.length > 0 && offer.availability === 'available'
    && recent(offer.availabilityCheckedAt, 1) && recent(offer.priceCheckedAt)
    && amount(offer.price) && webUrl(offer.url) && webUrl(offer.source?.url)
    && offer.linkStatus === 'ok' && recent(offer.linkCheckedAt);
}

const catalog = [...sampleCatalog, ...retailerCatalog.filter(isPublished)];
const byId = new Map(catalog.map((offer) => [offer.id, offer]));
const compactShop = matchMedia('(max-width: 48rem)');
let saved = read('saved', 'array').filter((id) => byId.has(id));
let tracking = read('tracking', 'object');
let compared = read('compared', 'array').filter((id) => byId.has(id)).slice(0, 3);
let lastShopPath = '#shop';

function picture(name, alt = '', extra = '') {
  return name
    ? `<img src="storefront/assets/${escapeHtml(name)}.webp" alt="${escapeHtml(alt)}" ${extra}>`
    : '<span class="image-placeholder">Image unavailable</span>';
}

function money(value, fallback = 'Unavailable') {
  return amount(value) ? currency.format(value / 100) : fallback;
}

function shipping(offer) {
  const verified = offer.kind === 'sample' || (recent(offer.shippingCheckedAt) && offer.shippingCurrency === offer.currency && offer.shippingStatus === 'known');
  return verified && offer.shippingDestination && amount(offer.shipping) ? offer.shipping : null;
}

function total(offer) {
  return amount(offer.price) && amount(shipping(offer)) ? offer.price + shipping(offer) : null;
}

function sameComparableMarket(a, b) {
  return a.kind === b.kind && a.currency === b.currency;
}

function verifiedSale(offer) {
  const checked = Date.parse(offer.saleCheckedAt);
  const deadline = offer.saleEndsAt ? Date.parse(offer.saleEndsAt) : checked + 86400000;
  return offer.kind === 'retailer' && recent(offer.saleCheckedAt) && deadline > Date.now() && webUrl(offer.saleSource)
    && amount(offer.regularPrice) && offer.regularPrice > offer.price;
}

function route() {
  const [page, query = ''] = location.hash.slice(1).split('?');
  return { page: page || 'home', params: new URLSearchParams(query) };
}

function pageHead(title, copy, label = '') {
  return `<header class="page-heading">${label ? `<p class="eyebrow">${label}</p>` : ''}<h1>${title}</h1><p>${copy}</p></header>`;
}

function productCard(offer) {
  const id = escapeHtml(offer.id);
  const name = escapeHtml(offer.name);
  const favorite = saved.includes(offer.id);
  const selected = compared.includes(offer.id);
  return `<article class="product-card">
    <div class="product-image">
      <a href="#product?id=${id}" aria-label="View ${name}">${picture(offer.image, '', 'loading="lazy"')}</a>
      ${offer.kind === 'sample' ? '<span class="product-label">Fictional sample</span>' : verifiedSale(offer) ? '<span class="product-label">Verified sale</span>' : ''}
      <button type="button" class="heart-button" data-save="${id}" aria-label="Save ${name}" aria-pressed="${favorite}">${icon('heart')}</button>
    </div>
    <p class="product-retailer">${escapeHtml(offer.retailer)}</p>
    <div class="product-title"><h3><a href="#product?id=${id}">${name}</a></h3>${amount(offer.price) ? `<strong>${money(offer.price)}</strong>` : ''}</div>
    <p class="product-meta">${amount(offer.price) ? `Item price · ${amount(shipping(offer)) ? `${money(total(offer))} with shipping` : 'shipping unknown'}` : 'Price unavailable'}</p>
    ${verifiedSale(offer) ? `<p class="product-meta">Was <s>${money(offer.regularPrice)}</s> · Save ${money(offer.regularPrice - offer.price)} on item price</p>` : ''}
    <div class="product-actions">
      <button type="button" class="text-button" data-compare="${id}" aria-pressed="${selected}">${icon('compare')} ${selected ? 'Selected' : 'Compare'}</button>
      <a href="#less?id=${id}">Find for less ${icon('arrow')}</a>
    </div>
  </article>`;
}

function cards(items) {
  return `<div class="product-grid">${items.map(productCard).join('')}</div>`;
}

function researchLinks() {
  return retailerResearch.map(({name, url}) => `<a class="retailer-link" href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(name)} <span aria-hidden="true">↗</span></a>`).join('');
}

function home() {
  return `<section class="shell hero">
    <div class="hero-copy">
      <p class="eyebrow"><span aria-hidden="true">✦</span> Fashion discovery &amp; price comparison</p>
      <h1>Love the look.<br><em>Save the money.</em></h1>
      <p>Discover clothes that feel like you. Compare across retailers and find the looks you love at prices that fit your life.</p>
      <div class="button-row"><a class="button primary" href="#shop">Explore the shop ${icon('arrow')}</a><a class="button outline" href="#less">Find It for Less</a></div>
    </div>
    <div class="hero-photo">${picture('hero', 'Three women wearing layered neutral and rose-toned outfits', 'fetchpriority="high"')}<span>Editorial inspiration</span></div>
  </section>
  <section class="benefits"><div class="shell benefit-grid">
    <a href="#shop">${icon('compare')}<span><strong>Compare the whole cost</strong><small>See item price and shipping together.</small></span></a>
    <a href="#less">${icon('tag')}<span><strong>Find it for less</strong><small>Discover similar pieces at lower prices.</small></span></a>
    <a href="#saved">${icon('bell')}<span><strong>Save it for later</strong><small>Keep favorites and try a price alert.</small></span></a>
  </div></section>
  <section class="shell section">
    <header class="section-heading"><div><h2>Finds worth a look</h2><p>Explore the sample collection and try a side-by-side comparison.</p></div><a class="inline-link" href="#shop">Shop all ${icon('arrow')}</a></header>
    ${cards(sampleCatalog.slice(0, 4))}
  </section>
  <section class="shell section home-discover">
    <div><p class="eyebrow">Discover</p><h2>Make it your style.</h2><p>Start with a look that fits your day, then narrow it down by budget, size, and the details that matter to you.</p><a class="button primary" href="#discover">Explore style edits ${icon('arrow')}</a></div>
    <div class="editorial-crop">${picture('knit', 'Cream knit pullover, editorial illustration', 'loading="lazy"')}</div>
  </section>`;
}

function fieldOptions(values, chosen, all) {
  return `<option value="">${all}</option>${[...new Set(values)].sort((a,b) => String(a).localeCompare(String(b), 'en', { numeric: true })).map((value) =>
    `<option value="${escapeHtml(value)}" ${String(value) === chosen ? 'selected' : ''}>${escapeHtml(value)}</option>`).join('')}`;
}

function budgetField(chosen = '', all = 'Any price') {
  return `<option value="">${all}</option>${budgetOptions.map((budget) => `<option value="${budget}" ${String(budget) === chosen ? 'selected' : ''}>Up to $${budget}</option>`).join('')}`;
}

function shop(params) {
  const filters = Object.entries(dimensions).map(([key, label]) => `<label>${label}
    <select name="${key}">${fieldOptions(catalog.flatMap((offer) => key === 'size' ? offer.sizes : [offer[key]]).filter(Boolean), params.get(key), 'All')}</select>
  </label>`).join('');
  return `<div class="shell inner">
    ${pageHead('Shop the collection', 'Find pieces by fit, style, and budget. Compare the costs that matter.')}
    <div class="shop-layout">
      <aside class="filter-panel">
        <form id="filters">
          <label>Search clothing<input name="q" type="search" placeholder="Try cotton or denim" value="${escapeHtml(params.get('q') || '')}"></label>
          <div class="filter-header">
            <button type="button" id="filter-toggle" class="button outline" aria-controls="filter-options" aria-expanded="${!compactShop.matches}">Filters<span id="filter-count"></span></button>
            <a href="#shop" data-clear>Clear all</a>
          </div>
          <div id="filter-options" class="filter-options" ${compactShop.matches ? 'hidden' : ''}>
            ${filters}
            <label>Item budget<select name="budget">${budgetField(params.get('budget'))}</select></label>
            <label>Catalog<select name="kind"><option value="">All listings</option><option value="sample" ${params.get('kind') === 'sample' ? 'selected' : ''}>Sample listings</option><option value="retailer" ${params.get('kind') === 'retailer' ? 'selected' : ''}>Verified retailer offers</option></select></label>
          </div>
        </form>
      </aside>
      <section aria-label="Shop results">
        <p class="info-strip">Fictional samples demonstrate shopping and comparison. Browse retailer research links below for live listings.</p>
        <div class="shop-toolbar"><p id="result-count" aria-live="polite"></p><label>Sort by <select name="sort" form="filters"><option value="">Featured</option><option value="price" ${params.get('sort') === 'price' ? 'selected' : ''}>Lowest item price</option><option value="total" ${params.get('sort') === 'total' ? 'selected' : ''}>Lowest known total</option></select></label></div>
        <div id="shop-products"></div>
      </section>
    </div>
    <section class="research-block"><h2>Explore retailer sites</h2><p>These links come from our retailer research. Check each store for current prices, stock, and delivery.</p><div class="retailer-row">${researchLinks()}</div></section>
  </div>`;
}

function shopResults() {
  const form = document.querySelector('#filters');
  const values = Object.fromEntries(new FormData(form));
  const filterCount = [...Object.keys(dimensions), 'budget', 'kind'].filter((key) => values[key]).length;
  document.querySelector('#filter-count').textContent = filterCount ? ` (${filterCount} active)` : '';
  const query = values.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = catalog.filter((offer) => {
    const searchable = [offer.name, offer.category, offer.style, offer.color, offer.material, offer.brand, offer.retailer].join(' ').toLowerCase();
    return query.every((word) => searchable.includes(word))
      && Object.keys(dimensions).every((key) => !values[key] || (key === 'size' ? offer.sizes.includes(values[key]) : offer[key] === values[key]))
      && (!values.kind || values.kind === offer.kind)
      && (!values.budget || (amount(offer.price) && offer.price <= Number(values.budget) * 100));
  });

  if (values.sort === 'price' || values.sort === 'total') {
    const valueOf = (offer) => (values.sort === 'price' ? offer.price : total(offer)) ?? Infinity;
    items.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'retailer' ? -1 : 1;
      if (values.sort === 'total' && amount(total(a)) && amount(total(b))) {
        const destination = a.shippingDestination.localeCompare(b.shippingDestination);
        if (destination) return destination;
      }
      return valueOf(a) - valueOf(b);
    });
  }

  let countText = `${items.length} ${items.length === 1 ? 'result' : 'results'}`;
  if (values.sort === 'total') countText += ' · Totals sorted by destination within each catalog; unknown totals last';
  document.querySelector('#result-count').textContent = countText;
  document.querySelector('#shop-products').innerHTML = items.length
    ? cards(items)
    : empty('No matching pieces', 'Try clearing a filter or broadening your search.', '#shop', 'Clear filters');
}

function empty(title, description, href, action) {
  return `<div class="empty"><h2>${title}</h2><p>${description}</p>${href ? `<a class="button outline" href="${href}">${action} ${icon('arrow')}</a>` : ''}</div>`;
}

function product(params) {
  const offer = byId.get(params.get('id'));
  if (!offer) return `<div class="shell inner">${pageHead('Piece unavailable', 'This piece is no longer in the current catalog.')}<a class="button outline" href="${escapeHtml(lastShopPath)}">Back to shop ${icon('arrow')}</a></div>`;
  const safeUrl = webUrl(offer.url);
  const sourceUrl = offer.kind === 'sample' && offer.source?.url === 'affiliate-revenue-simulator/index.html' ? offer.source.url : webUrl(offer.source?.url);
  const shippingSource = webUrl(offer.shippingSource?.url);
  return `<div class="shell inner">
    <a class="inline-link" href="${escapeHtml(lastShopPath)}">${icon('back')} Back to shop</a>
    <section class="product-detail">
      <div class="detail-image">${picture(offer.image, offer.kind === 'sample' ? 'Illustrative garment photograph' : offer.name)}</div>
      <div>${pageHead(escapeHtml(offer.name), `${escapeHtml(offer.retailer)} · ${escapeHtml(offer.brand)}`, offer.kind === 'sample' ? 'Fictional sample' : 'Retailer offer')}
      <dl class="facts">
        <div><dt>Item price</dt><dd>${money(offer.price)}</dd></div>
        <div><dt>Shipping${amount(shipping(offer)) ? ` · ${escapeHtml(offer.shippingDestination)}` : ''}</dt><dd>${money(shipping(offer), 'Unknown')}</dd></div>
        <div><dt>Item + shipping, before tax</dt><dd>${money(total(offer), 'Unknown')}</dd></div>
        <div><dt>Size${offer.kind === 'sample' ? ' (sample)' : ''}</dt><dd>${escapeHtml(offer.sizes.join(', ') || 'Unknown')}</dd></div>
        <div><dt>Style / color</dt><dd>${escapeHtml(offer.style || 'Unknown')} / ${escapeHtml(offer.color || 'Unknown')}</dd></div>
        <div><dt>Material</dt><dd>${escapeHtml(offer.material || 'Unknown')}</dd></div>
        <div><dt>Returns</dt><dd>${escapeHtml(offer.returns || (offer.kind === 'sample' ? 'Sample listing only' : 'Check with retailer'))}</dd></div>
      </dl>
      <div class="button-row">
        <button type="button" class="button primary" data-save="${escapeHtml(offer.id)}" aria-pressed="${saved.includes(offer.id)}">${icon('heart')} ${saved.includes(offer.id) ? 'Saved' : 'Save piece'}</button>
        <button type="button" class="button outline" data-compare="${escapeHtml(offer.id)}" aria-pressed="${compared.includes(offer.id)}">${icon('compare')} ${compared.includes(offer.id) ? 'Selected' : 'Compare'}</button>
        <a class="button outline" href="#less?id=${escapeHtml(offer.id)}">Find It for Less</a>
      </div>
      ${offer.kind === 'sample' ? '<p class="muted">Illustrative photography and sample product attributes. This piece is unavailable for purchase.</p>' : `<p class="muted">Price checked ${escapeHtml(offer.priceCheckedAt.slice(0, 10))}. Confirm price and stock at the retailer.</p><a class="inline-link" href="${escapeHtml(safeUrl)}" rel="noopener" target="_blank">Visit retailer ↗</a>`}
      ${sourceUrl ? `<p class="source"><a href="${escapeHtml(sourceUrl)}">${escapeHtml(offer.source.label)}</a></p>` : ''}
      ${shippingSource && amount(shipping(offer)) ? `<p class="source"><a href="${escapeHtml(shippingSource)}">${escapeHtml(offer.shippingSource.label)}</a></p>` : ''}
      ${verifiedSale(offer) ? `<p class="source"><a href="${escapeHtml(webUrl(offer.saleSource))}">View promotion source</a></p>` : ''}
      </div>
    </section>
  </div>`;
}

function savings(base, alternative) {
  if (!sameComparableMarket(base, alternative) || !base.sizes.some((size) => alternative.sizes.includes(size))
      || !base.sizeSystem || base.sizeSystem !== alternative.sizeSystem
      || !amount(base.price) || !amount(alternative.price)) return null;
  if (amount(total(base)) && amount(total(alternative)) && base.shippingDestination === alternative.shippingDestination) {
    return { difference: total(base) - total(alternative), basis: 'total before tax' };
  }
  return { difference: base.price - alternative.price, basis: 'item price only' };
}

function less(params) {
  const reference = byId.get(params.get('id')) || sampleCatalog[0];
  const alternatives = catalog.filter((offer) => offer.id !== reference.id && offer.category === reference.category
    && (offer.style === reference.style || (offer.group && offer.group === reference.group)))
    .map((offer) => ({ offer, saving: savings(reference, offer) }))
    .filter(({ saving }) => saving?.difference > 0)
    .sort((a, b) => a.saving.basis.localeCompare(b.saving.basis));
  return `<div class="shell inner">
    ${pageHead('Find It for Less', 'Start with a piece you like. Find similar options with a lower comparable price.')}
    <div class="less-picker panel"><label for="reference">Find alternatives to</label><select id="reference">${catalog.map((offer) =>
      `<option value="${escapeHtml(offer.id)}" ${reference === offer ? 'selected' : ''}>${escapeHtml(offer.name)} · ${escapeHtml(offer.retailer)}</option>`).join('')}</select><p>${escapeHtml(reference.retailer)} · ${money(reference.price, 'Price unknown')}${amount(total(reference)) ? ` · ${money(total(reference))} with shipping` : ''}</p></div>
    ${alternatives.length ? `<div class="alternatives">${alternatives.map(({ offer, saving }) => `<div><p class="saving"><strong>${money(saving.difference)} lower</strong> · ${saving.basis} ${offer.kind === 'sample' ? '· Sample comparison' : ''}</p>${productCard(offer)}<a class="button outline" href="${pairPath([reference.id, offer.id])}">Compare both ${icon('compare')}</a></div>`).join('')}</div>`
      : empty('No priced alternatives yet', 'A lower option appears when the catalog has a similar piece with a comparable price and an overlapping size.', '#shop', 'Keep exploring')}
    <p class="muted">Totals include shipping only for the same known destination and exclude tax. Similar pieces may differ in fit and fabric.</p>
  </div>`;
}

function pairPath(ids) {
  return `#compare?pair=${encodeURIComponent(ids.join(','))}`;
}

function pairIds(params) {
  return [...new Set(params.get('pair').split(','))].filter((id) => byId.has(id)).slice(0, 2);
}

function comparePage(params) {
  const preview = params.has('pair');
  const items = (preview ? pairIds(params) : compared).map((id) => byId.get(id));
  const previous = preview && compared.length >= 2 ? '<p class="comparison-switch"><a class="inline-link" href="#compare">Return to your selected pieces</a></p>' : '';
  if (items.length < 2) return `<div class="shell inner">${pageHead('Compare pieces', 'See item price, shipping, and total in one place.')}${previous}${empty('Select at least two pieces', 'Use Compare on any two or three listings to line up their costs and details.', escapeHtml(lastShopPath), 'Browse pieces')}</div>`;
  const [first, ...rest] = items;
  const sameTotals = first.sizeSystem && items.every((offer) => sameComparableMarket(first, offer) && amount(total(offer))
    && offer.sizeSystem === first.sizeSystem
    && offer.shippingDestination === first.shippingDestination)
    && first.sizes.some((size) => rest.every((offer) => offer.sizes.includes(size)));
  const min = sameTotals ? Math.min(...items.map(total)) : null;
  const uniqueLow = sameTotals && items.filter((offer) => total(offer) === min).length === 1;
  const rows = [
    ['Retailer', (o) => o.retailer], ['Listing type', (o) => o.kind === 'sample' ? 'Fictional sample' : 'Retailer offer'],
    ['Item price', (o) => money(o.price)], ['Shipping', (o) => money(shipping(o), 'Unknown')],
    ['Shipping destination', (o) => amount(shipping(o)) ? o.shippingDestination : 'Unknown'],
    ['Item + shipping before tax', (o) => money(total(o), 'Unknown')], ['Sizes', (o) => o.sizes.join(', ') || 'Unknown'],
    ['Color', (o) => o.color || 'Unknown'], ['Material', (o) => o.material || 'Unknown'],
    ['Returns', (o) => o.returns || (o.kind === 'sample' ? 'Sample listing only' : 'Check with retailer')],
  ];
  return `<div class="shell inner">
    ${pageHead('Compare pieces', 'See item price, shipping, and total in one place.')}
    ${previous}
    <p class="info-strip">${uniqueLow ? `${escapeHtml(items.find((offer) => total(offer) === min).name)} has the lowest comparable total at ${money(min)} before tax.` : 'A lowest total can be highlighted when items share a size, listing type, currency, and known shipping destination.'}</p>
    <div class="table-wrap" tabindex="0" aria-label="Scrollable comparison table">
      <table class="comparison-table"><caption class="sr-only">Selected clothing comparison</caption>
        <thead><tr><th scope="col">Details</th>${items.map((o) => `<th scope="col"><a href="#product?id=${escapeHtml(o.id)}">${escapeHtml(o.name)}</a><button type="button" class="text-button" data-remove-compare="${escapeHtml(o.id)}" aria-label="Remove ${escapeHtml(o.name)} from comparison">Remove</button></th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, value]) => `<tr><th scope="row">${label}</th>${items.map((o) => `<td>${escapeHtml(value(o))}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div><p class="muted">Sample totals use demonstration values. For real offers, confirm the final total with the retailer.</p>
    <a class="inline-link" href="${escapeHtml(lastShopPath)}">${icon('back')} Back to shop</a>
  </div>`;
}

function deals(params) {
  const budget = budgetOptions.includes(Number(params.get('budget'))) ? Number(params.get('budget')) : 20;
  const sales = retailerCatalog.filter((offer) => isPublished(offer) && verifiedSale(offer));
  const withinBudget = catalog.filter((offer) => amount(offer.price) && offer.price <= budget * 100);
  return `<div class="shell inner">
    ${pageHead('Deals & affordable finds', 'See verified markdowns and explore pieces by what you want to spend.')}
    <section class="section compact"><h2>Verified sales</h2>
      ${sales.length ? cards(sales) : empty('No verified sales right now', 'A promotion appears here when its current price, previous price, and source have been checked.')}
    </section>
    <section class="section compact">
      <div class="section-heading"><div><h2>Budget finds</h2><p>Filtered by item price. Sample values are labeled on each card.</p></div><label>Item budget <select id="deal-budget">${budgetOptions.map((value) => `<option value="${value}" ${value === budget ? 'selected' : ''}>Up to $${value}</option>`).join('')}</select></label></div>
      ${withinBudget.length ? cards(withinBudget) : empty('No prices in this range', 'Try another budget to explore more pieces.', '#shop', 'Visit the shop')}
    </section>
  </div>`;
}

function discover() {
  return `<div class="shell inner">
    ${pageHead('Discover your style', 'Start with where you’re going and what you want to spend.')}
    <div class="collection-grid">${collections.map((collection) => `<a class="collection" href="#shop?style=${encodeURIComponent(collection.style)}">
      ${picture(collection.image, '', 'loading="lazy"')}<div><h2>${collection.title}</h2><p>${collection.copy}</p><span>View the edit ${icon('arrow')}</span></div></a>`).join('')}</div>
    <section class="panel style-panel"><div><h2>Build your own edit</h2><p>Pick a style and price range to see matching pieces.</p></div>
      <form id="style-finder"><label>Style<select name="style">${fieldOptions(collections.map((c) => c.style), '', 'Any style')}</select></label>
      <label>Item budget<select name="budget">${budgetField()}</select></label><button class="button primary" type="submit">Find my pieces ${icon('arrow')}</button></form>
    </section>
  </div>`;
}

function priceWatch(offer) {
  const entry = tracking[offer.id] || {};
  const notice = entry.alert ? `<p class="alert-notice">Simulated alert · ${money(entry.alert.price)} reached your ${money(entry.alert.target)} target.</p>` : '';
  const last = amount(entry.last) ? `Last simulated observation ${money(entry.last)}.` : 'Waiting for a simulated price.';
  const key = escapeHtml(offer.id);
  return `<div class="watch panel"><h3>${escapeHtml(offer.name)}</h3>
    <form class="watch-target" data-target="${key}">
      <label>Target item price (USD)<input type="number" name="target" min="0.01" step="0.01" required value="${amount(entry.target) ? entry.target / 100 : ''}"></label>
      <button class="button outline" type="submit">${entry.target ? 'Update target' : 'Set target'}</button>
      ${entry.target ? `<button type="button" class="text-button" data-stop="${key}">Stop tracking</button>` : ''}
    </form>
    ${entry.target ? `<form class="watch-test" data-observe="${key}"><label>Simulated item price (USD)<input name="price" type="number" min="0.01" step="0.01" required></label><button class="button primary" type="submit">Check test price</button></form>` : ''}
    <p class="muted">${escapeHtml(entry.note || (entry.target ? last : 'Choose a price to start a test watch.'))}</p>${notice}</div>`;
}

function savedPage() {
  const items = saved.map((id) => byId.get(id));
  return `<div class="shell inner">
    ${pageHead('Your saved pieces', 'Keep favorites in one wishlist and try a local price alert.')}
    ${items.length ? cards(items) : empty('Your wishlist is empty', 'Select the heart on any piece to save it here.', '#shop', 'Find something to save')}
    ${items.length ? `<section class="section compact"><h2>Price watch demo</h2><p class="muted">Saved pieces and test alerts stay in this browser. Enter a test price to simulate crossing your target. Live price checks and notifications are future features.</p><div class="watch-grid">${items.map(priceWatch).join('')}</div></section>` : ''}
  </div>`;
}

function about() {
  return `<div class="shell inner">
    ${pageHead("About That's So You", 'Love the look. Save the money.')}
    <section class="about-grid">
      <article class="panel"><h2>Our mission</h2><p>Make fashion more affordable, accessible, and personal by bringing clothing options from different retailers into one place. Discover styles you love, compare prices, and spend with confidence.</p></article>
      <article class="panel"><h2>Our vision</h2><p>Become a trusted destination where everyone can find fashion that reflects who they are while saving time and money.</p></article>
    </section>
    <section class="section compact"><h2>What we value</h2><ul class="value-list"><li>Individuality</li><li>Affordability</li><li>Convenience</li><li>Inclusivity</li><li>Transparency</li></ul>
    <p>We put budget, fit, and style in the same search. Item price, shipping, and the source of a price are visible when available. Sample offers are marked throughout the prototype.</p><a class="inline-link" href="#shop">Explore the shop ${icon('arrow')}</a></section>
    <section class="research-block"><h2>Retailer research</h2><p>The team explored everyday T-shirts under $20 at U.S. retailers and investigated options for product feeds and affiliate programs. These links are research starting points. Retailer relationships are still prospective.</p><div class="retailer-row">${researchLinks()}</div></section>
  </div>`;
}

function contact() {
  return `<div class="shell inner">
    ${pageHead('Contact us', 'Share feedback, flag a listing, or ask about future retail and sponsorship opportunities.')}
    <section class="panel contact-panel">
      <p>${verifiedContactEmail ? 'Compose a message and send it using your email app.' : 'This prototype saves a downloadable message draft. A business inbox will be connected before launch.'}</p>
      <form id="contact-form">
        <div class="pair"><label>Name<input name="name" required maxlength="100" autocomplete="name"></label><label>Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label></div>
        <label>Topic<select name="topic"><option>Shopping feedback</option><option>Listing correction</option><option>Retailer or sponsorship inquiry</option><option>General question</option></select></label>
        <label>Message<textarea name="message" rows="6" required maxlength="2000"></textarea></label>
        <button class="button primary" type="submit">${verifiedContactEmail ? 'Open in email app' : 'Download message draft'} ${icon('arrow')}</button>
        <p id="contact-status" role="status"></p>
      </form>
    </section>
  </div>`;
}

function team() {
  return `<div class="shell inner">
    ${pageHead('Team workspace', "Planning tools for That's So You.")}
    <section class="panel team-panel"><h2>Affiliate Revenue Simulator</h2>
      <p>Model referral clicks, purchases, order values, and commission assumptions. Sponsorship income is tracked separately.</p>
      <a class="button primary" href="affiliate-revenue-simulator/index.html">Open revenue simulator ${icon('arrow')}</a>
    </section>
    <section class="panel team-panel"><h2>Family price watchlist</h2>
      <a class="button outline" href="family-watchlist/index.html">Open family watchlist ${icon('arrow')}</a>
    </section>
    <section class="section compact"><h2>Business planning</h2>
      <p>The draft Business Model Canvas projects $2,300 in combined first-year revenue against a $9,866 budget. These are planning figures; actual affiliate terms and sponsorship amounts are pending.</p>
      <p>Future retailer relationships could start with permission-cleared product feeds and referral agreements. Sponsorship placements could be labeled and kept separate from organic comparison results.</p>
    </section>
  </div>`;
}

function updateChrome() {
  document.querySelector('#saved-count').textContent = saved.length;
  document.querySelector('.saved-link').setAttribute('aria-label', `Saved items (${saved.length})`);
  const current = route().page;
  document.querySelectorAll('a[aria-current="page"]').forEach((a) => a.removeAttribute('aria-current'));
  document.querySelectorAll(`a[href="#${CSS.escape(current)}"]`).forEach((a) => {
    if (a.closest('.site-header, .site-footer')) a.setAttribute('aria-current', 'page');
  });

  tray.hidden = compared.length === 0 || current === 'compare';
  tray.innerHTML = tray.hidden ? '' : `<div class="tray-content">${icon('compare')} <strong>${compared.length} selected</strong>
    <button class="text-button" data-clear-compare>Clear</button>
    ${compared.length >= 2 ? '<a href="#compare" class="button primary">View comparison</a>' : '<span class="tray-help">Select another piece</span>'}</div>`;
}

function render(navigate = false) {
  const { page, params } = route();
  const focusSearch = params.get('focus') === 'search';
  const pages = { home, shop, product, less, compare: comparePage, deals, discover, saved: savedPage, about, contact, team };
  main.innerHTML = Object.hasOwn(pages, page) ? pages[page](params) : `<div class="shell inner">
    ${pageHead('Page unavailable', 'This page may have moved. You can return to the shop.')}
    <a class="button primary" href="${escapeHtml(lastShopPath)}">Go to shop ${icon('arrow')}</a></div>`;
  if (page === 'shop') {
    params.delete('focus');
    lastShopPath = `#shop${params.size ? '?' + params : ''}`;
    shopResults();
  }
  updateChrome();
  const heading = main.querySelector('h1')?.textContent;
  document.title = page === 'home' || !heading ? "That's So You | Love the look. Save the money." : `${heading} | That's So You`;
  if (page === 'shop' && focusSearch) {
    document.querySelector('input[name="q"]').focus();
  } else if (navigate) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function refreshSelection() {
  if (['saved', 'product', 'compare'].includes(route().page)) {
    const focus = document.activeElement;
    const marker = ['save', 'compare', 'remove-compare'].find((name) => focus.hasAttribute(`data-${name}`));
    const previous = marker ? focus.getAttribute(`data-${marker}`) : '';
    render();
    if (marker) {
      const next = [...document.querySelectorAll(`[data-${marker}]`)].find((button) => button.getAttribute(`data-${marker}`) === previous);
      (next || main).focus({ preventScroll: true });
    }
    return;
  }
  document.querySelectorAll('[data-save], [data-compare]').forEach((button) => {
    if (button.dataset.save) button.setAttribute('aria-pressed', saved.includes(button.dataset.save));
    if (button.dataset.compare) {
      const selected = compared.includes(button.dataset.compare);
      button.setAttribute('aria-pressed', selected);
      button.innerHTML = `${icon('compare')} ${selected ? 'Selected' : 'Compare'}`;
    }
  });
  updateChrome();
}

function setCompared(items) {
  compared = items;
  write('compared', compared);
  refreshSelection();
}

function recordWatch(id, entry, message, field = 'target') {
  tracking[id] = entry;
  write('tracking', tracking);
  render();
  const attribute = field === 'price' ? 'observe' : 'target';
  const watchForm = [...main.querySelectorAll(`[data-${attribute}]`)].find((form) => form.dataset[attribute] === id);
  watchForm?.querySelector('input').focus({ preventScroll: true });
  status.textContent = message;
}

document.addEventListener('click', (event) => {
  const control = event.target.closest('button, a');
  if (!control) return;
  if (control.classList.contains('skip')) {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  } else if (control.hasAttribute('data-shop-search') && route().page === 'shop') {
    event.preventDefault();
    document.querySelector('#filters input[name="q"]').focus();
  } else if (control.id === 'filter-toggle') {
    const options = document.querySelector('#filter-options');
    options.hidden = !options.hidden;
    control.setAttribute('aria-expanded', !options.hidden);
  } else if (control.hasAttribute('data-clear') || control.getAttribute('href') === '#shop' && route().page === 'shop') {
    event.preventDefault();
    history.replaceState(null, '', '#shop');
    render(true);
  } else if (control.dataset.save) {
    const id = control.dataset.save;
    const name = byId.get(id).name;
    const existed = saved.includes(id);
    saved = existed ? saved.filter((item) => item !== id) : [...saved, id];
    if (existed && tracking[id]) {
      delete tracking[id];
      write('tracking', tracking);
    }
    write('saved', saved);
    status.textContent = existed ? `${name} removed from saved pieces.` : `${name} saved.`;
    refreshSelection();
  } else if (control.dataset.compare) {
    const id = control.dataset.compare;
    if (compared.includes(id)) setCompared(compared.filter((item) => item !== id));
    else if (compared.length < 3) setCompared([...compared, id]);
    else {
      status.textContent = 'Comparison is full. Remove a piece before adding another.';
      tray.querySelector('.tray-help')?.remove();
      tray.querySelector('.tray-content').insertAdjacentHTML('beforeend', '<span class="tray-help">Comparison is full.</span>');
    }
  } else if (control.hasAttribute('data-clear-compare')) {
    setCompared([]);
    main.focus({ preventScroll: true });
  } else if (control.dataset.removeCompare) {
    const { params } = route();
    if (params.has('pair')) {
      const remaining = pairIds(params).filter((id) => id !== control.dataset.removeCompare);
      history.replaceState(null, '', pairPath(remaining));
      render(true);
    } else {
      setCompared(compared.filter((id) => id !== control.dataset.removeCompare));
    }
  } else if (control.dataset.stop) {
    const id = control.dataset.stop;
    delete tracking[id];
    write('tracking', tracking);
    render();
    const watchForm = [...main.querySelectorAll('[data-target]')].find((form) => form.dataset.target === id);
    watchForm?.querySelector('input').focus({ preventScroll: true });
    status.textContent = 'Price watch stopped.';
  }
});

function changeFilters() {
  const data = new FormData(document.querySelector('#filters'));
  const query = new URLSearchParams();
  for (const [key, value] of data) if (value) query.set(key, value);
  lastShopPath = `#shop${query.size ? '?' + query : ''}`;
  history.replaceState(null, '', lastShopPath);
  shopResults();
}

document.addEventListener('input', (event) => {
  if (event.target.matches('#filters input[name="q"]')) changeFilters();
});

document.addEventListener('change', (event) => {
  const field = event.target;
  if (field.form?.id === 'filters' && field.tagName === 'SELECT') changeFilters();
  const page = field.id === 'reference' ? 'less?id' : field.id === 'deal-budget' ? 'deals?budget' : '';
  if (page) {
    history.replaceState(null, '', `#${page}=${encodeURIComponent(field.value)}`);
    render();
    document.getElementById(field.id).focus({ preventScroll: true });
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  const data = new FormData(form);
  event.preventDefault();
  if (form.id === 'filters') changeFilters();
  if (form.id === 'style-finder') {
    const query = new URLSearchParams([...data].filter(([, value]) => value));
    location.hash = `shop?${query}`;
  }

  if (form.dataset.target) {
    const id = form.dataset.target;
    const target = Math.round(Number(data.get('target')) * 100);
    if (!amount(target) || target === 0) return;
    recordWatch(id, { target, last: byId.get(id).price, note: 'Target set. Enter a test price to check it.' }, 'Price target saved.');
  }

  if (form.dataset.observe) {
    const id = form.dataset.observe;
    const entry = tracking[id];
    const price = Math.round(Number(data.get('price')) * 100);
    if (!entry || !amount(price) || price === 0) return;
    const crossed = amount(entry.last) && entry.last > entry.target && price <= entry.target;
    const note = crossed ? 'The price crossed your target.'
      : !amount(entry.last) ? 'First observation recorded. A future crossing will trigger an alert.'
      : 'This observation did not cross your target.';
    recordWatch(id, { ...entry, last: price, note: `${money(price)} observed. ${note}`,
      alert: crossed ? { price, target: entry.target } : entry.alert }, note, 'price');
  }

  if (form.id === 'contact-form') {
    const name = data.get('name').trim();
    const message = data.get('message').trim();
    if (!name || !message) {
      document.querySelector('#contact-status').textContent = 'Enter your name and a message.';
      form.elements[!name ? 'name' : 'message'].focus();
      return;
    }
    const subject = `That's So You · ${data.get('topic')}`;
    const body = `Name: ${name}\nReply email: ${data.get('email')}\n\n${message}`;
    if (verifiedContactEmail) {
      location.href = `mailto:${verifiedContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    const draft = URL.createObjectURL(new Blob([`${subject}\n\n${body}`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = draft;
    link.download = 'thats-so-you-message.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(draft), 1000);
    document.querySelector('#contact-status').textContent = 'Draft downloaded. Your message has not been sent.';
  }
});

document.querySelectorAll('[data-icon]').forEach((node) => { node.innerHTML = icon(node.dataset.icon); });
compactShop.addEventListener('change', (event) => {
  const options = document.querySelector('#filter-options');
  if (!options || options.contains(document.activeElement)) return;
  options.hidden = event.matches;
  document.querySelector('#filter-toggle').setAttribute('aria-expanded', !options.hidden);
});
window.addEventListener('hashchange', () => render(true));
render();
