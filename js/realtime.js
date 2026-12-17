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

function renderBuyerDashboard() {
    const buyerSection = document.getElementById('buyer-dashboard-section');
    if (!buyerSection) return;

    const user = getCurrentUser();
    document.getElementById('buyer-welcome-name').textContent = user.name;

    const cart = getCart();
    const orders = getOrders();
    document.getElementById('buyer-cart-count').textContent = cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('buyer-cart-total').textContent = `₹${cart.reduce((s, i) => s + i.price * i.qty, 0)}`;
    document.getElementById('buyer-order-count').textContent = orders.length;

    const ordersListEl = document.getElementById('buyer-orders-list');
    if (orders.length === 0) {
        ordersListEl.innerHTML = `<p style="color:#666;">${translations[currentLang].no_orders_yet}</p>`;
        return;
    }

    ordersListEl.innerHTML = orders.map(order => {
        const itemSummary = order.items.map(i => `${currentLang === 'ta' ? i.nameTa : i.nameEn} (×${i.qty})`).join(', ');
        return `
            <div class="admin-item-row">
                <div>
                    <strong>${order.orderId}</strong> • <small>${order.date}</small>
                    <p style="font-size:0.9rem; color:#555; margin-top:4px;">${itemSummary}</p>
                </div>
                <strong style="color:#2e7d32;">₹${order.total}</strong>
            </div>
        `;
    }).join('');
}

function renderSellerDashboard() {
    const sellerSection = document.getElementById('seller-dashboard-section');
    if (!sellerSection) return;

    const user = getCurrentUser();
    document.getElementById('seller-welcome-name').textContent = user.name;

    const products = getProducts();
    document.getElementById('seller-total-listings').textContent = products.length;
    document.getElementById('seller-offer-listings').textContent = products.filter(p => p.isOffer).length;

    const adminList = document.getElementById('admin-items-list');
    adminList.innerHTML = products.map(item => {
        const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
        const offerTag = item.isOffer ? ` <span class="badge">${translations[currentLang].tag_offer}</span>` : '';
        return `
            <div class="admin-item-row">
                <div><strong>${title}</strong> — ₹${item.price} ${offerTag}</div>
                <button type="button" class="btn-delete-small" onclick="deleteProduct(${item.id})">
                    ${translations[currentLang].btn_delete}
                </button>
            </div>
        `;
    }).join('');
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
        btn.addEventListener('click', () => {
            localStorage.removeItem('agri_user');
            window.location.href = 'auth.html';
        });
    }
}

bindLogout('buyer-logout-btn');
bindLogout('seller-logout-btn');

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