async function seedDefaultProductsIfEmpty() {
    const db = await openDB();
    return new Promise((resolve) => {
        const tx = db.transaction(STORE_PRODUCTS, "readwrite");
        const store = tx.objectStore(STORE_PRODUCTS);
        const countReq = store.count();

        countReq.onsuccess = () => {
            if (countReq.result === 0) {
                defaultProducts.forEach(p => store.put(p));
            }
            resolve();
        };
        countReq.onerror = () => resolve();
    });
}

async function getProductsFromDB() {
    await seedDefaultProductsIfEmpty();
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PRODUCTS, "readonly");
        const req = tx.objectStore(STORE_PRODUCTS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

async function saveProductToDB(product) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PRODUCTS, "readwrite");
        const req = tx.objectStore(STORE_PRODUCTS).put(product);
        req.onsuccess = () => resolve(product);
        req.onerror = () => reject(req.error);
    });
}

async function deleteProductFromDB(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PRODUCTS, "readwrite");
        const req = tx.objectStore(STORE_PRODUCTS).delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

function createProductCardHTML(item) {
    const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
    const desc = currentLang === 'ta' ? item.descTa : item.descEn;
    const badgeHTML = item.badge ? `<span class="badge">${item.badge}</span>` : '';
    const origPriceHTML = item.origPrice ? `<del>₹${item.origPrice}</del> ` : '';
    const isOOS = item.stockStatus === 'out_of_stock';
    const stockBadge = isOOS
        ? `<span class="badge badge-oos">${translations[currentLang].btn_out_of_stock}</span>`
        : '';

    const cartItem = getCart().find(c => c.id === item.id);
    const isSelected = Boolean(cartItem);
    const cardClass = isOOS
        ? 'offer-card out-of-stock-card'
        : (isSelected ? 'offer-card selected-card' : 'offer-card');

    const btnText = isOOS
        ? translations[currentLang].btn_out_of_stock
        : (isSelected
            ? `${translations[currentLang].btn_in_cart} (${cartItem.qty})`
            : translations[currentLang].btn_add_cart);

    const clickAttr = isOOS ? '' : `onclick="addToCart(${item.id})"`;

    return `
        <div class="${cardClass}" ${clickAttr}>
            <div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${badgeHTML}
                    ${stockBadge}
                </div>
                <h3>${title}</h3>
                <p>${desc}</p>
                <div class="seller-meta">Seller: ${item.sellerName || 'Local Farmer'}</div>
            </div>
            <div>
                <p class="price">${origPriceHTML}<strong>₹${item.price}</strong></p>
                <button type="button" class="btn-select-cart" ${isOOS ? 'disabled' : ''}>${btnText}</button>
            </div>
        </div>
    `;
}

async function renderHomeProducts(filterText = '') {
    const homeGrid = document.getElementById('home-products-grid');
    if (!homeGrid) return;

    const allProducts = await getProductsFromDB();
    const products = allProducts.filter(item =>
        item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
        item.nameTa.includes(filterText)
    );
    homeGrid.innerHTML = products.map(createProductCardHTML).join('');
}

async function renderOfferProducts(filterText = '') {
    const offersGrid = document.getElementById('offers-products-grid');
    if (!offersGrid) return;

    const allProducts = await getProductsFromDB();
    const offerItems = allProducts.filter(item =>
        item.isOffer &&
        (item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
         item.nameTa.includes(filterText))
    );
    offersGrid.innerHTML = offerItems.map(createProductCardHTML).join('');
}

window.toggleProductOffer = async function(id) {
    const products = await getProductsFromDB();
    const item = products.find(p => p.id === id);
    if (!item) return;

    item.isOffer = !item.isOffer;
    await saveProductToDB(item);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

window.toggleStockStatus = async function(id) {
    const products = await getProductsFromDB();
    const item = products.find(p => p.id === id);
    if (!item) return;

    item.stockStatus = item.stockStatus === "out_of_stock" ? "in_stock" : "out_of_stock";
    await saveProductToDB(item);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

window.deleteProduct = async function(id) {
    await deleteProductFromDB(id);
    if (typeof removeFromCart === 'function') removeFromCart(id);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

const addProductForm = document.getElementById('add-product-form');
if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = getCurrentUser();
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
            isOffer: document.getElementById('prod-is-offer').checked,
            sellerEmail: user ? user.email : "seller@agriconnect.local",
            sellerName: user ? user.name : "Local Farmer",
            stockStatus: "in_stock"
        };

        await saveProductToDB(newItem);
        addProductForm.reset();
        document.getElementById('prod-is-offer').checked = true;
        if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
    });
}