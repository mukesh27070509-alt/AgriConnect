function getCart() {
    return JSON.parse(localStorage.getItem('agri_cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('agri_cart', JSON.stringify(cart));
    updateCartNavCount();
}

function updateCartNavCount() {
    const cartLink = document.querySelector('[data-key="nav_cart"]');
    if (!cartLink) return;

    const totalItems = getCart().reduce((sum, item) => sum + item.qty, 0);
    const baseLabel = translations[currentLang].nav_cart;
    cartLink.textContent = totalItems > 0 ? `${baseLabel} (${totalItems})` : baseLabel;
}

window.addToCart = async function(productId) {
    const user = getCurrentUser();
    if (!user) {
        alert(currentLang === 'ta'
            ? "கூடையில் பொருட்களைச் சேர்க்க முதலில் உள்நுழையவும்."
            : "Please log in first to add items to your cart.");
        window.location.href = 'auth.html';
        return;
    }

    const products = await getProductsFromDB();
    const product = products.find(p => p.id === productId);
    if (!product || product.stockStatus === 'out_of_stock') return;

    const cart = getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({
            id: product.id,
            nameEn: product.nameEn,
            nameTa: product.nameTa,
            price: product.price,
            qty: 1
        });
    }

    saveCart(cart);
    const searchInput = document.getElementById('search-input');
    const q = searchInput ? searchInput.value.trim() : '';
    renderHomeProducts(q);
    renderOfferProducts(q);
};

function renderCartPage() {
    const cartContainer = document.getElementById('cart-items-container');
    const cartSummary = document.getElementById('cart-summary');
    const emptyCartBox = document.getElementById('empty-cart-box');
    const totalAmountEl = document.getElementById('cart-total-amount');

    if (!cartContainer) return;

    // Require login to access cart.html
    const user = getCurrentUser();
    if (!user) {
        alert(currentLang === 'ta'
            ? "கூடையைப் பார்க்க முதலில் உள்நுழையவும்."
            : "Please log in to view your cart.");
        window.location.href = 'auth.html';
        return;
    }

    const cart = getCart();
    if (cart.length === 0) {
        cartContainer.innerHTML = '';
        cartSummary.style.display = 'none';
        emptyCartBox.style.display = 'block';
        return;
    }

    emptyCartBox.style.display = 'none';
    cartSummary.style.display = 'flex';

    let grandTotal = 0;
    cartContainer.innerHTML = cart.map(item => {
        const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
        const itemTotal = item.price * item.qty;
        grandTotal += itemTotal;
        return `
            <div class="cart-item-row">
                <div class="cart-item-info">
                    <h4>${title}</h4>
                    <span>₹${item.price} × ${item.qty} = ₹${itemTotal}</span>
                </div>
                <div class="cart-controls">
                    <button type="button" class="qty-btn" onclick="changeCartQty(${item.id}, -1)">-</button>
                    <span class="qty-value">${item.qty}</span>
                    <button type="button" class="qty-btn" onclick="changeCartQty(${item.id}, 1)">+</button>
                    <button type="button" class="btn-delete-small" onclick="removeFromCart(${item.id})">
                        ${translations[currentLang].btn_delete}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    totalAmountEl.textContent = `₹${grandTotal}`;
}