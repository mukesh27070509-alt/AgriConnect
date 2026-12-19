async function getProductsFromDB() {
    const { data, error } = await supabaseClient
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching products:', error.message);
        return [];
    }

    return data.map(p => ({
        id: p.id,
        nameEn: p.name_en,
        nameTa: p.name_ta,
        descEn: p.desc_en,
        descTa: p.desc_ta,
        price: Number(p.price),
        origPrice: p.orig_price ? Number(p.orig_price) : null,
        badge: p.badge,
        isOffer: p.is_offer,
        sellerEmail: p.seller_email,
        sellerName: p.seller_name,
        stockStatus: p.stock_status
    }));
}

function createProductCardHTML(item, cartItems = []) {
    const title = currentLang === 'ta' ? item.nameTa : item.nameEn;
    const desc = currentLang === 'ta' ? item.descTa : item.descEn;
    const badgeHTML = item.badge ? `<span class="badge">${item.badge}</span>` : '';
    const origPriceHTML = item.origPrice ? `<del>₹${item.origPrice}</del> ` : '';
    const isOOS = item.stockStatus === 'out_of_stock';
    const stockBadge = isOOS
        ? `<span class="badge badge-oos">${translations[currentLang].btn_out_of_stock}</span>`
        : '';

    const cartItem = cartItems.find(c => c.id === item.id);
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
    const cartItems = await getCart();
    const products = allProducts.filter(item =>
        item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
        item.nameTa.includes(filterText)
    );
    homeGrid.innerHTML = products.map(p => createProductCardHTML(p, cartItems)).join('');
}

async function renderOfferProducts(filterText = '') {
    const offersGrid = document.getElementById('offers-products-grid');
    if (!offersGrid) return;

    const allProducts = await getProductsFromDB();
    const cartItems = await getCart();
    const offerItems = allProducts.filter(item =>
        item.isOffer &&
        (item.nameEn.toLowerCase().includes(filterText.toLowerCase()) ||
         item.nameTa.includes(filterText))
    );
    offersGrid.innerHTML = offerItems.map(p => createProductCardHTML(p, cartItems)).join('');
}

window.toggleProductOffer = async function(id, currentVal) {
    await supabaseClient
        .from('products')
        .update({ is_offer: !currentVal })
        .eq('id', id);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

window.toggleStockStatus = async function(id, currentStatus) {
    const nextStatus = currentStatus === 'out_of_stock' ? 'in_stock' : 'out_of_stock';
    await supabaseClient
        .from('products')
        .update({ stock_status: nextStatus })
        .eq('id', id);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

window.deleteProduct = async function(id) {
    await supabaseClient.from('products').delete().eq('id', id);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

const addProductForm = document.getElementById('add-product-form');
if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        const origPriceVal = document.getElementById('prod-orig-price').value;

        const { error } = await supabaseClient.from('products').insert({
            name_en: document.getElementById('prod-name-en').value.trim(),
            name_ta: document.getElementById('prod-name-ta').value.trim(),
            desc_en: document.getElementById('prod-desc-en').value.trim(),
            desc_ta: document.getElementById('prod-desc-ta').value.trim(),
            price: Number(document.getElementById('prod-price').value),
            orig_price: origPriceVal ? Number(origPriceVal) : null,
            badge: document.getElementById('prod-badge').value.trim() || null,
            is_offer: document.getElementById('prod-is-offer').checked,
            seller_email: user ? user.email : "seller@agriconnect.local",
            seller_name: user ? user.name : "Local Farmer",
            stock_status: "in_stock"
        });

        if (error) {
            alert("Error adding product: " + error.message);
            return;
        }

        addProductForm.reset();
        document.getElementById('prod-is-offer').checked = true;
        if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
    });
}