/* Global site script:
   - updateCartCount() keeps the cart badge updated
   - Handles Add-to-cart from listing and detail pages
   - Cart page: render, remove, clear, checkout
*/

(function () {
  // helper: read/write cart to localStorage
  function getCart() {
    try { return JSON.parse(localStorage.getItem('cart')) || []; }
    catch (e) { return []; }
  }
  function setCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)); }

  // Update cart count in all pages
  function updateCartCount() {
    const countEls = document.querySelectorAll('#cart-count');
    const cart = getCart();
    const totalItems = cart.reduce((s, it) => s + (it.qty || 1), 0);
    countEls.forEach(el => el.textContent = totalItems);
  }

  // Add a product object: { name, price, img, qty }
  function addToCart(product) {
    const cart = getCart();
    // If same name+price exists, increment qty
    const matchIndex = cart.findIndex(c => c.name === product.name && c.price === product.price);
    if (matchIndex > -1) {
      cart[matchIndex].qty = (cart[matchIndex].qty || 1) + (product.qty || 1);
    } else {
      cart.push(product);
    }
    setCart(cart);
    updateCartCount();
  }

  // Handle DOMContentLoaded
  document.addEventListener('DOMContentLoaded', function () {
    updateCartCount();

    /* 1) Listing page "Add to Cart" buttons (buttons with class .add-to-cart) */
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function (e) {
        const name = btn.getAttribute('data-name') || btn.dataset.name;
        const price = parseFloat(btn.getAttribute('data-price') || btn.dataset.price) || 0;
        const img = btn.getAttribute('data-img') || btn.dataset.img || '';
        addToCart({ name, price, img, qty: 1 });
        // small feedback
        btn.textContent = 'Added ✓';
        btn.disabled = true;
        setTimeout(() => { btn.textContent = 'Add to Cart'; btn.disabled = false; }, 800);
      });
    });

    /* 2) Product detail page Add to Cart */
    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const nameEl = document.getElementById('productName');
        const priceEl = document.getElementById('productPrice');
        const imgEl = document.getElementById('productImg');
        const qtyEl = document.getElementById('productQty');

        const name = nameEl ? nameEl.textContent.trim() : 'Product';
        const price = priceEl ? parseFloat((priceEl.textContent || '0').replace('$', '').trim()) || 0 : 0;
        const img = imgEl ? imgEl.src : '';
        const qty = qtyEl ? Math.max(1, parseInt(qtyEl.value) || 1) : 1;

        if (qty <= 0) { alert('Quantity must be at least 1'); return; }
        addToCart({ name, price, img, qty });

        // feedback alert if exists
        const alertBox = document.getElementById('cartAlert');
        if (alertBox) {
          alertBox.classList.remove('d-none');
          setTimeout(() => alertBox.classList.add('d-none'), 1400);
        }
      });
    }

    /* 3) Render cart page if present */
    const cartContainer = document.getElementById('cartContainer');
    if (cartContainer) renderCartPage();

    /* 4) Clear cart & checkout buttons (on cart page) */
    const clearBtn = document.getElementById('clearCart');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Clear all items from cart?')) return;
        setCart([]);
        updateCartCount();
        renderCartPage();
      });
    }
    const checkoutBtn = document.getElementById('checkout');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        const cart = getCart();
        if (cart.length === 0) { alert('Your cart is empty'); return; }
        // For now: just clear cart and show a message (replace with real checkout)
        setCart([]);
        updateCartCount();
        renderCartPage();
        const msg = document.getElementById('cartMsg');
        if (msg) msg.innerHTML = '<div class="alert alert-success">✅ Thank you! Your order was placed (demo). We cleared the cart.</div>';
      });
    }
  });

  // Renders the cart table inside #cartContainer
  function renderCartPage() {
    const container = document.getElementById('cartContainer');
    if (!container) return;
    const cart = getCart();

    if (cart.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">Your cart is empty. <a href="products.html">Browse products</a>.</p>';
      return;
    }

    let total = 0;
    const rows = cart.map((item, idx) => {
      const qty = item.qty || 1;
      const line = (parseFloat(item.price) || 0) * qty;
      total += line;
      return `
        <tr data-idx="${idx}">
          <td style="width:100px"><img src="${item.img}" alt="${item.name}" style="width:88px;height:60px;object-fit:cover;border-radius:6px"></td>
          <td>${item.name}</td>
          <td>$${(parseFloat(item.price)||0).toFixed(2)}</td>
          <td><input class="form-control form-control-sm cart-qty" data-idx="${idx}" value="${qty}" type="number" min="1" style="width:80px"></td>
          <td class="line-total">$${line.toFixed(2)}</td>
          <td><button class="btn btn-sm btn-outline-danger remove-item" data-idx="${idx}">Remove</button></td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <table class="table align-middle">
        <thead><tr><th></th><th>Product</th><th>Price</th><th>Qty</th><th>Line</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr><td colspan="4" class="text-end fw-bold">Total</td><td class="fw-bold">$${total.toFixed(2)}</td><td></td></tr>
        </tfoot>
      </table>
    `;

    // Wire up qty change handlers
    container.querySelectorAll('.cart-qty').forEach(input => {
      input.addEventListener('change', function () {
        const idx = parseInt(this.dataset.idx);
        let val = parseInt(this.value) || 1;
        if (val < 1) val = 1;
        const cart = getCart();
        cart[idx].qty = val;
        setCart(cart);
        updateCartCount();
        renderCartPage();
      });
    });

    // remove handlers
    container.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.dataset.idx);
        const cart = getCart();
        cart.splice(idx, 1);
        setCart(cart);
        updateCartCount();
        renderCartPage();
      });
    });
  }

  // Expose updateCartCount globally (so product pages can call it if needed)
  window.updateCartCount = updateCartCount;
})();
