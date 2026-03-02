// ==============================
// PRODUCT DATA (Our fake database)
// ==============================

const PRODUCTS = [
  {
    id: 1,
    name: 'Pro Smartwatch X12',
    brand: 'TechLux',
    price: 299,
    oldPrice: 399,
    emoji: '⌚',
    badge: 'sale',
    category: 'Electronics',
    rating: 4.8,
    reviews: 124,
    stock: 15,
    description: 'Premium smartwatch with health tracking, GPS, and 7-day battery life.'
  },
  {
    id: 2,
    name: 'Wireless Earbuds Pro',
    brand: 'SoundElite',
    price: 149,
    oldPrice: null,
    emoji: '🎧',
    badge: 'new',
    category: 'Electronics',
    rating: 4.9,
    reviews: 89,
    stock: 30,
    description: 'Active noise cancellation with 30-hour battery and premium sound.'
  },
  {
    id: 3,
    name: 'Designer Silk Scarf',
    brand: 'Maison Belle',
    price: 189,
    oldPrice: 250,
    emoji: '🧣',
    badge: 'sale',
    category: 'Fashion',
    rating: 4.7,
    reviews: 56,
    stock: 8,
    description: '100% pure silk, hand-printed with exclusive designer patterns.'
  },
  {
    id: 4,
    name: 'Luxury Perfume Set',
    brand: 'Aromatique',
    price: 220,
    oldPrice: null,
    emoji: '🌸',
    badge: 'new',
    category: 'Beauty',
    rating: 4.9,
    reviews: 201,
    stock: 20,
    description: 'Exclusive fragrance collection with 3 signature scents.'
  },
  {
    id: 5,
    name: 'Minimalist Desk Lamp',
    brand: 'Lumière',
    price: 89,
    oldPrice: 120,
    emoji: '💡',
    badge: 'sale',
    category: 'Home',
    rating: 4.6,
    reviews: 78,
    stock: 25,
    description: 'LED desk lamp with touch dimmer and USB charging port.'
  },
  {
    id: 6,
    name: 'Premium Leather Bag',
    brand: 'Vérone',
    price: 450,
    oldPrice: null,
    emoji: '👜',
    badge: 'new',
    category: 'Fashion',
    rating: 5.0,
    reviews: 43,
    stock: 5,
    description: 'Handcrafted genuine leather with gold hardware and dust bag.'
  },
  {
    id: 7,
    name: '4K Action Camera',
    brand: 'VisionPro',
    price: 349,
    oldPrice: 429,
    emoji: '📷',
    badge: 'sale',
    category: 'Electronics',
    rating: 4.7,
    reviews: 167,
    stock: 12,
    description: 'Waterproof 4K camera with image stabilization and wide angle lens.'
  },
  {
    id: 8,
    name: 'Vitamin C Serum',
    brand: 'Glow Lab',
    price: 68,
    oldPrice: null,
    emoji: '✨',
    badge: 'new',
    category: 'Beauty',
    rating: 4.8,
    reviews: 312,
    stock: 50,
    description: 'Brightening serum with 20% Vitamin C and hyaluronic acid.'
  }
];

// ==============================
// SAVE TO localStorage
// ==============================

// Only save if not already saved (don't overwrite)
if (!localStorage.getItem('products')) {
  localStorage.setItem('products', JSON.stringify(PRODUCTS));
}

// Function to get all products
function getAllProducts() {
  return JSON.parse(localStorage.getItem('products')) || PRODUCTS;
}

// Function to get single product by ID
function getProductById(id) {
  const products = getAllProducts();
  return products.find(p => p.id === parseInt(id));
}

// Function to get products by category
function getProductsByCategory(category) {
  const products = getAllProducts();
  if (category === 'All') return products;
  return products.filter(p => p.category === category);
}

// Function to search products
function searchProducts(query) {
  const products = getAllProducts();
  if (!query || query.trim() === '') return products;
  
  const q = query.toLowerCase().trim();
  
  return products.filter(p =>
    p.name.toLowerCase().includes(q)     ||
    p.brand.toLowerCase().includes(q)    ||
    p.category.toLowerCase().includes(q) ||
    (p.description && p.description.toLowerCase().includes(q))
  );
}

console.log('✅ Products loaded:', getAllProducts().length);
// ==============================
// RENDER CATEGORIES
// ==============================
const CATEGORIES = [
  { name: 'Electronics', emoji: '⌚', count: 248, class: 'cat-electronics' },
  { name: 'Fashion',     emoji: '👗', count: 512, class: 'cat-fashion' },
  { name: 'Beauty',      emoji: '✨', count: 189, class: 'cat-beauty' },
  { name: 'Home',        emoji: '🏠', count: 334, class: 'cat-home' }
];

function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map(cat => `
    <div class="category-card" onclick="filterProducts('${cat.name}')">
      <div class="category-emoji-bg ${cat.class}">${cat.emoji}</div>
      <div class="category-overlay">
        <div class="category-name">${cat.name}</div>
        <div class="category-count">${cat.count} products</div>
      </div>
    </div>
  `).join('');
}

// ==============================
// RENDER PRODUCTS
// ==============================
function renderProducts(productList) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (productList.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted)">
        <div style="font-size:48px;margin-bottom:16px">😕</div>
        <p>No products found</p>
      </div>`;
    return;
  }

  grid.innerHTML = productList.map((p, i) => `
    <div class="product-card" style="animation: fadeUp 0.5s ease ${i * 0.08}s both">
      <div class="product-img-wrap">
        <span>${p.emoji}</span>
        ${p.badge ? `<span class="badge badge-${p.badge}" style="position:absolute;top:12px;left:12px">${p.badge}</span>` : ''}
        <div class="product-card-actions">
          <button class="product-action-btn" onclick="toggleWishlist(event, ${p.id})" id="wish-${p.id}" title="Wishlist">🤍</button>
          <button class="product-action-btn" onclick="quickView(event, ${p.id})" title="Quick View">👁️</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.floor(p.rating))}${ p.rating % 1 >= 0.5 ? '½' : ''}</span>
          <span class="review-count">(${p.reviews})</span>
        </div>
        <div class="product-footer">
          <div>
            <span class="product-price">$${p.price}</span>
            ${p.oldPrice ? `<span class="product-old-price">$${p.oldPrice}</span>` : ''}
          </div>
          <button class="product-add-btn" onclick="addToCartById(event, ${p.id})" id="add-${p.id}">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ==============================
// FILTER PRODUCTS BY CATEGORY
// ==============================
function filterProducts(category, tabEl) {
  // Update active tab
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  if (tabEl) tabEl.classList.add('active');

  const filtered = getProductsByCategory(category);
  renderProducts(filtered);

  // Scroll to products
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
}

// ==============================
// QUICK VIEW
// ==============================
function quickView(e, id) {
  e.stopPropagation();
  const p = getProductById(id);
  showToast(`👁️ ${p.name} — $${p.price} | ⭐ ${p.rating} (${p.reviews} reviews)`);
}

// ==============================
// INIT HOMEPAGE
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderProducts(getAllProducts());
});
