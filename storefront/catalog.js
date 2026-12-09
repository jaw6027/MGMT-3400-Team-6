// Sample offers borrow the team's existing fictional tee and simulator values.
// Prices and shipping use integer cents. Unknown values are null.
const fixtureLink = 'https://github.com/jaw6027/MGMT-3400-Team-6/blob/7946c637eeb8132af2b8f0bc439a8e297f18d538/tests/fictional_catalog.csv';
const sampleDefaults = {
  kind: 'sample',
  currency: 'USD',
  shippingDestination: 'Demo ZIP 90001',
  source: null,
  price: null,
  shipping: null,
  sizes: [],
  sizeSystem: 'Sample size labels',
};

const sampleCatalog = [
  {
    ...sampleDefaults, id: 'crew-editorial', name: 'The Everyday Crew Tee', retailer: 'Demo Store A',
    brand: 'Sample Basics', category: 'Tops', style: 'Everyday', color: 'Cream', material: 'Cotton',
    sizes: ['S', 'M', 'L'], image: 'tee', group: 'crew-tee', price: 1800, shipping: 499,
    source: { label: 'Class simulator order-value assumption', url: 'affiliate-revenue-simulator/index.html' },
    shippingSource: { label: 'Team test shipping fixture', url: fixtureLink },
  },
  {
    ...sampleDefaults, id: 'straight-denim', name: 'The Straight-Leg Jean', retailer: 'Demo Store A',
    brand: 'Sample Basics', category: 'Denim', style: 'Everyday', color: 'Blue', material: 'Denim',
    sizes: ['26', '28', '30', '32'], image: 'denim',
  },
  {
    ...sampleDefaults, id: 'relaxed-blazer', name: 'The Relaxed Blazer', retailer: 'Demo Store B',
    brand: 'Sample Studio', category: 'Layers', style: 'Workwear', color: 'Rose', material: 'Linen blend',
    sizes: ['S', 'M', 'L', 'XL'], image: 'blazer',
  },
  {
    ...sampleDefaults, id: 'olive-midi', name: 'The Olive Midi Dress', retailer: 'Demo Store B',
    brand: 'Sample Studio', category: 'Dresses', style: 'Weekend', color: 'Olive', material: 'Cotton blend',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], image: 'dress',
  },
  {
    ...sampleDefaults, id: 'crew-alternative', name: 'The Classic Cotton Tee', retailer: 'Demo Store B',
    brand: 'Sample Studio', category: 'Tops', style: 'Everyday', color: 'Cream', material: 'Cotton',
    sizes: ['S', 'M', 'L', 'XL'], image: 'tee', group: 'crew-tee', price: 1499, shipping: 499,
    source: { label: 'Team fictional catalog fixture, TEST-TEE-S', url: fixtureLink },
  },
  {
    ...sampleDefaults, id: 'soft-knit', name: 'The Soft Knit Pullover', retailer: 'Demo Store A',
    brand: 'Sample Basics', category: 'Layers', style: 'Weekend', color: 'Cream', material: 'Knit blend',
    sizes: ['XS', 'S', 'M', 'L'], image: 'knit',
  },
  {
    ...sampleDefaults, id: 'wide-trouser', name: 'The Wide-Leg Trouser', retailer: 'Demo Store B',
    brand: 'Sample Studio', category: 'Trousers', style: 'Workwear', color: 'Charcoal', material: 'Woven blend',
    sizes: ['26', '28', '30', '32'], image: 'trousers',
  },
];

// Add publication-cleared, checked retailer offers here. See storefront/README.md.
const retailerCatalog = [];
const verifiedContactEmail = '';

const retailerResearch = [
  { name: 'Target', url: 'https://www.target.com/s/universal%2Bthread%2Btee' },
  { name: 'H&M', url: 'https://www2.hm.com/en_us/women/products/tops/t-shirts.html' },
  { name: 'Old Navy', url: 'https://oldnavy.gap.com/browse/product.do?pid=5443381620503' },
];

const collections = [
  { title: 'Everyday essentials', copy: 'Pair a cream tee with straight-leg jeans for an easy campus or coffee-run outfit.', style: 'Everyday', image: 'denim' },
  { title: 'Workwear, your way', copy: 'Try a soft rose blazer with charcoal wide-leg trousers for work or an interview.', style: 'Workwear', image: 'blazer' },
  { title: 'Off-duty dressing', copy: 'Layer a cream pullover over an olive midi dress for a relaxed weekend look.', style: 'Weekend', image: 'dress' },
];
