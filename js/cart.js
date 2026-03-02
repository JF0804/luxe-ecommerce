// ==============================
// CART.JS — Full Cart Logic
// ==============================

let appliedCoupon = null;
let selectedPayment = 'card';

const COUPONS = {
  'LUXE20': { discount: 20, type: 'percent', message: '20% discount applied!' },
  'SAVE10': { discount: 10, type: 'percent', message: '10% discount applied!' },
  'FLAT50': { discount: 50, type: 'fixed',   message: '$50 discount applied!' }
};

// ==============================
// GET / SAVE CART
// ==============================
function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  renderCart();
  updateSummary();
}

// ==============================
// ADD TO CART
// ==============================
function addToCartById(e, id) {
  if (e && e.stopPropagation) e.stopPropagation();

  const product = getProductById(id);
  if (!product) return;

  let cart = getCart();
  const existing = cart.find(c => c.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);

  // Button animation
  const btn = document.getElementById('add-' + id);
  if (btn) {
    btn.classList.add('added');
    btn.textContent = '✓';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.textContent = '+';
    }, 1200);
  }

  showToast(`🛒 ${product.name} added to cart!`);
}

// ==============================
// REMOVE FROM CART
// ==============================
function removeFromCart(id) {
  let cart = getCart().filter(c => c.id !== id);
  saveCart(cart);
  showToast('🗑️ Item removed from cart');
}

// ==============================
// CHANGE QUANTITY
// ==============================
function changeQty(id, delta) {
  let cart = getCart();
  const item = cart.find(c => c.id === id);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
    showToast('🗑️ Item removed from cart');
  }

  saveCart(cart);
}

// ==============================
// CLEAR CART
// ==============================
function clearCart() {
  if (!confirm('Are you sure you want to clear your cart?')) return;
  localStorage.removeItem('cart');
  appliedCoupon = null;
  updateCartCount();
  renderCart();
  updateSummary();
  showToast('🗑️ Cart cleared');
}

// ==============================
// RENDER CART ITEMS
// ==============================
function renderCart() {
  const list = document.getElementById('cartItemsList');
  const empty = document.getElementById('cartEmpty');
  const summary = document.getElementById('orderSummary');
  const countEl = document.getElementById('cartItemCount');
  const layout = document.getElementById('cartLayout');

  if (!list) return;

  const cart = getCart();

  // Update count
  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  if (countEl) countEl.textContent = `${totalItems} Item${totalItems !== 1 ? 's' : ''}`;

  if (cart.length === 0) {
    list.innerHTML = '';
    if (empty) empty.style.display = 'block';
    if (summary) summary.style.display = 'none';
    return;
  }

  if (empty) empty.style.display = 'none';
  if (summary) summary.style.display = 'block';

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-details">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price-unit">$${item.price} each</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <div class="cart-item-total">$${(item.price * item.qty).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');
}

// ==============================
// UPDATE ORDER SUMMARY
// ==============================
function updateSummary() {
  const cart = getCart();
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  let discount = 0;
  if (appliedCoupon) {
    const coupon = COUPONS[appliedCoupon];
    discount = coupon.type === 'percent'
      ? (subtotal * coupon.discount / 100)
      : coupon.discount;
  }

  const shipping = subtotal >= 75 ? 0 : 9.99;
  const taxable  = subtotal - discount;
  const tax      = taxable * 0.08;
  const total    = taxable + tax + shipping;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('summarySubtotal', `$${subtotal.toFixed(2)}`);
  set('summaryTax',      `$${tax.toFixed(2)}`);
  set('summaryTotal',    `$${total.toFixed(2)}`);
  set('summaryShipping', shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`);

  const discountRow = document.getElementById('discountRow');
  if (discountRow) {
    discountRow.style.display = discount > 0 ? 'flex' : 'none';
    set('summaryDiscount', `-$${discount.toFixed(2)}`);
  }
}

// ==============================
// COUPON
// ==============================
function applyCoupon() {
  const input = document.getElementById('couponInput');
  const code  = input?.value.trim().toUpperCase();

  if (!code) {
    showToast('⚠️ Enter a coupon code', 'error');
    return;
  }

  if (COUPONS[code]) {
    appliedCoupon = code;
    updateSummary();
    const successEl = document.getElementById('couponSuccess');
    const msgEl     = document.getElementById('couponMessage');
    if (successEl) successEl.style.display = 'block';
    if (msgEl) msgEl.textContent = COUPONS[code].message;
    showToast(`🎉 Coupon "${code}" applied!`);
  } else {
    showToast('❌ Invalid coupon code', 'error');
  }
}

function useCoupon(code) {
  const input = document.getElementById('couponInput');
  if (input) input.value = code;
  applyCoupon();
}

// ==============================
// WISHLIST
// ==============================
function toggleWishlist(e, id) {
  if (e && e.stopPropagation) e.stopPropagation();

  let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  const product = getProductById(id);
  const btn = document.getElementById('wish-' + id);
  const idx = wishlist.findIndex(w => w.id === id);

  if (idx > -1) {
    wishlist.splice(idx, 1);
    if (btn) btn.textContent = '🤍';
    showToast('💔 Removed from wishlist');
  } else {
    wishlist.push(product);
    if (btn) btn.textContent = '❤️';
    showToast(`❤️ ${product.name} added to wishlist!`);
  }

  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistCount();
}

// ==============================
// CHECKOUT FLOW
// ==============================
function proceedToCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('⚠️ Your cart is empty!', 'error');
    return;
  }

  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    showToast('⚠️ Please login to checkout', 'error');
    setTimeout(() => window.location.href = 'login.html', 1500);
    return;
  }

  // Pre-fill user info
  if (document.getElementById('shipFirstName')) {
    document.getElementById('shipFirstName').value = user.firstName || '';
    document.getElementById('shipLastName').value  = user.lastName  || '';
    document.getElementById('shipEmail').value     = user.email     || '';
  }

  openCheckout();
}

function openCheckout() {
  document.getElementById('checkoutOverlay').classList.add('open');
  document.getElementById('checkoutModal').classList.add('open');
  goToStep(1);
}

function closeCheckout() {
  document.getElementById('checkoutOverlay').classList.remove('open');
  document.getElementById('checkoutModal').classList.remove('open');
}

// ==============================
// CHECKOUT STEPS
// ==============================
function goToStep(step) {
  [1, 2, 3].forEach(n => {
    const stepEl = document.getElementById(`checkoutStep${n}`);
    const btnEl  = document.getElementById(`step${n}Btn`);
    if (stepEl) stepEl.style.display = n === step ? 'block' : 'none';
    if (btnEl) {
      btnEl.classList.remove('active', 'done');
      if (n === step) btnEl.classList.add('active');
      if (n < step)  btnEl.classList.add('done');
    }
  });

  if (step === 3) renderOrderReview();
}

// ==============================
// PAYMENT METHOD
// ==============================
function selectPayment(method, btn) {
  selectedPayment = method;

  document.querySelectorAll('.payment-tab').forEach(t => {
    t.classList.remove('active');
  });
  btn.classList.add('active');

  document.getElementById('cardForm').style.display = method === 'card' ? 'block' : 'none';
  document.getElementById('upiForm').style.display  = method === 'upi'  ? 'block' : 'none';
  document.getElementById('codForm').style.display  = method === 'cod'  ? 'block' : 'none';
}

// FORMAT CARD INPUT
function formatCardNumber(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 4);
  if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
  input.value = val;
}

// ==============================
// ORDER REVIEW
// ==============================
function renderOrderReview() {
  const cart     = getCart();
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  let discount   = 0;

  if (appliedCoupon && COUPONS[appliedCoupon]) {
    const c = COUPONS[appliedCoupon];
    discount = c.type === 'percent' ? subtotal * c.discount / 100 : c.discount;
  }

  const tax   = (subtotal - discount) * 0.08;
  const total = subtotal - discount + tax;

  const reviewEl = document.getElementById('orderReview');
  if (!reviewEl) return;

  reviewEl.innerHTML = `
    <div style="margin-bottom:16px">
      ${cart.map(item => `
        <div class="review-item">
          <div class="review-emoji">${item.emoji}</div>
          <div class="review-info">
            <div class="name">${item.name}</div>
            <div class="qty">Qty: ${item.qty}</div>
          </div>
          <div class="review-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>
      `).join('')}
    </div>
    <div style="background:var(--bg-primary);border-radius:var(--radius-md);padding:16px">
      <div class="price-row" style="margin-bottom:8px">
        <span>Subtotal</span><span>$${subtotal.toFixed(2)}</span>
      </div>
      ${discount > 0 ? `
      <div class="price-row" style="margin-bottom:8px;color:var(--success)">
        <span>Discount</span><span>-$${discount.toFixed(2)}</span>
      </div>` : ''}
      <div class="price-row" style="margin-bottom:8px">
        <span>Tax (8%)</span><span>$${tax.toFixed(2)}</span>
      </div>
      <hr class="divider">
      <div class="price-row" style="font-size:18px;font-weight:800;color:var(--text-primary)">
        <span>Total</span>
        <span style="color:var(--accent)">$${total.toFixed(2)}</span>
      </div>
    </div>
    <div style="margin-top:16px;padding:14px;background:rgba(201,168,76,0.06);border:1px solid rgba(201,168,76,0.2);border-radius:var(--radius-md);font-size:13px;color:var(--text-muted)">
      📦 Payment: <strong style="color:var(--text-primary)">${selectedPayment.toUpperCase()}</strong> &nbsp;|&nbsp;
      🚚 Delivery: <strong style="color:var(--text-primary)">3-5 Business Days</strong>
    </div>
  `;
}

// ==============================
// PLACE ORDER
// ==============================
function placeOrder() {
  const cart = getCart();
  const user = JSON.parse(localStorage.getItem('currentUser'));

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  let discount = 0;
  if (appliedCoupon && COUPONS[appliedCoupon]) {
    const c = COUPONS[appliedCoupon];
    discount = c.type === 'percent' ? subtotal * c.discount / 100 : c.discount;
  }
  const tax   = (subtotal - discount) * 0.08;
  const total = subtotal - discount + tax;

  // Create order object
  const order = {
    id: 'ORD-' + Date.now(),
    userId: user?.id,
    items: cart,
    subtotal,
    discount,
    tax,
    total,
    paymentMethod: selectedPayment,
    coupon: appliedCoupon,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    delivery: {
      firstName: document.getElementById('shipFirstName')?.value,
      lastName:  document.getElementById('shipLastName')?.value,
      email:     document.getElementById('shipEmail')?.value,
      phone:     document.getElementById('shipPhone')?.value,
      address:   document.getElementById('shipAddress')?.value,
      city:      document.getElementById('shipCity')?.value,
      zip:       document.getElementById('shipZip')?.value,
    }
  };

  // Save order
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.unshift(order);
  localStorage.setItem('orders', JSON.stringify(orders));

  // Clear cart
  localStorage.removeItem('cart');
  appliedCoupon = null;
  updateCartCount();

  // Close modal
  closeCheckout();

  // Show success
  showOrderSuccess(order.id);
}

// ==============================
// ORDER SUCCESS
// ==============================
function showOrderSuccess(orderId) {
  const successHTML = `
    <div style="
      text-align:center;
      padding:80px 40px;
      animation: fadeUp 0.5s ease;
    ">
      <div style="font-size:80px;margin-bottom:24px">🎉</div>
      <h2 style="font-family:var(--font-heading);font-size:36px;margin-bottom:12px">
        Order Placed!
      </h2>
      <p style="color:var(--text-muted);font-size:16px;margin-bottom:8px">
        Thank you for shopping with LUXE
      </p>
      <p style="color:var(--accent);font-size:14px;font-weight:700;margin-bottom:32px">
        Order ID: ${orderId}
      </p>
      <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
        <a href="orders.html" class="btn btn-primary">View My Orders →</a>
        <a href="index.html" class="btn btn-outline">Continue Shopping</a>
      </div>
    </div>
  `;

  const layout = document.getElementById('cartLayout');
  if (layout) layout.innerHTML = successHTML;
}

// ==============================
// OPEN CART (from navbar)
// ==============================
function openCart() {
  window.location.href = 'cart.html';
}

// ==============================
// INIT CART PAGE
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateSummary();
});