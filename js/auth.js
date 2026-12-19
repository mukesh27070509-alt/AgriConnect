async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('agri_user'));
}

async function saveSellerVerification(sellerEmail, idType, idRef) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_SELLER_DOCS, "readwrite");
        const store = tx.objectStore(STORE_SELLER_DOCS);
        const record = {
            sellerEmail,
            idType,
            idReference: idRef ? "[ID Verified - Redacted]" : "[Pending]",
            verifiedStatus: idRef ? "Submitted" : "Pending",
            submittedAt: new Date().toISOString()
        };
        const req = store.put(record);
        req.onsuccess = () => resolve(record);
        req.onerror = () => reject(req.error);
    });
}

async function getSellerVerification(sellerEmail) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_SELLER_DOCS, "readonly");
        const req = tx.objectStore(STORE_SELLER_DOCS).get(sellerEmail);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
    });
}

async function registerUserInDB(name, email, role, password) {
    const db = await openDB();
    const hashedPassword = await hashPassword(password);

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_USERS, "readwrite");
        const store = tx.objectStore(STORE_USERS);
        const checkReq = store.get(email);

        checkReq.onsuccess = () => {
            if (checkReq.result) {
                reject(new Error("Account already exists with this email/phone. Please log in."));
                return;
            }
            const userRecord = { name, email, role, passwordHash: hashedPassword };
            const addReq = store.add(userRecord);
            addReq.onsuccess = () => resolve({ name, email, role });
            addReq.onerror = () => reject(addReq.error);
        };
        checkReq.onerror = () => reject(checkReq.error);
    });
}

async function loginUserFromDB(email, password) {
    const db = await openDB();
    const hashedPassword = await hashPassword(password);

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_USERS, "readonly");
        const store = tx.objectStore(STORE_USERS);
        const req = store.get(email);

        req.onsuccess = () => {
            const user = req.result;
            if (!user) {
                reject(new Error("Account not found. Please register first."));
            } else if (user.passwordHash !== hashedPassword) {
                reject(new Error("Incorrect password. Please try again."));
            } else {
                resolve({ name: user.name, email: user.email, role: user.role });
            }
        };
        req.onerror = () => reject(req.error);
    });
}

const regRoleSelect = document.getElementById('reg-role');
const sellerIdGroup = document.getElementById('seller-id-proof-group');

if (regRoleSelect && sellerIdGroup) {
    regRoleSelect.addEventListener('change', () => {
        const isSeller = regRoleSelect.value === 'Seller' || regRoleSelect.value === 'Farmer';
        sellerIdGroup.style.display = isSeller ? 'block' : 'none';
    });
}

const authTabBtns = document.querySelectorAll('.auth-tab-btn');
const authForms = document.querySelectorAll('.auth-form');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authMsg = document.getElementById('auth-message');

function showAuthMsg(text, type) {
    if (!authMsg) return;
    authMsg.textContent = text;
    authMsg.className = `auth-msg ${type}`;
}

if (authTabBtns.length > 0) {
    authTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-auth');
            authTabBtns.forEach(b => b.classList.toggle('active', b === btn));
            authForms.forEach(f => f.classList.toggle('active', f.id === `${target}-form`));
            showAuthMsg("", "");
        });
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim().toLowerCase();
        const role = document.getElementById('reg-role').value;
        const password = document.getElementById('reg-password').value;

        try {
            const user = await registerUserInDB(name, email, role, password);
            if (role === 'Seller' || role === 'Farmer') {
                const idType = document.getElementById('reg-id-type').value;
                const idRef = document.getElementById('reg-id-ref').value.trim();
                await saveSellerVerification(email, idType, idRef);
            }
            localStorage.setItem('agri_user', JSON.stringify(user));
            showAuthMsg("Registration successful! Redirecting...", "success");
            setTimeout(() => window.location.href = 'dashboard.html', 600);
        } catch (err) {
            showAuthMsg(err.message, "error");
        }
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;

        try {
            const user = await loginUserFromDB(email, password);
            localStorage.setItem('agri_user', JSON.stringify(user));
            showAuthMsg("Login successful! Redirecting...", "success");
            setTimeout(() => window.location.href = 'dashboard.html', 500);
        } catch (err) {
            showAuthMsg(err.message, "error");
        }
    });
}