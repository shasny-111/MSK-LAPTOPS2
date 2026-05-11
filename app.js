// =====================
//  MSK LAPTOPS – app.js
// =====================

// ---- Security Config ----
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 2 * 60 * 1000; // 2 minutes

// ---- State ----
const DATA_VERSION = 'v3'; // bump this to force-refresh sample products
const storedVersion = localStorage.getItem('mskDataVersion');
if (storedVersion !== DATA_VERSION) {
  localStorage.removeItem('mskProducts');
  localStorage.setItem('mskDataVersion', DATA_VERSION);
}
let products = JSON.parse(localStorage.getItem('mskProducts') || '[]');
let users = JSON.parse(localStorage.getItem('mskUsers') || '[{"username":"admin","password":"admin123","name":"Admin","type":"username"}]');
let currentUser = JSON.parse(localStorage.getItem('mskCurrentUser') || 'null');
let currentFilter = 'all';
let loginAttempts = parseInt(localStorage.getItem('mskLoginAttempts') || '0');
let lockoutUntil = parseInt(localStorage.getItem('mskLockoutUntil') || '0');
let currentLoginTab = 'username';
let currentRegisterTab = 'username';
let chatStarted = false;
let chatUserName = '';
let chatOpen = false;

// ---- Sample Products (pre-load if empty) ----
if (products.length === 0) {
  products = [
    {
      id: Date.now() + 1, name: "HP Pavilion 15", brand: "HP", category: "student",
      price: 145000, oldPrice: 165000,
      processor: "Intel Core i5-12th Gen", ram: "8GB DDR4", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80",
      stock: "instock",
      desc: "Perfect for students and everyday computing tasks."
    },
    {
      id: Date.now() + 2, name: "Lenovo IdeaPad Gaming 3", brand: "Lenovo", category: "gaming",
      price: 225000, oldPrice: 260000,
      processor: "AMD Ryzen 5 5600H", ram: "16GB DDR4", storage: "1TB SSD",
      image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80",
      stock: "instock",
      desc: "Powerful gaming laptop with NVIDIA GTX 1650 graphics."
    },
    {
      id: Date.now() + 3, name: "Dell Latitude 5420", brand: "Dell", category: "business",
      price: 195000, oldPrice: 0,
      processor: "Intel Core i7-11th Gen", ram: "16GB DDR4", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80",
      stock: "instock",
      desc: "Professional business laptop built for enterprise use."
    },
    {
      id: Date.now() + 4, name: "Asus ProArt Studiobook", brand: "Asus", category: "creative",
      price: 310000, oldPrice: 350000,
      processor: "Intel Core i9-12th Gen", ram: "32GB DDR5", storage: "2TB SSD",
      image: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=600&q=80",
      stock: "limited",
      desc: "OLED display with 100% DCI-P3 colour accuracy for creators."
    },
    {
      id: Date.now() + 5, name: "Acer Aspire 5", brand: "Acer", category: "student",
      price: 115000, oldPrice: 135000,
      processor: "AMD Ryzen 5 5500U", ram: "8GB DDR4", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&q=80",
      stock: "instock",
      desc: "Great value laptop for students and light users."
    },
    {
      id: Date.now() + 6, name: "Dell XPS 15", brand: "Dell", category: "creative",
      price: 290000, oldPrice: 325000,
      processor: "Intel Core i9-13th Gen", ram: "32GB DDR5", storage: "1TB SSD",
      image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80",
      stock: "instock",
      desc: "Stunning InfinityEdge OLED display, RTX 4060 for creators & power users."
    },
    {
      id: Date.now() + 7, name: "Asus ROG Strix G15", brand: "Asus", category: "gaming",
      price: 310000, oldPrice: 345000,
      processor: "AMD Ryzen 9 6900HX", ram: "32GB DDR5", storage: "1TB SSD",
      image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&q=80",
      stock: "instock",
      desc: "Ultimate gaming beast with RTX 3070 Ti & 165Hz display."
    },
    {
      id: Date.now() + 8, name: "Lenovo ThinkPad X1 Carbon", brand: "Lenovo", category: "business",
      price: 255000, oldPrice: 285000,
      processor: "Intel Core i7-12th Gen", ram: "16GB DDR5", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=600&q=80",
      stock: "instock",
      desc: "Ultra-light MIL-SPEC business laptop with legendary ThinkPad keyboard."
    },
    // ---- USED LAPTOPS ----
    {
      id: Date.now() + 9, name: "HP 250 G7 (Used – Good)", brand: "HP", category: "used",
      price: 42000, oldPrice: 95000,
      processor: "Intel Core i3-8th Gen", ram: "4GB DDR4", storage: "256GB SSD",
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80",
      stock: "instock",
      desc: "Lightly used, fully tested. Battery holds 3+ hours. Minor cosmetic scratches."
    },
    {
      id: Date.now() + 10, name: "Dell Inspiron 15 (Used – Excellent)", brand: "Dell", category: "used",
      price: 68000, oldPrice: 145000,
      processor: "Intel Core i5-10th Gen", ram: "8GB DDR4", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80",
      stock: "instock",
      desc: "Excellent condition, looks almost new. Full charge cycle tested."
    },
    {
      id: Date.now() + 11, name: "Lenovo ThinkPad E14 (Used – Very Good)", brand: "Lenovo", category: "used",
      price: 85000, oldPrice: 180000,
      processor: "AMD Ryzen 5 4500U", ram: "8GB DDR4", storage: "512GB SSD",
      image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80",
      stock: "instock",
      desc: "Business grade ThinkPad, sturdy build. Very good condition."
    },
    {
      id: Date.now() + 12, name: "Acer Aspire 3 (Used – Fair)", brand: "Acer", category: "used",
      price: 28000, oldPrice: 75000,
      processor: "Intel Celeron N4020", ram: "4GB DDR4", storage: "128GB SSD",
      image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80",
      stock: "instock",
      desc: "Budget pick for basic tasks. Functional, some visible wear."
    }
  ];
  saveProducts();
}

function saveProducts() {
  localStorage.setItem('mskProducts', JSON.stringify(products));
}

// ---- NAVIGATION ----
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const map = { home: 'navHome', about: 'navAbout', admin: 'navAdmin', brands: 'navBrands' };
  if (map[page]) document.getElementById(map[page])?.classList.add('active');

  window.scrollTo(0, 0);

  if (page === 'home') renderProducts();
  if (page === 'admin') {
    if (!currentUser) { showPage('home'); openModal(); return; }
    renderAdminList();
  }
  document.getElementById('mobileMenu').classList.remove('open');
}

function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ---- SECURITY ----
function isLockedOut() {
  const now = Date.now();
  if (lockoutUntil > now) return true;
  if (lockoutUntil > 0 && lockoutUntil <= now) {
    // Lockout expired, reset
    loginAttempts = 0;
    lockoutUntil = 0;
    localStorage.setItem('mskLoginAttempts', '0');
    localStorage.setItem('mskLockoutUntil', '0');
  }
  return false;
}

function recordFailedAttempt() {
  loginAttempts++;
  localStorage.setItem('mskLoginAttempts', loginAttempts.toString());
  if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
    lockoutUntil = Date.now() + LOCKOUT_DURATION_MS;
    localStorage.setItem('mskLockoutUntil', lockoutUntil.toString());
  }
  updateAttemptsBadge();
}

function resetLoginAttempts() {
  loginAttempts = 0;
  lockoutUntil = 0;
  localStorage.setItem('mskLoginAttempts', '0');
  localStorage.setItem('mskLockoutUntil', '0');
  updateAttemptsBadge();
}

function updateAttemptsBadge() {
  const badge = document.getElementById('loginAttemptsBadge');
  if (!badge) return;
  const remaining = MAX_LOGIN_ATTEMPTS - loginAttempts;
  if (loginAttempts > 0 && !isLockedOut() && remaining > 0) {
    badge.style.display = 'inline-flex';
    badge.textContent = `${remaining} attempt${remaining !== 1 ? 's' : ''} left`;
    badge.className = remaining <= 2 ? 'attempts-badge danger' : 'attempts-badge warning';
  } else {
    badge.style.display = 'none';
  }
}

// ---- LOGIN / AUTH ----
function toggleLogin() {
  if (currentUser) {
    logout();
  } else {
    openModal();
  }
}

function openModal() {
  document.getElementById('loginModal').classList.add('open');
  showLogin();
}

function closeModal() {
  document.getElementById('loginModal').classList.remove('open');
  clearLoginErrors();
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('loginModal')) closeModal();
}

function showLogin() {
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('registerForm').style.display = 'none';
  clearLoginErrors();
  updateAttemptsBadge();
}

function showRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
  clearLoginErrors();
}

function clearLoginErrors() {
  const le = document.getElementById('loginError');
  const re = document.getElementById('registerError');
  const rs = document.getElementById('registerSuccess');
  if (le) le.style.display = 'none';
  if (re) re.style.display = 'none';
  if (rs) rs.style.display = 'none';
}

// ---- LOGIN TABS ----
function switchLoginTab(tab) {
  currentLoginTab = tab;
  ['username', 'gmail', 'phone'].forEach(t => {
    document.getElementById('tab-' + t).classList.toggle('active', t === tab);
    document.getElementById('login-' + t + '-section').style.display = t === tab ? 'block' : 'none';
  });
  clearLoginErrors();
}

function switchRegisterTab(tab) {
  currentRegisterTab = tab;
  ['username', 'gmail', 'phone'].forEach(t => {
    document.getElementById('rtab-' + t).classList.toggle('active', t === tab);
    document.getElementById('reg-' + t + '-section').style.display = t === tab ? 'block' : 'none';
  });
}

// ---- PASSWORD VISIBILITY TOGGLE ----
function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  const icon = btn.querySelector('i');
  if (inp.type === 'password') {
    inp.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    inp.type = 'password';
    icon.className = 'fas fa-eye';
  }
}

// ---- PASSWORD STRENGTH ----
function checkPasswordStrength(pw) {
  const fill = document.getElementById('pwStrengthFill');
  const label = document.getElementById('pwStrengthLabel');
  if (!fill) return;
  let strength = 0;
  if (pw.length >= 6) strength++;
  if (pw.length >= 10) strength++;
  if (/[A-Z]/.test(pw)) strength++;
  if (/[0-9]/.test(pw)) strength++;
  if (/[^A-Za-z0-9]/.test(pw)) strength++;

  const levels = [
    { pct: 0, color: 'transparent', text: '' },
    { pct: 20, color: '#FF6B6B', text: 'Very Weak' },
    { pct: 40, color: '#FF9800', text: 'Weak' },
    { pct: 60, color: '#FFC107', text: 'Fair' },
    { pct: 80, color: '#00D4AA', text: 'Strong' },
    { pct: 100, color: '#22c55e', text: 'Very Strong' },
  ];
  const lvl = levels[Math.min(strength, 5)];
  fill.style.width = lvl.pct + '%';
  fill.style.background = lvl.color;
  label.textContent = lvl.text;
  label.style.color = lvl.color;
}

// ---- DO LOGIN ----
function doLogin() {
  const errEl = document.getElementById('loginError');
  const errText = document.getElementById('loginErrorText');

  // Check lockout
  if (isLockedOut()) {
    const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
    errEl.style.display = 'flex';
    errText.textContent = `Account locked. Try again in ${remaining}s.`;
    document.getElementById('loginBtn').disabled = true;
    setTimeout(() => {
      if (document.getElementById('loginBtn')) document.getElementById('loginBtn').disabled = false;
      updateAttemptsBadge();
    }, remaining * 1000);
    return;
  }

  let user = null;

  if (currentLoginTab === 'username') {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    if (!username || !password) {
      errEl.style.display = 'flex'; errText.textContent = 'Please fill in all fields.'; return;
    }
    user = users.find(u => u.username === username && u.password === password && (u.type === 'username' || !u.type));
  } else if (currentLoginTab === 'gmail') {
    const gmail = document.getElementById('loginGmail').value.trim().toLowerCase();
    const password = document.getElementById('loginGmailPw').value.trim();
    if (!gmail || !password) {
      errEl.style.display = 'flex'; errText.textContent = 'Please fill in all fields.'; return;
    }
    if (!gmail.endsWith('@gmail.com')) {
      errEl.style.display = 'flex'; errText.textContent = 'Please enter a valid Gmail address.'; return;
    }
    user = users.find(u => u.gmail === gmail && u.password === password);
  } else if (currentLoginTab === 'phone') {
    const code = document.getElementById('loginPhoneCode').value;
    const phone = document.getElementById('loginPhone').value.trim();
    const password = document.getElementById('loginPhonePw').value.trim();
    if (!phone || !password) {
      errEl.style.display = 'flex'; errText.textContent = 'Please fill in all fields.'; return;
    }
    const fullPhone = code + phone;
    user = users.find(u => u.phone === fullPhone && u.password === password);
  }

  if (!user) {
    recordFailedAttempt();
    const remaining = MAX_LOGIN_ATTEMPTS - loginAttempts;
    if (isLockedOut()) {
      errEl.style.display = 'flex';
      errText.textContent = `Too many failed attempts. Locked for 2 minutes.`;
    } else {
      errEl.style.display = 'flex';
      errText.textContent = remaining > 0
        ? `Invalid credentials. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`
        : 'Invalid credentials.';
    }
    // Shake animation
    document.querySelector('.modal').classList.add('shake');
    setTimeout(() => document.querySelector('.modal').classList.remove('shake'), 500);
    return;
  }

  resetLoginAttempts();
  currentUser = user;
  localStorage.setItem('mskCurrentUser', JSON.stringify(user));
  closeModal();
  updateAuthUI();
  showToast(`Welcome back, ${user.name}! 👋`, 'success');
}

// ---- DO REGISTER ----
function doRegister() {
  const password = document.getElementById('regPassword').value.trim();
  const passwordConfirm = document.getElementById('regPasswordConfirm').value.trim();
  const err = document.getElementById('registerError');
  const suc = document.getElementById('registerSuccess');

  if (password !== passwordConfirm) {
    err.style.display = 'block'; err.textContent = 'Passwords do not match.'; return;
  }
  if (password.length < 6) {
    err.style.display = 'block'; err.textContent = 'Password must be at least 6 characters.'; return;
  }

  let newUser = { password };

  if (currentRegisterTab === 'username') {
    const name = document.getElementById('regName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    if (!name || !username) { err.style.display = 'block'; err.textContent = 'All fields are required.'; return; }
    if (users.find(u => u.username === username)) {
      err.style.display = 'block'; err.textContent = 'Username already taken.'; return;
    }
    newUser = { ...newUser, name, username, type: 'username' };
  } else if (currentRegisterTab === 'gmail') {
    const name = document.getElementById('regNameGmail').value.trim();
    const gmail = document.getElementById('regGmail').value.trim().toLowerCase();
    if (!name || !gmail) { err.style.display = 'block'; err.textContent = 'All fields are required.'; return; }
    if (!gmail.endsWith('@gmail.com')) { err.style.display = 'block'; err.textContent = 'Please enter a valid Gmail address.'; return; }
    if (users.find(u => u.gmail === gmail)) {
      err.style.display = 'block'; err.textContent = 'Gmail already registered.'; return;
    }
    newUser = { ...newUser, name, gmail, username: gmail.split('@')[0], type: 'gmail' };
  } else if (currentRegisterTab === 'phone') {
    const name = document.getElementById('regNamePhone').value.trim();
    const code = document.getElementById('regPhoneCode').value;
    const phone = document.getElementById('regPhone').value.trim();
    if (!name || !phone) { err.style.display = 'block'; err.textContent = 'All fields are required.'; return; }
    if (phone.length < 7) { err.style.display = 'block'; err.textContent = 'Please enter a valid phone number.'; return; }
    const fullPhone = code + phone;
    if (users.find(u => u.phone === fullPhone)) {
      err.style.display = 'block'; err.textContent = 'Phone number already registered.'; return;
    }
    newUser = { ...newUser, name, phone: fullPhone, username: 'user_' + phone, type: 'phone' };
  }

  err.style.display = 'none';
  users.push(newUser);
  localStorage.setItem('mskUsers', JSON.stringify(users));
  suc.style.display = 'block';
  suc.textContent = '✅ Account created! You can now login.';
  setTimeout(showLogin, 1800);
}

function logout() {
  currentUser = null;
  localStorage.removeItem('mskCurrentUser');
  updateAuthUI();
  showPage('home');
  showToast('Logged out successfully.', 'success');
}

function updateAuthUI() {
  const loggedIn = !!currentUser;
  const loginBtnText = document.getElementById('loginBtnText');
  const mobileLoginText = document.getElementById('mobileLoginText');
  if (loginBtnText) loginBtnText.textContent = loggedIn ? 'Logout' : 'Login';
  if (mobileLoginText) mobileLoginText.textContent = loggedIn ? 'Logout' : 'Login';
  const navAdmin = document.getElementById('navAdmin');
  const mobileAdminLink = document.getElementById('mobileAdminLink');
  if (navAdmin) navAdmin.style.display = loggedIn ? 'flex' : 'none';
  if (mobileAdminLink) mobileAdminLink.style.display = loggedIn ? 'flex' : 'none';
}

// ---- SEARCH ----
function searchProducts() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  runSearch(query);
}

function heroSearchProducts() {
  const query = document.getElementById('heroSearch').value.trim().toLowerCase();
  if (!query) return;
  document.getElementById('searchInput').value = query;
  runSearch(query);
}

function runSearch(query) {
  const results = document.getElementById('searchResults');
  const grid = document.getElementById('searchGrid');
  if (!query) {
    results.style.display = 'none';
    document.getElementById('productsSection').style.display = 'block';
    return;
  }
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.brand.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    (p.processor && p.processor.toLowerCase().includes(query)) ||
    (p.desc && p.desc.toLowerCase().includes(query))
  );
  results.style.display = 'block';
  document.getElementById('productsSection').style.display = 'none';
  grid.innerHTML = filtered.length ? filtered.map(productCard).join('') : `
    <div class="empty-state" style="grid-column:1/-1">
      <i class="fas fa-search" style="font-size:3rem;display:block;margin-bottom:.5rem;color:var(--border)"></i>
      <p>No results for "<strong>${query}</strong>"</p>
    </div>`;
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('heroSearch').value = '';
  document.getElementById('searchResults').style.display = 'none';
  document.getElementById('productsSection').style.display = 'block';
}

// ---- PRODUCTS RENDER ----
function renderProducts(filter) {
  if (filter !== undefined) currentFilter = filter;
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  const totalEl = document.getElementById('totalProducts');
  if (totalEl) totalEl.textContent = products.length;

  let list = products;
  if (currentFilter !== 'all') list = products.filter(p => p.category === currentFilter);

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    grid.innerHTML = list.map(productCard).join('');
  }
}

function productCard(p) {
  const saving = p.oldPrice && p.oldPrice > p.price
    ? `<span class="price-saving">Save LKR ${(p.oldPrice - p.price).toLocaleString()}</span>` : '';
  const stockClass = { instock: 'badge-instock', limited: 'badge-limited', outofstock: 'badge-outofstock' }[p.stock] || 'badge-instock';
  const stockLabel = { instock: 'In Stock', limited: 'Limited', outofstock: 'Out of Stock' }[p.stock] || 'In Stock';
  const usedBadge = p.category === 'used' ? `<div class="product-badge badge-used" style="top:2.5rem">♻️ Used</div>` : '';
  const imgContent = p.image
    ? `<div class="product-img"><img src="${p.image}" alt="${p.name}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-laptop\\'></i>'"/></div>`
    : `<div class="product-img"><i class="fas fa-laptop"></i></div>`;
  const waMsg = encodeURIComponent(`Hi MSK LAPTOPS! I'm interested in *${p.name}* (${p.brand}) for LKR ${p.price.toLocaleString()}. Is it available?`);

  return `
    <div class="product-card">
      <div class="product-badge ${stockClass}">${stockLabel}</div>
      ${p.oldPrice && p.oldPrice > p.price ? '<div class="product-badge badge-sale" style="top:2.5rem">SALE</div>' : ''}
      ${usedBadge}
      ${imgContent}
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-specs">
          ${p.processor ? `<span><i class="fas fa-microchip"></i>${p.processor}</span>` : ''}
          ${p.ram ? `<span><i class="fas fa-memory"></i>${p.ram}</span>` : ''}
          ${p.storage ? `<span><i class="fas fa-hdd"></i>${p.storage}</span>` : ''}
        </div>
        <div class="product-price">
          <span class="price-current">LKR ${p.price.toLocaleString()}</span>
          ${p.oldPrice && p.oldPrice > p.price ? `<span class="price-old">LKR ${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        ${saving}
        <div class="product-actions">
          <a class="btn-whatsapp" href="https://wa.me/94752646768?text=${waMsg}" target="_blank">
            <i class="fab fa-whatsapp"></i> Buy on WhatsApp
          </a>
        </div>
      </div>
    </div>`;
}

// ---- FILTER ----
function filterProducts(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(cat);
}

// ---- ADMIN LIST ----
function renderAdminList(query = '') {
  const list = document.getElementById('adminProductList');
  document.getElementById('adminCount').textContent = products.length;
  let filtered = products;
  if (query) filtered = products.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.brand.toLowerCase().includes(query.toLowerCase())
  );
  if (filtered.length === 0) {
    list.innerHTML = `<div class="admin-empty"><i class="fas fa-box-open"></i><p>No products found.</p></div>`;
    return;
  }
  list.innerHTML = filtered.map(p => `
    <div class="admin-item" id="item-${p.id}">
      <i class="fas fa-laptop admin-item-icon"></i>
      <div class="admin-item-info">
        <strong>${p.name}</strong>
        <span>${p.brand} · ${p.category} · ${p.stock}</span>
      </div>
      <span class="admin-item-price">LKR ${p.price.toLocaleString()}</span>
      <button class="btn-delete" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
    </div>
  `).join('');
}

function filterAdminList(val) { renderAdminList(val); }

// ---- ADD PRODUCT ----
function addProduct(e) {
  e.preventDefault();
  const product = {
    id: Date.now(),
    name: document.getElementById('pName').value.trim(),
    brand: document.getElementById('pBrand').value,
    category: document.getElementById('pCategory').value,
    price: parseInt(document.getElementById('pPrice').value),
    oldPrice: parseInt(document.getElementById('pOldPrice').value) || 0,
    processor: document.getElementById('pProcessor').value.trim(),
    ram: document.getElementById('pRam').value.trim(),
    storage: document.getElementById('pStorage').value.trim(),
    image: document.getElementById('pImage').value.trim(),
    desc: document.getElementById('pDesc').value.trim(),
    stock: document.getElementById('pStock').value
  };
  products.unshift(product);
  saveProducts();
  renderAdminList();
  document.getElementById('addProductForm').reset();
  showToast(`✅ "${product.name}" added successfully!`, 'success');
}

// ---- DELETE PRODUCT ----
function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return;
  const name = products[idx].name;
  products.splice(idx, 1);
  saveProducts();
  renderAdminList();
  showToast(`🗑️ "${name}" deleted.`, 'error');
}

// ==================
//  CHAT SYSTEM
// ==================
const BOT_RESPONSES = {
  'buy a laptop': [
    "Great choice! 🛒 We have HP, Dell, Lenovo, Asus & Acer. What's your budget?",
    "Our laptops range from LKR 28,000 to 320,000+. You can also chat us on WhatsApp for quick help!"
  ],
  'best deals': [
    "🔥 Current hot deals:\n• HP Pavilion 15 – LKR 145,000\n• Acer Aspire 5 – LKR 115,000\n• Used ThinkPad – LKR 85,000\nVisit us in store for exclusive offers!",
  ],
  'store info': [
    "📍 We're at Kurijakerny-01, Kinniya, Sri Lanka.\n⏰ Open 7 days a week!\n📞 WhatsApp: +94 752 646 768",
  ],
  'whatsapp': [
    "You can reach us directly on WhatsApp! Click the green button below or tap here 👇"
  ],
  'location': [
    "📍 Kurijakerny-01, Kinniya, Sri Lanka. Open daily!"
  ],
  'price': [
    "Our prices range from LKR 28,000 (used) to 320,000+ (premium). We have something for every budget!"
  ],
  'warranty': [
    "✅ All new laptops come with manufacturer warranty. Used laptops have a 3-month shop warranty."
  ],
  'delivery': [
    "🚚 We offer delivery within Sri Lanka. Contact us on WhatsApp for delivery details and charges."
  ],
  'default': [
    "Thanks for your message! For the fastest response, please contact us on WhatsApp 📱",
    "I'll connect you with our team. You can also reach us on WhatsApp for instant help!",
    "That's a great question! Our team can help you best via WhatsApp. Click the WA button below!",
  ]
};

function toggleChat() {
  chatOpen = !chatOpen;
  const widget = document.getElementById('chatWidget');
  const fab = document.getElementById('chatFab');
  const badge = document.getElementById('chatFabBadge');
  widget.style.display = chatOpen ? 'flex' : 'none';
  fab.classList.toggle('active', chatOpen);
  if (chatOpen && badge) badge.style.display = 'none';
}

function minimizeChat() {
  chatOpen = false;
  document.getElementById('chatWidget').style.display = 'none';
  document.getElementById('chatFab').classList.remove('active');
}

function closeChat() {
  minimizeChat();
}

function startChat() {
  const nameInput = document.getElementById('chatUserName');
  const name = nameInput.value.trim();
  if (!name) { nameInput.style.borderColor = '#FF6B6B'; return; }
  chatUserName = name;
  chatStarted = true;
  document.getElementById('chatUserForm').style.display = 'none';
  document.getElementById('chatInputArea').style.display = 'flex';
  addBotMessage(`Hi ${name}! 😊 How can I help you today?`);
}

function sendChatMsg() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  addUserMessage(msg);
  input.value = '';
  setTimeout(() => {
    const response = getBotResponse(msg);
    addBotMessage(response);
  }, 700 + Math.random() * 500);
}

function sendQuickReply(msg) {
  const qr = document.getElementById('quickReplies');
  if (qr) qr.style.display = 'none';
  if (!chatStarted) {
    // show user form first
    document.getElementById('chatUserForm').style.display = 'block';
    document.getElementById('chatUserName').placeholder = 'Enter your name to continue...';
    // Store pending message
    document.getElementById('chatUserName').dataset.pending = msg;
    const startBtn = document.querySelector('.chat-form-row button');
    startBtn.onclick = () => {
      const nameInput = document.getElementById('chatUserName');
      const name = nameInput.value.trim();
      if (!name) { nameInput.style.borderColor = '#FF6B6B'; return; }
      chatUserName = name;
      chatStarted = true;
      document.getElementById('chatUserForm').style.display = 'none';
      document.getElementById('chatInputArea').style.display = 'flex';
      addBotMessage(`Hi ${name}! 😊`);
      addUserMessage(msg);
      setTimeout(() => addBotMessage(getBotResponse(msg)), 700);
    };
    return;
  }
  addUserMessage(msg);
  setTimeout(() => addBotMessage(getBotResponse(msg)), 700);
}

function getBotResponse(msg) {
  const lower = msg.toLowerCase();
  for (const key of Object.keys(BOT_RESPONSES)) {
    if (key !== 'default' && lower.includes(key.toLowerCase())) {
      const responses = BOT_RESPONSES[key];
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  const defaults = BOT_RESPONSES['default'];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

function addUserMessage(text) {
  const msgs = document.getElementById('chatMessages');
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  msgs.innerHTML += `
    <div class="chat-msg user">
      <div class="chat-bubble">${escapeHtml(text)}</div>
      <div class="chat-time">${time}</div>
    </div>`;
  msgs.scrollTop = msgs.scrollHeight;
}

function addBotMessage(text) {
  const msgs = document.getElementById('chatMessages');
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  // Show typing dot first
  const typingId = 'typing-' + Date.now();
  msgs.innerHTML += `<div class="chat-msg bot" id="${typingId}"><div class="chat-bubble typing-indicator"><span></span><span></span><span></span></div></div>`;
  msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => {
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();
    msgs.innerHTML += `
      <div class="chat-msg bot">
        <div class="chat-bubble">${text.replace(/\n/g, '<br>')}</div>
        <div class="chat-time">${time}</div>
      </div>`;
    msgs.scrollTop = msgs.scrollHeight;
  }, 600);
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---- TOAST ----
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => { t.className = 'toast'; }, 3000);
}

// ---- INIT ----
function init() {
  updateAuthUI();
  renderProducts();
  showPage('home');
  // Show chat badge after 3 seconds
  setTimeout(() => {
    const badge = document.getElementById('chatFabBadge');
    if (badge) badge.style.display = 'flex';
  }, 3000);
}

init();
