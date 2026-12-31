import { fetchProducts, fetchCategories } from "./api.js";

let allProducts = [];
let selectedCategory = "all";
let cart = JSON.parse(localStorage.getItem("rabtech_cart")) || [];

const productGrid = document.getElementById("product-grid");
const categoryTabs = document.getElementById("category-tabs");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const errorBanner = document.getElementById("error-banner");
const cartCount = document.getElementById("cart-count");
const clearCartBtn = document.getElementById("clear-cart-btn");

// 1. Loading Skeleton State
function showSkeletons(count = 6) {
  productGrid.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="card skeleton-card">
        <div class="skeleton skeleton-img"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    `
    )
    .join("");
}

// 2. Error Banner Helper
function showError(message) {
  errorBanner.textContent = message;
  errorBanner.classList.remove("hidden");
}

function hideError() {
  errorBanner.classList.add("hidden");
}

// 3. Render Category Tabs
function renderCategories(categories) {
  const allCats = ["all", ...categories];
  categoryTabs.innerHTML = allCats
    .map(
      (cat) => `
      <button class="tab-btn ${cat === selectedCategory ? "active" : ""}" data-category="${cat}">
        ${cat.toUpperCase()}
      </button>
    `
    )
    .join("");

  categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCategory = btn.dataset.category;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFiltersAndRender();
    });
  });
}

// 4. Filter, Search & Sort Logic (No Page Reload)
function applyFiltersAndRender() {
  const query = searchInput.value.trim().toLowerCase();
  const sortBy = sortSelect.value;

  let filtered = allProducts.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === "title-asc") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  renderProducts(filtered);
}

// 5. Render Products into DOM
function renderProducts(products) {
  if (products.length === 0) {
    productGrid.innerHTML = `<p class="empty-msg">No matching products found.</p>`;
    return;
  }

  productGrid.innerHTML = products
    .map((product) => {
      const inCart = cart.some((item) => item.id === product.id);
      return `
        <article class="card">
          <img src="${product.image}" alt="${product.title}" loading="lazy" />
          <span class="badge">${product.category}</span>
          <h3>${product.title}</h3>
          <p class="price">$${product.price.toFixed(2)}</p>
          <button class="add-btn ${inCart ? "added" : ""}" data-id="${product.id}">
            ${inCart ? "Added in Cart ✓" : "Add to Cart"}
          </button>
        </article>
      `;
    })
    .join("");

  productGrid.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => toggleCartItem(Number(btn.dataset.id)));
  });
}

// 6. localStorage State Caching
function toggleCartItem(productId) {
  const exists = cart.some((item) => item.id === productId);
  if (exists) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    const product = allProducts.find((p) => p.id === productId);
    if (product) cart.push({ id: product.id, title: product.title, price: product.price });
  }
  localStorage.setItem("rabtech_cart", JSON.stringify(cart));
  updateCartUI();
  applyFiltersAndRender();
}

function updateCartUI() {
  cartCount.textContent = cart.length;
}

// Event Listeners
searchInput.addEventListener("input", applyFiltersAndRender);
sortSelect.addEventListener("change", applyFiltersAndRender);
clearCartBtn.addEventListener("click", () => {
  cart = [];
  localStorage.removeItem("rabtech_cart");
  updateCartUI();
  applyFiltersAndRender();
});

// Initialize App
async function init() {
  hideError();
  updateCartUI();
  showSkeletons();

  try {
    const [products, categories] = await Promise.all([
      fetchProducts(),
      fetchCategories(),
    ]);
    allProducts = products;
    renderCategories(categories);
    applyFiltersAndRender();
  } catch (error) {
    productGrid.innerHTML = "";
    showError(`Network/API Error: ${error.message}. Please check internet and refresh.`);
  }
}

init();
