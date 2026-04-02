let allProducts = [];
let cartCount = 0;
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
// 1. Fetch data
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        allProducts = await response.json();
        displayProducts(allProducts);
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

// 2. Display function (Updated with ₹)
function displayProducts(products) {
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    grid.innerHTML = products.map(product => `
        <div class="product-card bg-white rounded-2xl overflow-hidden border border-gray-100 group shadow-sm">
            <div class="h-64 overflow-hidden relative">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-110 transition duration-500">
                <span class="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold shadow-sm">${product.category}</span>
            </div>
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-lg text-gray-700">${product.name}</h3>
                    <span class="text-indigo-400 font-bold">₹${product.priceINR.toLocaleString('en-IN')}</span>
                </div>
                <div class="flex items-center mb-4">
                    <span class="text-yellow-400">★</span>
                    <span class="text-sm text-gray-500 ml-1">${product.rating}</span>
                </div>
                <button onclick="addToCart()" class="w-full bg-gray-700 text-white py-3 rounded-xl font-semibold hover:bg-indigo-400 transition shadow-md active:scale-95">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// 3. Cart, Filter, and Deals Logic
function addToCart() {
    cartCount++;
    const navCartBtn = document.getElementById('navCartBtn');
    if (navCartBtn) navCartBtn.innerText = `Cart (${cartCount})`;
    alert("Item added to cart!");
}

function openCart() {
    cartCount === 0 ? alert("Your cart is empty!") : alert(`Checking out ${cartCount} items!`);
}

function filterByCategory(category) {
    const filtered = category === 'all' ? allProducts : allProducts.filter(p => p.category === category);
    displayProducts(filtered);
}

function showDeals() {
    // Show items under ₹3000 as deals
    const deals = allProducts.filter(p => p.priceINR < 3000);
    displayProducts(deals);
    alert("Showing our best deals under ₹3,000!");
}

// 4. Sorting Logic (Updated for priceINR)
function sortProducts() {
    const order = document.getElementById('sortOrder').value;
    let sorted = [...allProducts];

    if (order === 'low') sorted.sort((a, b) => a.priceINR - b.priceINR);
    if (order === 'high') sorted.sort((a, b) => b.priceINR - a.priceINR);
    
    displayProducts(sorted);
}

loadProducts();
// --- SEARCH LOGIC START ---

// 1. Function to filter and show products
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const term = searchInput.value.toLowerCase().trim();
    const productGrid = document.getElementById('productGrid');

    // Filter the global allProducts array
    const filtered = allProducts.filter(product => 
        product.name.toLowerCase().includes(term) || 
        product.category.toLowerCase().includes(term)
    );

    // Update the UI
    if (filtered.length > 0) {
        displayProducts(filtered);
    } else {
        productGrid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <h3 class="text-xl font-semibold text-gray-600">No products found for "${term}"</h3>
                <p class="text-gray-400 mt-2">Try checking your spelling or use different keywords.</p>
                <button onclick="displayProducts(allProducts)" class="mt-4 text-indigo-400 underline">Show all products</button>
            </div>
        `;
    }
}

// 2. Event Listeners (Connecting the HTML to the JS)
// Listen for the button click
document.getElementById('searchBtn').addEventListener('click', performSearch);

// Listen for the "Enter" key press inside the input box
document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// --- SEARCH LOGIC END ---



// 1. Show/Hide the Login Popup
function toggleAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.toggle('hidden');
}

// 2. Switch between Login and Sign Up views
function switchAuth(type) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    if (type === 'signup') {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
    } else {
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

// 3. Save new user to LocalStorage
function handleSignup() {
    const name = document.getElementById('signName').value;
    const email = document.getElementById('signEmail').value;
    const pass = document.getElementById('signPass').value;

    if (!name || !email || !pass) return alert("Please fill all fields");

    const users = JSON.parse(localStorage.getItem('users')) || [];
    users.push({ name, email, pass });
    localStorage.setItem('users', JSON.stringify(users));
    
    alert("Account created successfully! Switching to Login.");
    switchAuth('login');
}

// 4. Validate credentials and Login
function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const user = users.find(u => u.email === email && u.pass === pass);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateUserUI(); // Update the header name
        toggleAuthModal(); // Close popup
    } else {
        alert("Invalid email or password!");
    }
}

// 5. Update the Header (Login -> Hi, Name)
function updateUserUI() {
    const userBtn = document.getElementById('userBtn');
    if (currentUser) {
        // Splitting name to show only first name, e.g., "Hi, Debasis"
        userBtn.innerHTML = `Hi, ${currentUser.name.split(' ')[0]} <span class="text-red-500 text-[10px] ml-2 font-bold cursor-pointer" onclick="handleLogout()">LOGOUT</span>`;
        userBtn.onclick = null; // Disable the modal toggle if logged in
    } else {
        userBtn.innerText = "Login";
        userBtn.onclick = toggleAuthModal;
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserUI();
    location.reload(); // Refresh to reset the session
}

// Initialize UI on page load
updateUserUI();