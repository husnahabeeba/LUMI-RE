/**
 * LUMIÈRE - Main JavaScript
 * Handles Data, Rendering, Cart, and Navigation
 */

// --- Mock Data ---
const products = [
    {
        id: "prod_001",
        name: "Luminous Glow Serum",
        category: "Serums",
        price: 48.00,
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=800",
        description: "A potent Vitamin C serum that brightens and evens skin tone for a radiant complexion.",
        ingredients: ["Vitamin C", "Hyaluronic Acid", "Ferulic Acid"]
    },
    {
        id: "prod_002",
        name: "Hydra-Repair Cream",
        category: "Moisturizers",
        price: 55.00,
        image: "https://images.unsplash.com/photo-1608248597279-f99d160bfbc8?auto=format&fit=crop&q=80&w=800",
        description: "Deeply restorative moisturizer that strengthens the skin barrier and locks in hydration.",
        ingredients: ["Ceramides", "Squalane", "Peptides"]
    },
    {
        id: "prod_003",
        name: "Botanical Facial Oil",
        category: "Oils",
        price: 62.00,
        image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=800",
        description: "A luxurious blend of nutrient-rich oils to soothe, nourish, and protect gentle skin.",
        ingredients: ["Jojoba Oil", "Rosehip Oil", "Vitamin E"]
    },
    {
        id: "prod_004",
        name: "Purifying Gel Cleanser",
        category: "Cleansers",
        price: 32.00,
        image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=800",
        description: "Gentle yet effective cleanser that removes impurities without stripping natural oils.",
        ingredients: ["Aloe Vera", "Green Tea Extract", "Salicylic Acid"]
    }
];

// --- State ---
const state = {
    cart: JSON.parse(localStorage.getItem('lumiere_cart')) || []
};

// --- DOM Elements ---
const dom = {
    featuredGrid: document.getElementById('featuredGrid'),
    shopGrid: document.getElementById('shopGrid'), // Will be null on index
    cartCount: document.querySelector('.cart-count'),
    miniCart: document.getElementById('miniCart'),
    miniCartItems: document.getElementById('miniCartItems'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartBtn: document.querySelector('.cart-btn'),
    closeMiniCartBtn: document.getElementById('closeMiniCart'),
    mobileMenuOverlay: document.querySelector('.mobile-menu-overlay'),
    mobileMenuBtn: document.querySelector('.mobile-menu-btn'),
    closeMenuBtn: document.querySelector('.close-menu-btn')
};

// --- Functions ---

// 1. Render Product Card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image-wrapper">
            <a href="product.html?id=${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-img">
            </a>
            <div class="product-overlay">
                <button class="add-btn" onclick="addToCart('${product.id}')">Add to Cart - $${product.price.toFixed(2)}</button>
            </div>
        </div>
        <div class="product-info">
            <div class="product-cat">${product.category}</div>
            <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
            <div class="product-price">$${product.price.toFixed(2)}</div>
        </div>
    `;
    return card;
}

// 2. Init Page Content
function init() {
    // Render Featured Products (Index Page)
    if (dom.featuredGrid) {
        dom.featuredGrid.innerHTML = ''; // Clear loading
        // Show first 3 products
        products.slice(0, 3).forEach(p => {
            dom.featuredGrid.appendChild(createProductCard(p));
        });
    }

    // Render Shop Grid (Shop Page) - If we were on shop page
    if (dom.shopGrid) {
        dom.shopGrid.innerHTML = '';
        products.forEach(p => {
            dom.shopGrid.appendChild(createProductCard(p));
        });
    }

    // Init UI
    updateCartUI();
    setupEventListeners();
}

// 3. Cart Logic
window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = state.cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    
    // Open cart to show feedback
    dom.miniCart.classList.remove('hidden');
};

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('lumiere_cart', JSON.stringify(state.cart));
}

function updateCartUI() {
    if (!dom.cartCount) return;

    // Update Count
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    dom.cartCount.textContent = totalItems;

    // Update Mini Cart HTML
    if (state.cart.length === 0) {
        dom.miniCartItems.innerHTML = '<p class="empty-msg" style="padding: 1rem; text-align: center; color: #78716C;">Your bag is empty.</p>';
        dom.cartSubtotal.textContent = '$0.00';
    } else {
        dom.miniCartItems.innerHTML = state.cart.map(item => `
            <div style="display: flex; gap: 10px; margin-bottom: 15px; border-bottom: 1px solid #f0f0f0; padding-bottom: 10px;">
                <img src="${item.image}" style="width: 50px; height: 60px; object-fit: cover;">
                <div style="flex: 1;">
                    <div style="font-size: 0.9rem; font-weight: 500;">${item.name}</div>
                    <div style="font-size: 0.8rem; color: #78716C;">$${item.price} x ${item.quantity}</div>
                </div>
                <button onclick="removeFromCart('${item.id}')" style="color: #999; font-size: 1.2rem;">&times;</button>
            </div>
        `).join('');

        const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        dom.cartSubtotal.textContent = '$' + subtotal.toFixed(2);
    }
}

// 4. Event Listeners
function setupEventListeners() {
    // Mobile Menu
    dom.mobileMenuBtn?.addEventListener('click', () => {
        dom.mobileMenuOverlay.classList.add('active');
    });

    dom.closeMenuBtn?.addEventListener('click', () => {
        dom.mobileMenuOverlay.classList.remove('active');
    });
    
    // Mini Cart
    dom.cartBtn?.addEventListener('click', () => {
        dom.miniCart.classList.toggle('hidden');
    });

    dom.closeMiniCartBtn?.addEventListener('click', () => {
        dom.miniCart.classList.add('hidden');
    });
}

// Start
document.addEventListener('DOMContentLoaded', init);
