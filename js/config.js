const SUPABASE_URL = "https://oxptstapgwatsaavltpk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Z33Ulk9CajAKs-NwMC3s0w_UgFfhdqV";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const translations = {
    en: {
        brand: "AgriConnect",
        nav_home: "Home",
        nav_offers: "Offers",
        nav_cart: "Cart",
        nav_profile: "Profile",
        nav_dashboard: "Dashboard",
        search_placeholder: "Search...",
        home_heading: "Fresh Farm Produce",
        home_desc: "Click any in-stock item below to select and add it to your cart.",
        offers_heading: "Great Farm Offers & Deals",
        offers_desc: "Select seasonal deals directly from local growers to add them to your cart!",
        btn_add_cart: "+ Select & Add to Cart",
        btn_in_cart: "✓ In Cart",
        btn_out_of_stock: "Out of Stock",
        cart_heading: "Your Shopping Cart",
        cart_desc: "Your cart is currently empty.",
        cart_total_label: "Total Amount:",
        btn_clear_cart: "Clear Cart",
        btn_checkout: "Place Order",
        order_success: "Order placed successfully! Track it in your Dashboard.",
        continue_shopping: "Browse Produce",
        btn_view_cart: "Go to Cart",
        tab_login: "Login",
        tab_register: "Register",
        login_title: "Welcome Back",
        register_title: "Create an Account",
        label_name: "Full Name",
        label_email: "Email or Phone",
        label_role: "Account Type",
        label_password: "Password",
        role_buyer: "Buyer (Customer)",
        role_farmer: "Seller / Farmer",
        btn_login: "Login",
        btn_register: "Register",
        btn_logout: "Logout",
        welcome_user: "Welcome,",
        buyer_heading: "Buyer Dashboard",
        buyer_desc: "Track your active cart, spending summary, and order tracking status.",
        stat_cart_items: "Items in Cart",
        stat_cart_total: "Cart Value",
        stat_total_orders: "Orders Placed",
        buyer_orders_heading: "My Order History & Tracking",
        no_orders_yet: "You haven't placed any orders yet.",
        seller_heading: "Seller Dashboard — Farm Inventory",
        stat_listed_items: "Active Listings",
        stat_active_offers: "Special Offers",
        stat_out_of_stock: "Out of Stock",
        tab_add_item: "+ Add New Item",
        tab_manage_items: "Manage Listed Items",
        tab_manage_orders: "Orders & Tracking",
        label_prod_en: "Product Name (English)",
        label_prod_ta: "Product Name (Tamil)",
        label_desc_en: "Description (English)",
        label_desc_ta: "Description (Tamil)",
        label_price: "Price (₹)",
        label_orig_price: "Original Price (₹ - Optional)",
        label_badge: "Offer Badge (Optional)",
        label_is_offer: "Also feature this item in the Offers page",
        btn_add_item: "+ Publish Item to Store",
        manage_items_heading: "Manage Listed Items",
        manage_orders_heading: "Customer Orders & Tracking",
        btn_delete: "Delete",
        btn_mark_offer: "Add to Offers",
        btn_remove_offer: "Remove Offer",
        tag_offer: "Offer"
    },
    ta: {
        brand: "உழவர் சந்தை",
        nav_home: "முகப்பு",
        nav_offers: "சலுகைகள்",
        nav_cart: "கூடை",
        nav_profile: "சுயவிவரம்",
        nav_dashboard: "டாஷ்போர்டு",
        search_placeholder: "தேடுக...",
        home_heading: "புதிய விளைபொருட்கள்",
        home_desc: "கூடையில் சேர்க்க கையிருப்பில் உள்ள பொருட்களைத் தேர்ந்தெடுக்கவும்.",
        offers_heading: "சிறப்பு சலுகைகள் & தள்ளுபடிகள்",
        offers_desc: "உள்ளூர் விவசாயிகளின் நேரடி தள்ளுபடிகளைத் தேர்ந்தெடுத்து கூடையில் சேர்க்கவும்!",
        btn_add_cart: "+ தேர்ந்தெடு & கூடையில் சேர்",
        btn_in_cart: "✓ கூடையில் உள்ளது",
        btn_out_of_stock: "கையிருப்பு இல்லை",
        cart_heading: "உங்கள் கூடை",
        cart_desc: "உங்கள் கூடை தற்போது காலியாக உள்ளது.",
        cart_total_label: "மொத்த தொகை:",
        btn_clear_cart: "கூடையை காலி செய்",
        btn_checkout: "ஆர்டர் செய்",
        order_success: "ஆர்டர் வெற்றிகரமாக பதிவு செய்யப்பட்டது!",
        continue_shopping: "பொருட்களைப் பார்க்க",
        btn_view_cart: "கூடைக்குச் செல்",
        tab_login: "உள்நுழைக",
        tab_register: "பதிவு செய்க",
        login_title: "மீண்டும் வருக",
        register_title: "புதிய கணக்கை உருவாக்கவும்",
        label_name: "முழு பெயர்",
        label_email: "மின்னஞ்சல் அல்லது தொலைபேசி",
        label_role: "கணக்கு வகை",
        label_password: "கடவுச்சொல்",
        role_buyer: "வாங்குபவர் (வாடிக்கையாளர்)",
        role_farmer: "விற்பனையாளர் / விவசாயி",
        btn_login: "உள்நுழைக",
        btn_register: "பதிவு செய்க",
        btn_logout: "வெளியேறு",
        welcome_user: "நல்வரவு,",
        buyer_heading: "வாங்குபவர் டாஷ்போர்டு",
        buyer_desc: "உங்கள் கூடை விவரங்கள் மற்றும் ஆர்டர் ட்ராக்கிங் நிலையைப் பார்க்கலாம்.",
        stat_cart_items: "கூடையில் உள்ளவை",
        stat_cart_total: "கூடை மதிப்பு",
        stat_total_orders: "மொத்த ஆர்டர்கள்",
        buyer_orders_heading: "எனது ஆர்டர் வரலாறு & ட்ராக்கிங்",
        no_orders_yet: "நீங்கள் இன்னும் எந்த ஆர்டரும் செய்யவில்லை.",
        seller_heading: "விற்பனையாளர் டாஷ்போர்டு — பொருட்கள் மேலாண்மை",
        stat_listed_items: "மொத்த பொருட்கள்",
        stat_active_offers: "சிறப்பு சலுகைகள்",
        stat_out_of_stock: "கையிருப்பு இல்லை",
        tab_add_item: "+ புதிய பொருளைச் சேர்",
        tab_manage_items: "பொருட்களை நிர்வகி",
        tab_manage_orders: "ஆர்டர்கள் & ட்ராக்கிங்",
        label_prod_en: "பொருளின் பெயர் (ஆங்கிலம்)",
        label_prod_ta: "பொருளின் பெயர் (தமிழ்)",
        label_desc_en: "விளக்கம் (ஆங்கிலம்)",
        label_desc_ta: "விளக்கம் (தமிழ்)",
        label_price: "விலை (₹)",
        label_orig_price: "பழைய விலை (₹ - சலுகைகளுக்கு மட்டும்)",
        label_badge: "சலுகை பேட்ஜ் (விருப்பத்தேர்வு)",
        label_is_offer: "இந்த பொருளை சலுகைகள் பக்கத்திலும் காட்டு",
        btn_add_item: "+ பொருளைச் சேர்",
        manage_items_heading: "பட்டியலிடப்பட்ட பொருட்களை நிர்வகி",
        manage_orders_heading: "வாடிக்கையாளர் ஆர்டர்கள் & ட்ராக்கிங்",
        btn_delete: "நீக்கு",
        btn_mark_offer: "சலுகையில் சேர்",
        btn_remove_offer: "சலுகையை நீக்கு",
        tag_offer: "சலுகை"
    }
};

const defaultProducts = [
    {
        id: 1,
        nameEn: "Organic Tomato Combo (5 kg)",
        nameTa: "இயற்கை நாட்டுத் தக்காளி (5 கிலோ)",
        descEn: "Farm-fresh country tomatoes harvested this morning.",
        descTa: "இன்று காலை அறுவடை செய்யப்பட்ட புதிய நாட்டுத் தக்காளிகள்.",
        price: 150,
        origPrice: 200,
        badge: "25% OFF",
        isOffer: true,
        sellerEmail: "farm@agriconnect.local",
        sellerName: "Green Valley Farm",
        stockStatus: "in_stock"
    },
    {
        id: 2,
        nameEn: "Fresh Red Bananas (1 Bunch)",
        nameTa: "செவ்வாழைப் பழம் (1 சீப்பு)",
        descEn: "Naturally ripened hill bananas rich in nutrients.",
        descTa: "இயற்கையான முறையில் பழுத்த சத்தான மலை செவ்வாழை.",
        price: 120,
        origPrice: null,
        badge: "BUY 2 GET 1",
        isOffer: true,
        sellerEmail: "hills@agriconnect.local",
        sellerName: "Kodaikanal Growers",
        stockStatus: "in_stock"
    },
    {
        id: 3,
        nameEn: "Cold-Pressed Groundnut Oil (1L)",
        nameTa: "மரச்செக்கு கடலை எண்ணெய் (1 லிட்டர்)",
        descEn: "Pure wood-pressed oil directly from farmer cooperatives.",
        descTa: "விவசாயிகள் கூட்டமைப்பிலிருந்து நேரடியாகப் பெறப்பட்ட சுத்தமான எண்ணெய்.",
        price: 230,
        origPrice: 280,
        badge: "FLAT ₹50 OFF",
        isOffer: true,
        sellerEmail: "coop@agriconnect.local",
        sellerName: "Kaveri Cooperative",
        stockStatus: "in_stock"
    }
];

let currentLang = localStorage.getItem('agri_lang') || 'en';

const DB_NAME = "AgriConnectDB";
const DB_VERSION = 2;

const STORE_USERS = "users";
const STORE_PRODUCTS = "products";
const STORE_ORDERS = "orders";
const STORE_SELLER_DOCS = "seller_verifications";

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            // 1. Account Details Store
            if (!db.objectStoreNames.contains(STORE_USERS)) {
                db.createObjectStore(STORE_USERS, { keyPath: "email" });
            }

            // 2. Products & Stock Status Store
            if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
                const productStore = db.createObjectStore(STORE_PRODUCTS, { keyPath: "id" });
                productStore.createIndex("sellerEmail", "sellerEmail", { unique: false });
                productStore.createIndex("stockStatus", "stockStatus", { unique: false });
            }

            // 3. Orders & Tracking Store
            if (!db.objectStoreNames.contains(STORE_ORDERS)) {
                const orderStore = db.createObjectStore(STORE_ORDERS, { keyPath: "orderId" });
                orderStore.createIndex("buyerEmail", "buyerEmail", { unique: false });
                orderStore.createIndex("trackingStatus", "trackingStatus", { unique: false });
            }

            // 4. Seller ID Proof Verification Store
            if (!db.objectStoreNames.contains(STORE_SELLER_DOCS)) {
                db.createObjectStore(STORE_SELLER_DOCS, { keyPath: "sellerEmail" });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}