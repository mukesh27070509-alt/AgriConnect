async function getAllOrdersFromDB() {
    const { data, error } = await supabaseClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return [];

    return data.map(o => ({
        orderId: o.order_id,
        buyerEmail: o.buyer_email,
        items: o.items,
        total: Number(o.total_amount),
        trackingStatus: o.tracking_status,
        date: new Date(o.created_at).toLocaleDateString()
    }));
}

window.updateOrderTracking = async function(orderId, newStatus) {
    await supabaseClient
        .from('orders')
        .update({ tracking_status: newStatus, updated_at: new Date().toISOString() })
        .eq('order_id', orderId);
    if (typeof renderSellerDashboard === 'function') renderSellerDashboard();
};

const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

if (clearCartBtn) {
    clearCartBtn.addEventListener('click', async () => {
        const user = getCurrentUser();
        if (!user) return;
        await supabaseClient.from('cart_items').delete().eq('user_email', user.email);
        await updateCartNavCount();
        renderCartPage();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', async () => {
        const user = getCurrentUser();
        if (!user) {
            window.location.href = 'auth.html';
            return;
        }

        const cart = await getCart();
        if (cart.length === 0) return;

        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);

        const { error } = await supabaseClient.from('orders').insert({
            order_id: orderId,
            buyer_email: user.email,
            items: cart,
            total_amount: total,
            tracking_status: 'Ordered'
        });

        if (error) {
            alert("Order failed: " + error.message);
            return;
        }

        await supabaseClient.from('cart_items').delete().eq('user_email', user.email);
        await updateCartNavCount();
        alert(translations[currentLang].order_success);
        renderCartPage();
    });
}