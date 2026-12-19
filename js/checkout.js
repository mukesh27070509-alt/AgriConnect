async function saveOrderToDB(order) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_ORDERS, "readwrite");
        const req = tx.objectStore(STORE_ORDERS).put(order);
        req.onsuccess = () => resolve(order);
        req.onerror = () => reject(req.error);
    });
}

async function getAllOrdersFromDB() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_ORDERS, "readonly");
        const req = tx.objectStore(STORE_ORDERS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

window.updateOrderTracking = async function(orderId, newStatus) {
    const orders = await getAllOrdersFromDB();
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return;

    order.trackingStatus = newStatus;
    order.updatedAt = new Date().toISOString();
    await saveOrderToDB(order);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
        saveCart([]);
        renderCartPage();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', async () => {
        const cart = getCart();
        if (cart.length === 0) return;

        const user = getCurrentUser();
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const order = {
            orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            buyerEmail: user ? user.email : "guest@agriconnect.local",
            date: new Date().toLocaleDateString(),
            items: cart,
            total: total,
            trackingStatus: "Ordered",
            updatedAt: new Date().toISOString()
        };

        await saveOrderToDB(order);
        saveCart([]);
        alert(translations[currentLang].order_success);
        renderCartPage();
    });
}