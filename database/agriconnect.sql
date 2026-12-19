-- =====================================================================
-- AgriConnect (உழவர் சந்தை) — Database Schema & SQL Operations
-- =====================================================================

CREATE DATABASE IF NOT EXISTS agriconnect_db;
USE agriconnect_db;

-- 1. Account Details Table
CREATE TABLE users (
    email VARCHAR(150) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('Buyer', 'Seller') NOT NULL DEFAULT 'Buyer',
    password_hash CHAR(64) NOT NULL, -- SHA-256 hex hash
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Seller ID Proof Verification Table (4th Database)
CREATE TABLE seller_verifications (
    seller_email VARCHAR(150) PRIMARY KEY,
    id_type ENUM('Aadhaar', 'PAN', 'VoterID', 'FarmerID') NOT NULL,
    id_reference VARCHAR(100) NOT NULL DEFAULT '[ID Redacted]',
    verified_status ENUM('Pending', 'Submitted', 'Verified') NOT NULL DEFAULT 'Pending',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_email) REFERENCES users(email) ON DELETE CASCADE
);

-- 3. Products & Stock Status Table (2nd Database)
CREATE TABLE products (
    id BIGINT PRIMARY KEY,
    name_en VARCHAR(150) NOT NULL,
    name_ta VARCHAR(150) NOT NULL,
    desc_en TEXT,
    desc_ta TEXT,
    price DECIMAL(10, 2) NOT NULL,
    orig_price DECIMAL(10, 2) DEFAULT NULL,
    badge VARCHAR(50) DEFAULT NULL,
    is_offer BOOLEAN NOT NULL DEFAULT FALSE,
    seller_email VARCHAR(150) NOT NULL,
    stock_status ENUM('in_stock', 'out_of_stock') NOT NULL DEFAULT 'in_stock',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_email) REFERENCES users(email) ON DELETE CASCADE
);

-- 4. Shopping Cart Table (Linked to Logged-in User)
CREATE TABLE cart_items (
    cart_id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(150) NOT NULL,
    product_id BIGINT NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    UNIQUE KEY unique_user_product (user_email, product_id),
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 5. Orders & Tracking Table (3rd Database)
CREATE TABLE orders (
    order_id VARCHAR(20) PRIMARY KEY,
    buyer_email VARCHAR(150) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    tracking_status ENUM('Ordered', 'Packed', 'Shipped', 'Delivered') NOT NULL DEFAULT 'Ordered',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_email) REFERENCES users(email) ON DELETE CASCADE
);

CREATE TABLE order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(20) NOT NULL,
    product_id BIGINT NOT NULL,
    price_at_purchase DECIMAL(10, 2) NOT NULL,
    qty INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =====================================================================
-- COMMON SQL OPERATIONS (CRUD)
-- =====================================================================

-- A. Register a new Buyer / Seller
INSERT INTO users (email, full_name, role, password_hash)
VALUES ('murugan@example.com', 'Murugan K.', 'Seller', SHA2('secret123', 256));

-- B. Save Seller ID Verification (Redacted Reference)
INSERT INTO seller_verifications (seller_email, id_type, id_reference, verified_status)
VALUES ('murugan@example.com', 'Aadhaar', '[ID Redacted]', 'Submitted');

-- C. Verify Login Credentials
SELECT email, full_name, role
FROM users
WHERE email = 'murugan@example.com'
  AND password_hash = SHA2('secret123', 256);

-- D. Add a Product by Seller
INSERT INTO products (id, name_en, name_ta, desc_en, desc_ta, price, orig_price, badge, is_offer, seller_email, stock_status)
VALUES (1700000000001, 'Organic Tomato Combo (5 kg)', 'இயற்கை நாட்டுத் தக்காளி (5 கிலோ)',
        'Farm-fresh country tomatoes harvested this morning.',
        'இன்று காலை அறுவடை செய்யப்பட்ட புதிய நாட்டுத் தக்காளிகள்.',
        150.00, 200.00, '25% OFF', TRUE, 'murugan@example.com', 'in_stock');

-- E. Toggle Stock Status (In Stock <-> Out of Stock)
UPDATE products
SET stock_status = 'out_of_stock'
WHERE id = 1700000000001 AND seller_email = 'murugan@example.com';

-- F. Add / Update Item in User's Cart
INSERT INTO cart_items (user_email, product_id, qty)
VALUES ('buyer@example.com', 1700000000001, 1)
ON DUPLICATE KEY UPDATE qty = qty + 1;

-- G. Get User's Cart with Total Price
SELECT c.product_id, p.name_en, p.price, c.qty, (p.price * c.qty) AS line_total
FROM cart_items c
JOIN products p ON c.product_id = p.id
WHERE c.user_email = 'buyer@example.com';

-- H. Place an Order (Move from Cart to Orders)
INSERT INTO orders (order_id, buyer_email, total_amount, tracking_status)
VALUES ('ORD-1001', 'buyer@example.com', 150.00, 'Ordered');

INSERT INTO order_items (order_id, product_id, price_at_purchase, qty)
SELECT 'ORD-1001', c.product_id, p.price, c.qty
FROM cart_items c
JOIN products p ON c.product_id = p.id
WHERE c.user_email = 'buyer@example.com';

DELETE FROM cart_items WHERE user_email = 'buyer@example.com';

-- I. Update Order Tracking Status (Ordered -> Packed -> Shipped -> Delivered)
UPDATE orders
SET tracking_status = 'Shipped'
WHERE order_id = 'ORD-1001';

-- J. View Buyer Order History & Tracking
SELECT order_id, total_amount, tracking_status, created_at, updated_at
FROM orders
WHERE buyer_email = 'buyer@example.com'
ORDER BY created_at DESC;