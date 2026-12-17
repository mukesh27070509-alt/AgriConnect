function getProducts() {
    const stored = localStorage.getItem('agri_products');
    if (!stored) {
        localStorage.setItem('agri_products', JSON.stringify(defaultProducts));
        return defaultProducts;
    }
    return JSON.parse(stored);
}

function saveProducts(products) {
    localStorage.setItem('agri_products', JSON.stringify(products));
}

function createProductCardHTML(item) {
    const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
    const desc = currentLang === 'ta' ? item.descTa : item.descEn;
    const badgeHTML = item.badge ? `<span class="badge">${item.badge}</span>` : '';
    const origPriceHTML = item.origPrice ? `<del>₹${item.origPrice}</del> ` : '';

    const cartItem = getCart().find(c => c.id === item.id);
    const isSelected = Boolean(cartItem);
    const cardClass = isSelected ? 'offer-card selected-card' : 'offer-card';
    const btnText = isSelected
        ? `${translations[currentLang].btn_in_cart} (${cartItem.qty})`
        : translations[currentLang].btn_add_cart;

    return `
        <div class="${cardClass}" onclick="addToCart(${item.id})">
            <div>
                ${badgeHTML}
                <h3>${title}</h3>
                <p>${desc}</p>
            </div>
            <div>
                <p class="price">${origPriceHTML}<strong>₹${item.price}</strong></p>
                <button type="button" class="btn-select-cart">${btnText}</button>
            </div>
        </div>
    `;
}

function renderHomeProducts(filterText = '') {
    const homeGrid = document.getElementById('home-products-grid');
    if (!homeGrid) return;

    const products = getProducts().filter(item =>
        item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
        item.nameTa.includes(filterText)
    );
    homeGrid.innerHTML = products.map(createProductCardHTML).join('');
}

function renderOfferProducts(filterText = '') {
    const offersGrid = document.getElementById('offers-products-grid');
    if (!offersGrid) return;

    const offerItems = getProducts().filter(item =>
        item.isOffer &&
        (item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
         item.nameTa.includes(filterText))
    );
    offersGrid.innerHTML = offerItems.map(createProductCardHTML).join('');
}

window.deleteProduct = function(id) {
    const updated = getProducts().filter(item => item.id !== id);
    saveProducts(updated);
    if (typeof removeFromCart === 'function') removeFromCart(id);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

const addProductForm = document.getElementById('add-product-form');
if (addProductForm) {
    addProductForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const origPriceVal = document.getElementById('prod-orig-price').value;
        const newItem = {
            id: Date.now(),
            nameEn: document.getElementById('prod-name-en').value.trim(),
            nameTa: document.getElementById('prod-name-ta').value.trim(),
            descEn: document.getElementById('prod-desc-en').value.trim(),
            descTa: document.getElementById('prod-desc-ta').value.trim(),
            price: Number(document.getElementById('prod-price').value),
            origPrice: origPriceVal ? Number(origPriceVal) : null,
            badge: document.getElementById('prod-badge').value.trim(),
            isOffer: document.getElementById('prod-is-offer').checked
        };

        const products = getProducts();
        products.unshift(newItem);
        saveProducts(products);

        addProductForm.reset();
        document.getElementById('prod-is-offer').checked = true;
        if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
    });
}