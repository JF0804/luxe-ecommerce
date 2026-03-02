// ==============================
// ADMIN.JS — Admin Panel Logic
// ==============================

// ---- GUARD: Only admin can access ----
document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    window.location.href = 'login.html';
    return;
  }
  if (user.role !== 'admin') {
    showToast('⚠️ Admin access only!', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return;
  }

  // Set welcome message
  const welcomeEl = document.getElementById('adminWelcome');
  if (welcomeEl) welcomeEl.textContent = `👑 ${user.name}`;

  // Set date
  const dateEl = document.getElementById('adminDate');
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric',
    month: 'long', day: 'numeric'
  });

  initDashboard();
});

// ==============================
// NAVIGATION
// ==============================
function showAdminSection(section, btn) {
  // Hide all sections
  document.querySelectorAll('.admin-section').forEach(s => {
    s.style.display = 'none';
  });

  // Remove active from all nav buttons
  document.querySelectorAll('.admin-nav-btn').forEach(b => {
    b.classList.remove('active');
  });

  // Show target section
  const target = document.getElementById(`admin-${section}`);
  if (target) target.style.display = 'block';

  // Set active nav button
  if (btn) {
    btn.classList.add('active');
  } else {
    document.querySelectorAll('.admin-nav-btn').forEach(b => {
      if (b.textContent.toLowerCase().includes(section)) {
        b.classList.add('active');
      }
    });
  }

  // Render section content
  switch(section) {
    case 'dashboard':  initDashboard();     break;
    case 'products':   renderAdminProducts(getAllProducts()); break;
    case 'orders':     renderAdminOrders(getOrders());   break;
    case 'users':      renderAdminUsers(getUsers());     break;
    case 'analytics':  initAnalytics();     break;
  }
}

// ==============================
// HELPERS
// ==============================
function getUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}

// ==============================
// DASHBOARD INIT
// ==============================
function initDashboard() {
  renderKPIs();
  renderRevenueChart();
  renderCategoryChart();
  renderRecentOrders();
}

// ==============================
// KPI CARDS
// ==============================
function renderKPIs() {
  const orders   = getOrders();
  const products = getAllProducts();
  const users    = getUsers();
  const revenue  = orders.reduce((s, o) => s + (o.total || 0), 0);

  const kpis = [
    {
      icon: '💰', label: 'Total Revenue',
      value: `$${revenue.toFixed(0)}`,
      change: '+12.5%', dir: 'up',
      iconClass: 'kpi-icon-gold'
    },
    {
      icon: '🛒', label: 'Total Orders',
      value: orders.length,
      change: '+8.2%', dir: 'up',
      iconClass: 'kpi-icon-blue'
    },
    {
      icon: '👥', label: 'Total Users',
      value: users.length,
      change: '+4.1%', dir: 'up',
      iconClass: 'kpi-icon-green'
    },
    {
      icon: '📦', label: 'Products',
      value: products.length,
      change: '+2 new', dir: 'up',
      iconClass: 'kpi-icon-purple'
    },
  ];

  const grid = document.getElementById('kpiGrid');
  if (!grid) return;

  grid.innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-icon ${k.iconClass}">${k.icon}</div>
      <div class="kpi-info">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-change ${k.dir}">
          ${k.dir === 'up' ? '▲' : '▼'} ${k.change}
        </div>
      </div>
    </div>
  `).join('');
}

// ==============================
// REVENUE CHART (Canvas)
// ==============================
function renderRevenueChart() {
  const canvas = document.getElementById('revenueChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const days    = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const data    = [420, 380, 510, 290, 680, 750, 620];
  const max     = Math.max(...data);
  const W       = canvas.offsetWidth || 500;
  const H       = 200;
  canvas.width  = W;
  canvas.height = H;

  const pad    = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const barW   = (chartW / days.length) * 0.5;
  const gap    = chartW / days.length;

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth   = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();

    // Y labels
    ctx.fillStyle = '#666';
    ctx.font      = '11px DM Sans, sans-serif';
    ctx.textAlign = 'right';
    const val = Math.round(max - (max / 4) * i);
    ctx.fillText(`$${val}`, pad.left - 6, y + 4);
  }

  // Bars
  data.forEach((val, i) => {
    const x   = pad.left + i * gap + (gap - barW) / 2;
    const barH = (val / max) * chartH;
    const y    = pad.top + chartH - barH;

    // Gradient
    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, 'rgba(201,168,76,0.9)');
    grad.addColorStop(1, 'rgba(201,168,76,0.2)');

    ctx.fillStyle   = grad;
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0])
      : ctx.rect(x, y, barW, barH);
    ctx.fill();

    // Value on top
    ctx.fillStyle = 'rgba(201,168,76,0.9)';
    ctx.font      = '11px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`$${val}`, x + barW / 2, y - 6);

    // Day label
    ctx.fillStyle = '#666';
    ctx.fillText(days[i], x + barW / 2, H - 10);
  });
}

// ==============================
// CATEGORY PIE CHART
// ==============================
function renderCategoryChart() {
  const canvas = document.getElementById('categoryChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const categories = ['Electronics','Fashion','Beauty','Home'];
  const data       = [35, 30, 20, 15];
  const colors     = [
    'rgba(201,168,76,0.9)',
    'rgba(74,158,255,0.9)',
    'rgba(82,200,138,0.9)',
    'rgba(168,85,247,0.9)'
  ];

  const W = canvas.offsetWidth || 260;
  const H = 200;
  canvas.width  = W;
  canvas.height = H;

  const cx = W / 2;
  const cy = H / 2 - 10;
  const r  = Math.min(cx, cy) - 20;

  let startAngle = -Math.PI / 2;
  const total    = data.reduce((s, v) => s + v, 0);

  data.forEach((val, i) => {
    const slice = (val / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth   = 2;
    ctx.stroke();
    startAngle += slice;
  });

  // Center hole (donut)
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, 2 * Math.PI);
  ctx.fillStyle = '#141414';
  ctx.fill();

  // Center label
  ctx.fillStyle = '#f0ede8';
  ctx.font      = 'bold 14px DM Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sales', cx, cy - 4);
  ctx.fillStyle = 'rgba(201,168,76,0.9)';
  ctx.font      = 'bold 20px Playfair Display, serif';
  ctx.fillText('100%', cx, cy + 16);

  // Legend
  const legendY = H - 10;
  categories.forEach((cat, i) => {
    const lx = (W / categories.length) * i + 10;
    ctx.fillStyle   = colors[i];
    ctx.fillRect(lx, legendY - 8, 10, 10);
    ctx.fillStyle   = '#888';
    ctx.font        = '10px DM Sans, sans-serif';
    ctx.textAlign   = 'left';
    ctx.fillText(`${data[i]}%`, lx + 14, legendY);
  });
}

// ==============================
// RECENT ORDERS TABLE
// ==============================
function renderRecentOrders() {
  const el = document.getElementById('recentOrdersTable');
  if (!el) return;

  const orders = getOrders().slice(0, 5);

  if (orders.length === 0) {
    el.innerHTML = `
      <div style="text-align:center;padding:40px;
                  color:var(--text-muted)">
        No orders yet. 
        <a href="index.html" style="color:var(--accent)">
          Go shop!
        </a>
      </div>`;
    return;
  }

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td style="color:var(--accent);font-weight:700;
                       font-size:12px">${o.id}</td>
            <td>${o.delivery?.firstName || 'Guest'} 
                ${o.delivery?.lastName  || ''}</td>
            <td>${o.items?.length || 0} items</td>
            <td style="font-family:var(--font-heading);
                       font-weight:700;color:var(--accent)">
              $${o.total.toFixed(2)}
            </td>
            <td>
              <span class="order-status status-${o.status}">
                ${o.status}
              </span>
            </td>
            <td style="color:var(--text-muted);font-size:13px">
              ${new Date(o.createdAt).toLocaleDateString()}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ==============================
// ADMIN PRODUCTS TABLE
// ==============================
function renderAdminProducts(products) {
  const el = document.getElementById('productsTable');
  if (!el) return;

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Brand</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Badge</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(p => `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:12px">
                <div class="table-emoji">${p.emoji}</div>
                <div>
                  <div style="font-weight:600;font-size:14px">
                    ${p.name}
                  </div>
                  <div style="font-size:12px;color:var(--text-muted)">
                    ID: ${p.id}
                  </div>
                </div>
              </div>
            </td>
            <td style="color:var(--text-muted)">${p.brand}</td>
            <td>
              <span class="badge badge-hot" 
                    style="font-size:10px">
                ${p.category}
              </span>
            </td>
            <td>
              <span style="font-weight:700;color:var(--accent)">
                $${p.price}
              </span>
              ${p.oldPrice ? `
                <span style="font-size:12px;
                             color:var(--text-muted);
                             text-decoration:line-through;
                             margin-left:4px">
                  $${p.oldPrice}
                </span>` : ''}
            </td>
            <td>
              <span style="color:${p.stock < 10 ? 'var(--danger)' : 'var(--success)'}">
                ${p.stock}
              </span>
            </td>
            <td>
              ${p.badge ? `
                <span class="badge badge-${p.badge}">
                  ${p.badge}
                </span>` : 
                '<span style="color:var(--text-muted)">—</span>'}
            </td>
            <td>
              <button class="tbl-btn" 
                      onclick="editProduct(${p.id})">
                ✏️ Edit
              </button>
              <button class="tbl-btn tbl-btn-danger" 
                      onclick="deleteProduct(${p.id})">
                🗑️
              </button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function searchAdminProducts(query) {
  const results = searchProducts(query);
  renderAdminProducts(results);
}

function filterAdminProducts(category) {
  const results = getProductsByCategory(category);
  renderAdminProducts(results);
}

// ==============================
// PRODUCT MODAL
// ==============================
function openProductModal(id = null) {
  const title = document.getElementById('productModalTitle');
  if (title) title.textContent = id ? 'Edit Product' : 'Add Product';

  if (id) {
    const p = getProductById(id);
    if (p) {
      document.getElementById('editProductId').value  = p.id;
      document.getElementById('pName').value          = p.name;
      document.getElementById('pBrand').value         = p.brand;
      document.getElementById('pPrice').value         = p.price;
      document.getElementById('pOldPrice').value      = p.oldPrice || '';
      document.getElementById('pCategory').value      = p.category;
      document.getElementById('pBadge').value         = p.badge || '';
      document.getElementById('pEmoji').value         = p.emoji;
      document.getElementById('pStock').value         = p.stock;
      document.getElementById('pDescription').value   = p.description || '';
    }
  } else {
    document.getElementById('editProductId').value = '';
    document.getElementById('pName').value         = '';
    document.getElementById('pBrand').value        = '';
    document.getElementById('pPrice').value        = '';
    document.getElementById('pOldPrice').value     = '';
    document.getElementById('pEmoji').value        = '';
    document.getElementById('pStock').value        = '';
    document.getElementById('pDescription').value  = '';
  }

  document.getElementById('productModalOverlay').classList.add('open');
  document.getElementById('productModal').classList.add('open');
}

function closeProductModal() {
  document.getElementById('productModalOverlay').classList.remove('open');
  document.getElementById('productModal').classList.remove('open');
}

function editProduct(id) {
  openProductModal(id);
}

function saveProduct() {
  const editId  = document.getElementById('editProductId').value;
  const name    = document.getElementById('pName').value.trim();
  const brand   = document.getElementById('pBrand').value.trim();
  const price   = parseFloat(document.getElementById('pPrice').value);
  const oldPrice= parseFloat(document.getElementById('pOldPrice').value) || null;
  const category= document.getElementById('pCategory').value;
  const badge   = document.getElementById('pBadge').value || null;
  const emoji   = document.getElementById('pEmoji').value.trim() || '📦';
  const stock   = parseInt(document.getElementById('pStock').value) || 0;
  const desc    = document.getElementById('pDescription').value.trim();

  if (!name || !brand || !price) {
    showToast('⚠️ Name, Brand and Price are required!', 'error');
    return;
  }

  let products = getAllProducts();

  if (editId) {
    // Update existing
    const idx = products.findIndex(p => p.id === parseInt(editId));
    if (idx > -1) {
      products[idx] = {
        ...products[idx], name, brand, price,
        oldPrice, category, badge, emoji,
        stock, description: desc
      };
      showToast(`✅ "${name}" updated!`);
    }
  } else {
    // Add new
    const newProduct = {
      id: Date.now(), name, brand, price,
      oldPrice, category, badge, emoji,
      stock, description: desc,
      rating: 5.0, reviews: 0
    };
    products.unshift(newProduct);
    showToast(`✅ "${name}" added!`);
  }

  localStorage.setItem('products', JSON.stringify(products));
  closeProductModal();
  renderAdminProducts(getAllProducts());
  renderKPIs();
}

function deleteProduct(id) {
  const p = getProductById(id);
  if (!confirm(`Delete "${p?.name}"? This cannot be undone.`)) return;

  let products = getAllProducts().filter(p => p.id !== id);
  localStorage.setItem('products', JSON.stringify(products));
  renderAdminProducts(products);
  renderKPIs();
  showToast(`🗑️ Product deleted`);
}

// ==============================
// ADMIN ORDERS TABLE
// ==============================
function renderAdminOrders(orders) {
  const el = document.getElementById('ordersTable');
  if (!el) return;

  if (orders.length === 0) {
    el.innerHTML = `
      <div style="text-align:center;padding:40px;
                  color:var(--text-muted)">
        No orders found.
      </div>`;
    return;
  }

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
          <th>Payment</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td style="color:var(--accent);font-weight:700;
                       font-size:12px">${o.id}</td>
            <td>
              <div style="font-weight:600">
                ${o.delivery?.firstName || 'Guest'} 
                ${o.delivery?.lastName  || ''}
              </div>
              <div style="font-size:12px;color:var(--text-muted)">
                ${o.delivery?.email || ''}
              </div>
            </td>
            <td>
              <div style="display:flex;gap:4px">
                ${(o.items || []).slice(0,3).map(i => `
                  <span style="font-size:18px">${i.emoji}</span>
                `).join('')}
                ${(o.items||[]).length > 3 ? 
                  `<span style="color:var(--text-muted);
                               font-size:12px">
                    +${o.items.length-3}
                  </span>` : ''}
              </div>
            </td>
            <td style="font-family:var(--font-heading);
                       font-weight:700;color:var(--accent)">
              $${o.total.toFixed(2)}
            </td>
            <td style="text-transform:uppercase;
                       font-size:12px;font-weight:600;
                       color:var(--text-muted)">
              ${o.paymentMethod || 'N/A'}
            </td>
            <td>
              <select class="status-select status-${o.status}" 
                      onchange="updateOrderStatus('${o.id}', this.value)"
                      style="color:${getStatusColor(o.status)}">
                <option value="confirmed" 
                  ${o.status==='confirmed' ? 'selected' : ''}>
                  Confirmed
                </option>
                <option value="shipped" 
                  ${o.status==='shipped' ? 'selected' : ''}>
                  Shipped
                </option>
                <option value="delivered" 
                  ${o.status==='delivered' ? 'selected' : ''}>
                  Delivered
                </option>
                <option value="cancelled" 
                  ${o.status==='cancelled' ? 'selected' : ''}>
                  Cancelled
                </option>
              </select>
            </td>
            <td style="color:var(--text-muted);font-size:13px">
              ${new Date(o.createdAt).toLocaleDateString()}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function getStatusColor(status) {
  const colors = {
    confirmed: '#4a9eff',
    shipped:   '#c9a84c',
    delivered: '#52c88a',
    cancelled: '#e05252'
  };
  return colors[status] || '#888';
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const order  = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    localStorage.setItem('orders', JSON.stringify(orders));
    showToast(`✅ Order ${orderId} → ${newStatus}`);
  }
}

function searchAdminOrders(query) {
  const q      = query.toLowerCase();
  const orders = getOrders().filter(o =>
    o.id.toLowerCase().includes(q) ||
    (o.delivery?.firstName || '').toLowerCase().includes(q) ||
    (o.delivery?.lastName  || '').toLowerCase().includes(q) ||
    (o.delivery?.email     || '').toLowerCase().includes(q)
  );
  renderAdminOrders(orders);
}

function filterAdminOrders(status) {
  const orders = status === 'all'
    ? getOrders()
    : getOrders().filter(o => o.status === status);
  renderAdminOrders(orders);
}

// ==============================
// ADMIN USERS TABLE
// ==============================
function renderAdminUsers(users) {
  const el = document.getElementById('usersTable');
  if (!el) return;

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>User</th>
          <th>Email</th>
          <th>Role</th>
          <th>Orders</th>
          <th>Total Spent</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${users.map(u => {
          const userOrders = getOrders().filter(o => o.userId === u.id);
          const spent = userOrders.reduce((s, o) => s + o.total, 0);
          return `
            <tr>
              <td>
                <div style="display:flex;align-items:center;gap:10px">
                  <div style="width:36px;height:36px;
                              border-radius:50%;
                              background:rgba(201,168,76,0.15);
                              border:1px solid rgba(201,168,76,0.3);
                              display:flex;align-items:center;
                              justify-content:center;font-size:18px">
                    ${u.avatar || '👤'}
                  </div>
                  <div>
                    <div style="font-weight:600;font-size:14px">
                      ${u.name}
                    </div>
                    <div style="font-size:11px;
                                color:var(--text-muted)">
                      ID: ${u.id}
                    </div>
                  </div>
                </div>
              </td>
              <td style="color:var(--text-muted);font-size:13px">
                ${u.email}
              </td>
              <td>
                <span class="badge ${u.role === 'admin' ? 
                  'badge-hot' : 'badge-new'}">
                  ${u.role}
                </span>
              </td>
              <td style="text-align:center;font-weight:600">
                ${userOrders.length}
              </td>
              <td style="font-family:var(--font-heading);
                         font-weight:700;color:var(--accent)">
                $${spent.toFixed(2)}
              </td>
              <td style="color:var(--text-muted);font-size:13px">
                ${new Date(u.createdAt || Date.now())
                  .toLocaleDateString()}
              </td>
              <td>
                <button class="tbl-btn" 
                        onclick="toggleUserRole(${u.id})">
                  ${u.role === 'admin' ? 
                    '👤 Make User' : '👑 Make Admin'}
                </button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function searchAdminUsers(query) {
  const q     = query.toLowerCase();
  const users = getUsers().filter(u =>
    u.name.toLowerCase().includes(q) ||
    u.email.toLowerCase().includes(q)
  );
  renderAdminUsers(users);
}

function toggleUserRole(userId) {
  const users = getUsers();
  const user  = users.find(u => u.id === userId);
  if (!user) return;

  user.role = user.role === 'admin' ? 'user' : 'admin';
  localStorage.setItem('users', JSON.stringify(users));
  renderAdminUsers(users);
  showToast(`✅ ${user.name} is now ${user.role}`);
}

// ==============================
// ANALYTICS
// ==============================
function initAnalytics() {
  renderMonthlyChart();
  renderOrdersChart();
  renderAnalyticsStats();
}

function renderMonthlyChart() {
  const canvas = document.getElementById('monthlyChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  const data   = [
    1200,1800,1400,2100,1900,2800,
    2400,3100,2700,3400,3000,3800
  ];
  const max    = Math.max(...data);
  const W      = canvas.offsetWidth || 500;
  const H      = 250;
  canvas.width  = W;
  canvas.height = H;

  const pad    = { top:20, right:20, bottom:40, left:60 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top  - pad.bottom;

  ctx.clearRect(0, 0, W, H);

  // Grid & Y labels
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth   = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#555';
    ctx.font      = '11px DM Sans, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `$${Math.round(max - (max/4)*i)}`,
      pad.left - 8, y + 4
    );
  }

  // Line chart
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(201,168,76,0.9)';
  ctx.lineWidth   = 2.5;

  data.forEach((val, i) => {
    const x = pad.left + (i / (data.length-1)) * chartW;
    const y = pad.top  + chartH - (val / max) * chartH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Fill area under line
  ctx.lineTo(pad.left + chartW, pad.top + chartH);
  ctx.lineTo(pad.left, pad.top + chartH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, pad.top, 0, H);
  grad.addColorStop(0, 'rgba(201,168,76,0.2)');
  grad.addColorStop(1, 'rgba(201,168,76,0.0)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Dots & X labels
  data.forEach((val, i) => {
    const x = pad.left + (i / (data.length-1)) * chartW;
    const y = pad.top  + chartH - (val / max) * chartH;

    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle   = 'rgba(201,168,76,1)';
    ctx.fill();
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth   = 2;
    ctx.stroke();

    ctx.fillStyle = '#555';
    ctx.font      = '10px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(months[i], x, H - 8);
  });
}

function renderOrdersChart() {
  const canvas = document.getElementById('ordersChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const data = [3, 7, 5, 9, 6, 12, 8];
  const max  = Math.max(...data);
  const W    = canvas.offsetWidth || 500;
  const H    = 250;
  canvas.width  = W;
  canvas.height = H;

  const pad    = { top:20, right:20, bottom:40, left:40 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top  - pad.bottom;
  const barW   = (chartW / days.length) * 0.5;
  const gap    = chartW / days.length;

  ctx.clearRect(0, 0, W, H);

  data.forEach((val, i) => {
    const x    = pad.left + i * gap + (gap - barW) / 2;
    const barH = (val / max) * chartH;
    const y    = pad.top + chartH - barH;

    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, 'rgba(74,158,255,0.9)');
    grad.addColorStop(1, 'rgba(74,158,255,0.2)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0])
      : ctx.rect(x, y, barW, barH);
    ctx.fill();

    ctx.fillStyle = 'rgba(74,158,255,0.9)';
    ctx.font      = '11px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(val, x + barW / 2, y - 6);

    ctx.fillStyle = '#555';
    ctx.fillText(days[i], x + barW / 2, H - 10);
  });
}

function renderAnalyticsStats() {
  const el = document.getElementById('analyticsStats');
  if (!el) return;

  const orders   = getOrders();
  const revenue  = orders.reduce((s, o) => s + (o.total || 0), 0);
  const avgOrder = orders.length ? revenue / orders.length : 0;
  const products = getAllProducts();
  const lowStock = products.filter(p => p.stock < 10).length;

  const stats = [
    { num: `$${revenue.toFixed(0)}`,     label: 'Total Revenue' },
    { num: `$${avgOrder.toFixed(0)}`,    label: 'Avg Order Value' },
    { num: `${orders.length}`,           label: 'Total Orders' },
    { num: `${lowStock}`,                label: 'Low Stock Items' },
  ];

  el.innerHTML = stats.map(s => `
    <div class="analytics-stat">
      <div class="num">${s.num}</div>
      <div class="label">${s.label}</div>
    </div>
  `).join('');
}
