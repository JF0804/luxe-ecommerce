// ==============================
// ORDERS.JS — Orders & Dashboard
// ==============================

function getOrders() {
  return JSON.parse(localStorage.getItem('orders')) || [];
}

function getOrderById(id) {
  return getOrders().find(o => o.id === id);
}

function getUserOrders() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) return [];
  const all = getOrders();
  return all.filter(o => o.userId === user.id);
}

// ==============================
// ORDERS PAGE
// ==============================
function renderOrderStats() {
  const orders = getUserOrders();
  const total  = orders.length;
  const spent  = orders.reduce((s, o) => s + o.total, 0);
  const confirmed = orders.filter(o => o.status === 'confirmed').length;
  const delivered = orders.filter(o => o.status === 'delivered').length;

  const el = document.getElementById('orderStats');
  if (!el) return;

  el.innerHTML = [
    { icon: '📦', num: total,              label: 'Total Orders' },
    { icon: '✅', num: confirmed,          label: 'Confirmed' },
    { icon: '🚚', num: delivered,          label: 'Delivered' },
    { icon: '💰', num: `$${spent.toFixed(2)}`, label: 'Total Spent' },
  ].map(s => `
    <div class="dash-stat-card">
      <div class="dash-stat-icon">${s.icon}</div>
      <div class="dash-stat-num">${s.num}</div>
      <div class="dash-stat-label">${s.label}</div>
    </div>
  `).join('');
}

function renderOrders(orders) {
  const el = document.getElementById('ordersList');
  if (!el) return;

  if (orders.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📦</div>
        <h3>No orders yet</h3>
        <p>Start shopping to see your orders here!</p>
        <a href="index.html#products" class="btn btn-primary">
          Shop Now →
        </a>
      </div>`;
    return;
  }

  el.innerHTML = orders.map((order, i) => {
    const date   = new Date(order.createdAt).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
    const items  = order.items || [];
    const status = order.status || 'confirmed';

    const trackSteps = [
      { label: 'Ordered',   icon: '📋', states: ['confirmed','shipped','delivered'] },
      { label: 'Confirmed', icon: '✅', states: ['confirmed','shipped','delivered'] },
      { label: 'Shipped',   icon: '🚚', states: ['shipped','delivered'] },
      { label: 'Delivered', icon: '🎁', states: ['delivered'] },
    ];

    return `
      <div class="order-card" 
           style="animation-delay:${i * 0.08}s">
        <div class="order-card-header">
          <div>
            <div class="order-id">${order.id}</div>
            <div class="order-date">${date}</div>
          </div>
          <span class="order-status status-${status}">
            ${status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>

        <div class="order-card-body">
          <div class="order-items-preview">
            ${items.slice(0,4).map(item => `
              <div class="order-item-emoji">${item.emoji}</div>
            `).join('')}
            ${items.length > 4 ? `
              <div class="order-item-emoji" 
                   style="font-size:14px;font-weight:700;color:var(--text-muted)">
                +${items.length - 4}
              </div>` : ''}
          </div>
          <div class="order-meta">
            <p>${items.length} item${items.length !== 1 ? 's' : ''}</p>
            <strong>${items.map(i => i.name).slice(0,2).join(', ')}
              ${items.length > 2 ? ` +${items.length-2} more` : ''}
            </strong>
          </div>
          <div class="order-total">
            $${order.total.toFixed(2)}
          </div>
        </div>

        <!-- TRACKING BAR -->
        <div class="tracking-bar">
          <div class="tracking-steps">
            ${trackSteps.map(step => {
              const isDone   = step.states.includes(status) && 
                               step.label.toLowerCase() !== status;
              const isActive = step.label.toLowerCase() === status ||
                (step.label === 'Ordered');
              return `
                <div class="tracking-step ${isDone ? 'done' : ''} 
                            ${isActive ? 'active' : ''}">
                  <div class="tracking-dot">${step.icon}</div>
                  <span class="tracking-label">${step.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="order-card-footer">
          <button class="btn btn-outline btn-sm" 
                  onclick="viewOrderDetail('${order.id}')">
            👁️ View Details
          </button>
          ${status === 'confirmed' ? `
            <button class="btn btn-sm" 
                    style="background:var(--danger);color:#fff"
                    onclick="cancelOrder('${order.id}')">
              ✕ Cancel
            </button>` : ''}
          ${status === 'delivered' ? `
            <button class="btn btn-outline btn-sm" 
                    onclick="showToast('🔄 Return requested!')">
              🔄 Return
            </button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function filterOrders(status, tabEl) {
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.remove('active');
  });
  if (tabEl) tabEl.classList.add('active');

  const orders = getUserOrders();
  const filtered = status === 'all'
    ? orders
    : orders.filter(o => o.status === status);
  renderOrders(filtered);
}

// ==============================
// ORDER DETAIL MODAL
// ==============================
function viewOrderDetail(orderId) {
  const order = getOrderById(orderId);
  if (!order) return;

  const date = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const content = document.getElementById('orderDetailContent');
  if (!content) return;

  content.innerHTML = `
    <div style="margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;
                  align-items:center;margin-bottom:16px">
        <div>
          <div style="color:var(--accent);font-weight:700;
                      font-size:14px">${order.id}</div>
          <div style="color:var(--text-muted);
                      font-size:13px">${date}</div>
        </div>
        <span class="order-status status-${order.status}">
          ${order.status}
        </span>
      </div>

      <h4 style="margin-bottom:12px;font-size:15px">Items Ordered</h4>
      ${order.items.map(item => `
        <div style="display:flex;align-items:center;gap:14px;
                    padding:12px 0;border-bottom:1px solid var(--border)">
          <div style="width:48px;height:48px;background:var(--bg-primary);
                      border-radius:var(--radius-sm);display:flex;
                      align-items:center;justify-content:center;
                      font-size:24px;flex-shrink:0">
            ${item.emoji}
          </div>
          <div style="flex:1">
            <div style="font-weight:600;font-size:14px">${item.name}</div>
            <div style="color:var(--text-muted);font-size:12px">
              Qty: ${item.qty} × $${item.price}
            </div>
          </div>
          <div style="font-family:var(--font-heading);
                      font-size:16px;font-weight:700;color:var(--accent)">
            $${(item.price * item.qty).toFixed(2)}
          </div>
        </div>
      `).join('')}
    </div>

    <div style="background:var(--bg-primary);
                border-radius:var(--radius-md);padding:16px;
                margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;
                  font-size:14px;color:var(--text-muted);
                  margin-bottom:8px">
        <span>Subtotal</span>
        <span>$${order.subtotal.toFixed(2)}</span>
      </div>
      ${order.discount > 0 ? `
      <div style="display:flex;justify-content:space-between;
                  font-size:14px;color:var(--success);
                  margin-bottom:8px">
        <span>Discount</span>
        <span>-$${order.discount.toFixed(2)}</span>
      </div>` : ''}
      <div style="display:flex;justify-content:space-between;
                  font-size:14px;color:var(--text-muted);
                  margin-bottom:8px">
        <span>Tax</span>
        <span>$${order.tax.toFixed(2)}</span>
      </div>
      <hr class="divider">
      <div style="display:flex;justify-content:space-between;
                  font-size:18px;font-weight:800">
        <span>Total</span>
        <span style="color:var(--accent)">
          $${order.total.toFixed(2)}
        </span>
      </div>
    </div>

    ${order.delivery ? `
    <div style="background:var(--bg-primary);
                border-radius:var(--radius-md);padding:16px">
      <h4 style="font-size:14px;margin-bottom:10px">
        📦 Delivery Address
      </h4>
      <p style="font-size:13px;color:var(--text-muted);line-height:1.8">
        ${order.delivery.firstName} ${order.delivery.lastName}<br>
        ${order.delivery.address || 'N/A'}, 
        ${order.delivery.city || ''} 
        ${order.delivery.zip || ''}<br>
        📧 ${order.delivery.email || 'N/A'}
      </p>
    </div>` : ''}
  `;

  document.getElementById('orderDetailOverlay').classList.add('open');
  document.getElementById('orderDetailModal').classList.add('open');
}

function closeOrderDetail() {
  document.getElementById('orderDetailOverlay')
    ?.classList.remove('open');
  document.getElementById('orderDetailModal')
    ?.classList.remove('open');
}

function cancelOrder(orderId) {
  if (!confirm('Cancel this order?')) return;
  const orders = getOrders();
  const order  = orders.find(o => o.id === orderId);
  if (order) {
    order.status = 'cancelled';
    localStorage.setItem('orders', JSON.stringify(orders));
    renderOrders(getUserOrders());
    renderOrderStats();
    showToast('✅ Order cancelled successfully');
  }
}

// ==============================
// DASHBOARD PAGE
// ==============================
function renderDashStats() {
  const el = document.getElementById('dashStats');
  if (!el) return;

  const orders   = getUserOrders();
  const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  const spent    = orders.reduce((s, o) => s + o.total, 0);

  el.innerHTML = [
    { icon:'📦', num: orders.length,   label:'Orders' },
    { icon:'❤️', num: wishlist.length, label:'Wishlist' },
    { icon:'💰', num: `$${spent.toFixed(0)}`, label:'Spent' },
    { icon:'⭐', num: '4.9',           label:'Avg Rating' },
  ].map(s => `
    <div class="dash-stat-card">
      <div class="dash-stat-icon">${s.icon}</div>
      <div class="dash-stat-num">${s.num}</div>
      <div class="dash-stat-label">${s.label}</div>
    </div>
  `).join('');
}

function renderWishlist() {
  const grid = document.getElementById('wishlistGrid');
  if (!grid) return;

  const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

  if (wishlist.length === 0) {
    grid.innerHTML = `
      <div class="wishlist-empty">
        <div style="font-size:48px;margin-bottom:16px">🤍</div>
        <p>No items in wishlist yet.</p>
        <a href="index.html#products" 
           class="btn btn-primary" style="margin-top:16px">
          Browse Products →
        </a>
      </div>`;
    return;
  }

  grid.innerHTML = wishlist.map(p => `
    <div class="product-card">
      <div class="product-img-wrap">
        <span>${p.emoji}</span>
        ${p.badge ? `
          <span class="badge badge-${p.badge}" 
                style="position:absolute;top:12px;left:12px">
            ${p.badge}
          </span>` : ''}
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-footer">
          <span class="product-price">$${p.price}</span>
          <button class="product-add-btn" 
                  onclick="addToCartById(event, ${p.id})">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function showSection(section) {
  document.querySelectorAll('.dash-section').forEach(s => {
    s.style.display = 'none';
  });
  document.querySelectorAll('.sidebar-link').forEach(l => {
    l.classList.remove('active');
  });

  const target = document.getElementById(`section-${section}`);
  if (target) target.style.display = 'block';

  if (section === 'wishlist') renderWishlist();
}

// ==============================
// PROFILE EDIT
// ==============================
function loadProfile() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  // Fill sidebar
  const sidebarName  = document.getElementById('sidebarName');
  const sidebarEmail = document.getElementById('sidebarEmail');
  const roleBadge    = document.getElementById('userRoleBadge');

  if (sidebarName)  sidebarName.textContent  = user.name;
  if (sidebarEmail) sidebarEmail.textContent = user.email;
  if (roleBadge)    roleBadge.textContent    = 
    user.role === 'admin' ? '👑 Admin' : '✦ Member';

  // Fill form
  const fields = {
    profileFirstName: user.firstName || '',
    profileLastName:  user.lastName  || '',
    profileEmail:     user.email     || '',
    profilePhone:     user.phone     || '',
    profileAddress:   user.address   || '',
  };

  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
}

function toggleEdit() {
  const inputs  = document.querySelectorAll('#profileForm .form-input');
  const saveWrap = document.getElementById('saveBtnWrap');
  const isEditing = !inputs[0]?.disabled;

  inputs.forEach(input => {
    input.disabled = isEditing;
  });

  if (saveWrap) {
    saveWrap.style.display = isEditing ? 'none' : 'flex';
  }
}

function saveProfile() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) return;

  user.firstName = document.getElementById('profileFirstName')?.value || '';
  user.lastName  = document.getElementById('profileLastName')?.value  || '';
  user.name      = `${user.firstName} ${user.lastName}`.trim();
  user.phone     = document.getElementById('profilePhone')?.value     || '';
  user.address   = document.getElementById('profileAddress')?.value   || '';

  localStorage.setItem('currentUser', JSON.stringify(user));

  // Also update in users array
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const idx   = users.findIndex(u => u.id === user.id);
  if (idx > -1) {
    users[idx] = { ...users[idx], ...user };
    localStorage.setItem('users', JSON.stringify(users));
  }

  toggleEdit();
  showToast('✅ Profile updated successfully!');
}

function deleteAccount() {
  if (!confirm(
    'Are you sure? This will permanently delete your account!'
  )) return;

  const user  = JSON.parse(localStorage.getItem('currentUser'));
  const users = JSON.parse(localStorage.getItem('users')) || [];

  const updated = users.filter(u => u.id !== user.id);
  localStorage.setItem('users', JSON.stringify(updated));
  localStorage.removeItem('currentUser');

  showToast('Account deleted. Goodbye! 👋');
  setTimeout(() => window.location.href = 'index.html', 1500);
}

// ==============================
// INIT
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  // Orders page
  if (document.getElementById('ordersList')) {
    renderOrderStats();
    renderOrders(getUserOrders());

    const sidebarName  = document.getElementById('sidebarName');
    const sidebarEmail = document.getElementById('sidebarEmail');
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
      if (sidebarName)  sidebarName.textContent  = user.name;
      if (sidebarEmail) sidebarEmail.textContent = user.email;
    }
  }

  // Dashboard page
  if (document.getElementById('dashStats')) {
    loadProfile();
    renderDashStats();
  }
});