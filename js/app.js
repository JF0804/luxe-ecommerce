// ==============================
// APP.JS — Main Application Logic
// ==============================

// ---- NAVBAR SCROLL EFFECT ----
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    if (window.scrollY > 50) {
      navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.3)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  }
});

// ---- MOBILE MENU ----
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
}

// ---- USER DROPDOWN ----
function toggleUserMenu() {
  const dropdown = document.getElementById('userDropdown');
  dropdown.classList.toggle('show');
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  const userMenu = document.getElementById('navUser');
  if (userMenu && !userMenu.contains(e.target)) {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.remove('show');
  }
});

// ---- SEARCH ----
// ---- SEARCH ----
document.addEventListener('DOMContentLoaded', () => {

  const searchInput    = document.getElementById('searchInput');
  const searchDropdown = document.getElementById('searchDropdown');

  if (searchInput) {

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();

      // Hide dropdown if less than 2 characters
      if (query.length < 2) {
        if (searchDropdown) {
          searchDropdown.classList.remove('show');
          searchDropdown.innerHTML = '';
        }
        return;
      }

      // Search products
      const results = searchProducts(query);

      if (!searchDropdown) return;

      // No results found
      if (results.length === 0) {
        searchDropdown.innerHTML = `
          <div style="
            padding: 20px;
            text-align: center;
            color: var(--text-muted);
            font-size: 14px;
          ">
            😕 No products found for "<strong 
            style="color:var(--accent)">${query}</strong>"
          </div>`;
        searchDropdown.classList.add('show');
        return;
      }

      // Show results (max 5)
      searchDropdown.innerHTML = results.slice(0, 5).map(p => `
        <div class="search-result-item" 
             onclick="goToProduct(${p.id})">
          <div class="search-result-emoji">${p.emoji}</div>
          <div class="search-result-info">
            <div class="name">${highlightMatch(p.name, query)}</div>
            <div class="price">
              $${p.price}
              <span style="color:var(--text-muted);
                           font-size:11px;margin-left:4px">
                ${p.category}
              </span>
            </div>
          </div>
          <div style="
            font-size:11px;
            color:var(--accent);
            font-weight:700;
            margin-left:auto;
            padding-left:8px;
            white-space:nowrap;
          ">
            ★ ${p.rating}
          </div>
        </div>
      `).join('') + (results.length > 5 ? `
        <div style="
          padding: 12px 16px;
          text-align: center;
          font-size: 13px;
          color: var(--accent);
          cursor: pointer;
          border-top: 1px solid var(--border);
          font-weight: 600;
        " onclick="searchAllProducts('${query}')">
          See all ${results.length} results →
        </div>
      ` : '');

      searchDropdown.classList.add('show');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      const searchBox = document.getElementById('searchBox');
      if (searchBox && !searchBox.contains(e.target)) {
        if (searchDropdown) searchDropdown.classList.remove('show');
      }
    });

    // Search on Enter key
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) searchAllProducts(query);
      }
    });
  }

});

// ---- HIGHLIGHT MATCHING TEXT ----
function highlightMatch(text, query) {
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, 
    '<strong style="color:var(--accent)">$1</strong>'
  );
}

// ---- SEARCH ALL — scrolls to products & filters ----
function searchAllProducts(query) {
  const searchDropdown = document.getElementById('searchDropdown');
  if (searchDropdown) searchDropdown.classList.remove('show');

  // If on homepage — filter the products grid
  const productsGrid = document.getElementById('productsGrid');
  if (productsGrid) {
    const results = searchProducts(query);
    renderProducts(results);

    // Scroll to products section
    document.getElementById('products')
      ?.scrollIntoView({ behavior: 'smooth' });

    // Show result count
    showToast(`🔍 Found ${results.length} results for "${query}"`);
  }
}

// ---- NAVIGATE TO PRODUCT PAGE ----
function goToProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

// ---- NAVIGATE TO PRODUCT PAGE ----
function goToProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

// ---- CHECK AUTH STATE ----
function checkAuthState() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const navAuth = document.getElementById('navAuth');
  const navUser = document.getElementById('navUser');

  if (user) {
    // User is logged in
    if (navAuth) navAuth.style.display = 'none';
    if (navUser) navUser.style.display = 'block';

    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    if (userName) userName.textContent = user.name;
    if (userEmail) userEmail.textContent = user.email;

    // Show admin link if admin
    if (user.role === 'admin') {
      const adminLink = document.getElementById('adminLink');
      if (adminLink) adminLink.style.display = 'flex';
    }
  } else {
    // User is logged out
    if (navAuth) navAuth.style.display = 'flex';
    if (navUser) navUser.style.display = 'none';
  }
}

// ---- LOGOUT ----
function logout() {
  localStorage.removeItem('currentUser');
  showToast('👋 Logged out successfully!', 'success');
  setTimeout(() => window.location.href = 'index.html', 1000);
}

// ---- TOAST NOTIFICATION ----
function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = document.getElementById('toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  // Toast styles
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '30px',
    left: '50%',
    transform: 'translateX(-50%) translateY(80px)',
    background: type === 'success' ? 'var(--bg-card)' : 'var(--danger)',
    border: `1px solid ${type === 'success' ? 'rgba(201,168,76,0.4)' : 'var(--danger)'}`,
    color: type === 'success' ? 'var(--accent)' : '#fff',
    padding: '14px 28px',
    borderRadius: 'var(--radius-md)',
    fontSize: '14px',
    fontWeight: '600',
    zIndex: '9999',
    transition: 'transform 0.3s ease',
    boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
    whiteSpace: 'nowrap'
  });

  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 10);

  // Animate out
  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(80px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ---- UPDATE CART COUNT IN NAVBAR ----
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartCount = document.getElementById('cartCount');
  if (cartCount) cartCount.textContent = total;
}

// ---- UPDATE WISHLIST COUNT IN NAVBAR ----
function updateWishlistCount() {
  const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  const wishlistCount = document.getElementById('wishlistCount');
  if (wishlistCount) wishlistCount.textContent = wishlist.length;
}

// ---- INIT (runs when page loads) ----
document.addEventListener('DOMContentLoaded', () => {
  checkAuthState();
  updateCartCount();
  updateWishlistCount();
  console.log('✅ App initialized!');
});