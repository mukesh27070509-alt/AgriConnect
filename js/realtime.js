function injectRoleNavTab() {
    const navLinks = document.querySelector('.nav-links');
    const authLink = document.getElementById('nav-auth-link');
    if (!navLinks || !authLink) return;

    const existing = document.getElementById('dynamic-role-nav');
    if (existing) existing.remove();

    const user = getCurrentUser();
    if (!user) return;

    const link = document.createElement('a');
    link.id = 'dynamic-role-nav';
    link.className = 'nav-item';
    link.href = 'dashboard.html';
    link.setAttribute('data-key', 'nav_dashboard');
    link.textContent = translations[currentLang].nav_dashboard;

    if (window.location.pathname.endsWith('dashboard.html')) {
        link.classList.add('active');
    }

    navLinks.insertBefore(link, authLink);
}

const sellerTabBtns = document.querySelectorAll('.seller-tab-btn');
const sellerTabPanels = document.querySelectorAll('.seller-tab-panel');

if (sellerTabBtns.length > 0) {
    sellerTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-seller-tab');
            sellerTabBtns.forEach(b => b.classList.toggle('active', b === btn));
            sellerTabPanels.forEach(p => p.classList.toggle('active', p.id === targetId));
        });
    });
}

async function renderBuyerDashboard() {
    const buyerSection = document.getElementById('buyer-dashboard-section');
    if (!buyerSection) return;

    const user = getCurrentUser();
    document.getElementById('buyer-welcome-name').textContent = user.name;

    const cart = await getCart();
    const allOrders = await getAllOrdersFromDB();
    const myOrders = allOrders.filter(o => o.buyerEmail === user.email);

    document.getElementById('buyer-cart-count').textContent = cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('buyer-cart-total').textContent = `₹${cart.reduce((s, i) => s + i.price * i.qty, 0)}`;
    document.getElementById('buyer-order-count').textContent = myOrders.length;

    const ordersListEl = document.getElementById('buyer-orders-list');
    if (myOrders.length === 0) {
        ordersListEl.innerHTML = `<p style="color:#666;">${translations[currentLang].no_orders_yet}</p>`;
        return;
    }

    ordersListEl.innerHTML = myOrders.map(order => {
        const itemSummary = order.items.map(i => `${currentLang === 'ta' ? i.nameTa : i.nameEn} (×${i.qty})`).join(', ');
        return `
            <div class="admin-item-row">
                <div>
                    <strong>${order.orderId}</strong> • <small>${order.date}</small>
                    <span class="badge badge-instock" style="margin-left:8px;">${order.trackingStatus}</span>
                    <p style="font-size:0.9rem; color:#555; margin-top:4px;">${itemSummary}</p>
                </div>
                <strong style="color:#2e7d32;">₹${order.total}</strong>
            </div>
        `;
    }).join('');
}

async function renderSellerDashboard() {
    const sellerSection = document.getElementById('seller-dashboard-section');
    if (!sellerSection) return;

    const user = getCurrentUser();
    document.getElementById('seller-welcome-name').textContent = user.name;

    const verification = await getSellerVerification(user.email);
    const vBadge = document.getElementById('seller-verification-badge');
    if (vBadge) {
        vBadge.textContent = verification
            ? `ID: ${verification.id_type} (${verification.verified_status})`
            : "ID: Pending";
    }

    const products = await getProductsFromDB();
    document.getElementById('seller-total-listings').textContent = products.length;
    document.getElementById('seller-offer-listings').textContent = products.filter(p => p.isOffer).length;
    document.getElementById('seller-oos-listings').textContent = products.filter(p => p.stockStatus === 'out_of_stock').length;

    const adminList = document.getElementById('admin-items-list');
    adminList.innerHTML = products.map(item => {
        const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
        const isOOS = item.stockStatus === 'out_of_stock';
        const offerTag = item.isOffer ? ` <span class="badge">${translations[currentLang].tag_offer}</span>` : '';
        const stockBtnClass = isOOS ? 'btn-stock-toggle is-oos' : 'btn-stock-toggle';
        const stockBtnText = isOOS ? 'Out of Stock' : 'In Stock';
        const toggleClass = item.isOffer ? 'btn-offer-toggle active-offer' : 'btn-offer-toggle';
        const toggleText = item.isOffer
            ? translations[currentLang].btn_remove_offer
            : translations[currentLang].btn_mark_offer;

        return `
            <div class="admin-item-row">
                <div>
                    <strong>${title}</strong> — ₹${item.price} ${offerTag}
                    <div style="font-size:0.8rem; color:#666;">Seller: ${item.sellerName || item.sellerEmail}</div>
                </div>
                <div class="admin-item-actions">
                    <button type="button" class="${stockBtnClass}" onclick="toggleStockStatus(${item.id}, '${item.stockStatus}')">
                        ${stockBtnText}
                    </button>
                    <button type="button" class="${toggleClass}" onclick="toggleProductOffer(${item.id}, ${item.isOffer})">
                        ${toggleText}
                    </button>
                    <button type="button" class="btn-delete-small" onclick="deleteProduct(${item.id})">
                        ${translations[currentLang].btn_delete}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    const ordersListEl = document.getElementById('seller-orders-list');
    if (ordersListEl) {
        const allOrders = await getAllOrdersFromDB();
        if (allOrders.length === 0) {
            ordersListEl.innerHTML = `<p style="color:#666;">${translations[currentLang].no_orders_yet}</p>`;
        } else {
            ordersListEl.innerHTML = allOrders.map(order => `
                <div class="admin-item-row">
                    <div>
                        <strong>${order.orderId}</strong> • <small>${order.buyerEmail}</small> • <strong>₹${order.total}</strong>
                    </div>
                    <select onchange="updateOrderTracking('${order.orderId}', this.value)" style="padding:6px; border-radius:4px;">
                        <option value="Ordered" ${order.trackingStatus === 'Ordered' ? 'selected' : ''}>Ordered</option>
                        <option value="Packed" ${order.trackingStatus === 'Packed' ? 'selected' : ''}>Packed</option>
                        <option value="Shipped" ${order.trackingStatus === 'Shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="Delivered" ${order.trackingStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    </select>
                </div>
            `).join('');
        }
    }
}

function updateDashboardUI() {
    const buyerSection = document.getElementById('buyer-dashboard-section');
    const sellerSection = document.getElementById('seller-dashboard-section');
    if (!buyerSection || !sellerSection) return;

    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'auth.html';
        return;
    }

    const isSeller = user.role === 'Seller' || user.role === 'Farmer';
    sellerSection.style.display = isSeller ? 'block' : 'none';
    buyerSection.style.display = isSeller ? 'none' : 'block';

    if (isSeller) renderSellerDashboard();
    else renderBuyerDashboard();
}

function bindLogout(btnId) {
    const btn = document.getElementById(btnId);
    if (btn) {
        btn.addEventListener('click', async () => {
            await supabaseClient.auth.signOut();
            localStorage.removeItem('agri_user');
            window.location.href = 'auth.html';
        });
    }
}

bindLogout('buyer-logout-btn');
bindLogout('seller-logout-btn');

document.querySelectorAll('a[href="cart.html"]').forEach(link => {
    link.addEventListener('click', (e) => {
        if (!getCurrentUser()) {
            e.preventDefault();
            alert(currentLang === 'ta'
                ? "கூடையைப் பார்க்க முதலில் உள்நுழையவும்."
                : "Please log in to access your cart.");
            window.location.href = 'auth.html';
        }
    });
});

const langToggleBtn = document.getElementById('lang-toggle');
const searchInput = document.getElementById('search-input');

function applyLanguage(lang) {
    if (langToggleBtn) langToggleBtn.textContent = lang === 'en' ? 'தமிழ்' : 'English';
    injectRoleNavTab();

    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (translations[lang][key]) el.textContent = translations[lang][key];
    });

    if (searchInput) searchInput.placeholder = translations[lang].search_placeholder;

    updateCartNavCount();
    renderHomeProducts();
    renderOfferProducts();
    renderCartPage();
    updateDashboardUI();
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim();
        renderHomeProducts(q);
        renderOfferProducts(q);
    });
}

if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ta' : 'en';
        localStorage.setItem('agri_lang', currentLang);
        applyLanguage(currentLang);
    });
}

applyLanguage(currentLang);