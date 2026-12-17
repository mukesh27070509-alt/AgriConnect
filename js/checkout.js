function getOrders() {
    return JSON.parse(localStorage.getItem('agri_orders')) || [];
}

function saveOrders(orders) {
    localStorage.setItem('agri_orders', JSON.stringify(orders));
}

const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
        saveCart([]);
        renderCartPage();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        const cart = getCart();
        if (cart.length === 0) return;

        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const orders = getOrders();
        orders.unshift({
            orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            date: new Date().toLocaleDateString(),
            items: cart,
            total: total
        });
        saveOrders(orders);
        saveCart([]);
        alert(translations[currentLang].order_success);
        renderCartPage();
    });
}