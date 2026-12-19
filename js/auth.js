function getCurrentUser() {
    return JSON.parse(localStorage.getItem('agri_user'));
}

async function saveSellerVerification(sellerEmail, idType, idRef) {
    const { error } = await supabaseClient
        .from('seller_verifications')
        .upsert({
            seller_email: sellerEmail,
            id_type: idType,
            id_reference: idRef ? "[ID Verified - Redacted]" : "[Pending]",
            verified_status: idRef ? "Submitted" : "Pending"
        });
    if (error) throw error;
}

async function getSellerVerification(sellerEmail) {
    const { data, error } = await supabaseClient
        .from('seller_verifications')
        .select('*')
        .eq('seller_email', sellerEmail)
        .maybeSingle();
    if (error) return null;
    return data;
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
            const { data: authData, error: authError } = await supabaseClient.auth.signUp({
                email,
                password
            });
            if (authError) throw authError;

            const userId = authData.user.id;
            const { error: profileError } = await supabaseClient
                .from('profiles')
                .insert({ id: userId, email, full_name: name, role });
            if (profileError) throw profileError;

            if (role === 'Seller' || role === 'Farmer') {
                const idType = document.getElementById('reg-id-type').value;
                const idRef = document.getElementById('reg-id-ref').value.trim();
                await saveSellerVerification(email, idType, idRef);
            }

            localStorage.setItem('agri_user', JSON.stringify({ name, email, role }));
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
            const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });
            if (authError) throw authError;

            const { data: profile, error: profileError } = await supabaseClient
                .from('profiles')
                .select('full_name, email, role')
                .eq('email', email)
                .single();
            if (profileError) throw profileError;

            const user = { name: profile.full_name, email: profile.email, role: profile.role };
            localStorage.setItem('agri_user', JSON.stringify(user));
            showAuthMsg("Login successful! Redirecting...", "success");
            setTimeout(() => window.location.href = 'dashboard.html', 500);
        } catch (err) {
            showAuthMsg(err.message, "error");
        }
    });
}