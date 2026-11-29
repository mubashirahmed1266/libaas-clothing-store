// =====================================
// 1. PRODUCT SEARCH & CATEGORY FILTERING
// =====================================

const productCards = document.querySelectorAll(".product-card");

const productSearch = document.getElementById("product-search");
const headerSearch = document.getElementById("search-input");

const filterButtons = document.querySelectorAll(".filter-btn");
const noProducts = document.getElementById("no-products");

let activeCategory = "all";
let searchText = "";

// Filter Products Function
function filterProducts() {
    let visibleProducts = 0;

    productCards.forEach((card) => {
        const productName = card.dataset.name || "";
        const productCategory = card.dataset.category || "";
        const productText = card.textContent || "";

        const matchesSearch =
            productName.toLowerCase().includes(searchText) ||
            productCategory.toLowerCase().includes(searchText) ||
            productText.toLowerCase().includes(searchText);

        const matchesCategory =
            activeCategory === "all" ||
            productCategory.toLowerCase() === activeCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "";
            visibleProducts++;
        } else {
            card.style.display = "none";
        }
    });

    // No Products Message
    if (noProducts) {
        noProducts.hidden = visibleProducts !== 0;
    }
}

// Product Search Input
if (productSearch) {
    productSearch.addEventListener("input", () => {
        searchText = productSearch.value.trim().toLowerCase();

        if (headerSearch) {
            headerSearch.value = productSearch.value;
        }

        filterProducts();
    });
}

// Header Search Input
if (headerSearch) {
    headerSearch.addEventListener("input", () => {
        searchText = headerSearch.value.trim().toLowerCase();

        if (productSearch) {
            productSearch.value = headerSearch.value;
        }

        filterProducts();
    });
}

// Category Filtering
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.filter.toLowerCase();

        filterProducts();
    });
});


// =====================================
// 2. PRODUCT DETAILS / QUICK VIEW
// =====================================

const productModal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");

const modalImage = document.getElementById("modal-image");
const modalCategory = document.getElementById("modal-category");
const modalName = document.getElementById("modal-name");
const modalPrice = document.getElementById("modal-price");
const modalDescription = document.getElementById("modal-description");

const modalAddToCart = document.getElementById("modal-add-to-cart");

let selectedProductId = null;

// Open Product Details
document.addEventListener("click", (event) => {
    const quickViewButton = event.target.closest(".quick-view-btn");

    if (!quickViewButton) return;

    const productId = quickViewButton.dataset.productId;

    const productCard = document.querySelector(
        `.product-card[data-id="${productId}"]`
    );

    if (!productCard) return;

    const image = productCard.querySelector("img");

    const name =
        productCard.dataset.name ||
        productCard.querySelector("h3")?.textContent ||
        "";

    const price = productCard.dataset.price || "";

    const category = productCard.dataset.category || "";

    const description = productCard.dataset.description ||
        "Discover this elegant piece from our LIBAS collection.";

    // Store Selected Product ID
    selectedProductId = productId;

    // Update Modal Content
    if (modalImage && image) {
        modalImage.src = image.src;
        modalImage.alt = image.alt || name;
    }

    if (modalName) modalName.textContent = name;

    if (modalPrice) {
        modalPrice.textContent = price;
    }

    if (modalCategory) {
        modalCategory.textContent = category;
    }

    if (modalDescription) {
        modalDescription.textContent = description;
    }

    // Show Modal
    if (productModal) {
        productModal.classList.add("active");
    }
});


// Close Modal Function
function closeProductModal() {
    if (productModal) {
        productModal.classList.remove("active");
    }
}

if (modalClose) {
    modalClose.addEventListener("click", closeProductModal);
}

// Close Modal When Clicking Outside
if (productModal) {
    productModal.addEventListener("click", (event) => {
        if (event.target === productModal) {
            closeProductModal();
        }
    });
}

// Close Modal With Escape Key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeProductModal();
    }
});


// =====================================
// 3. INITIAL PRODUCT FILTER
// =====================================

filterProducts();

// =====================================
// 4. ADD TO CART
// =====================================

let cart = [];

const cartToggle = document.getElementById("cart-toggle");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const closeCart = document.getElementById("close-cart");

const cartItems = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartCount = document.getElementById("cart-count");

const cartTotal = document.getElementById("cart-total");


// Get Product Information
function getProductDetails(productId) {

    const productCard = document.querySelector(
        `.product-card[data-id="${productId}"]`
    );

    if (!productCard) return null;

    const image = productCard.querySelector("img");

    return {
        id: productId,
        name: productCard.dataset.name ||
            productCard.querySelector("h3")?.textContent || "",
        price: productCard.dataset.price || "",
        image: image ? image.src : ""
    };
}


// Add Product to Cart
function addToCart(productId) {

    const product = getProductDetails(productId);

    if (!product) return;

    cart.push(product);

    renderCart();

    alert(`${product.name} added to your cart!`);
}


// Add to Cart Buttons
document.addEventListener("click", (event) => {

    const addButton = event.target.closest(".add-to-cart");

    if (!addButton) return;

    const productId = addButton.dataset.productId;

    addToCart(productId);

});


// Add Product Through Quick View Modal
if (modalAddToCart) {

    modalAddToCart.addEventListener("click", () => {

        if (selectedProductId) {

            addToCart(selectedProductId);

            closeProductModal();

        }

    });

}


// =====================================
// 5. SHOPPING CART MANAGEMENT
// =====================================

// Render Cart Products
function renderCart() {

    if (!cartItems) return;

    cartItems.innerHTML = "";

    cart.forEach((product, index) => {

        const cartItem = document.createElement("div");

        cartItem.classList.add("cart-item");

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.style.width = "70px";
        image.style.height = "85px";
        image.style.objectFit = "cover";

        const info = document.createElement("div");
        info.classList.add("cart-item-info");

        const name = document.createElement("h4");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.classList.add("cart-item-price");
        price.textContent = product.price;

        info.appendChild(name);
        info.appendChild(price);

        cartItem.appendChild(image);
        cartItem.appendChild(info);

        cartItems.appendChild(cartItem);

    });


    // Update Cart Count
    if (cartCount) {
        cartCount.textContent = cart.length;
    }


    // Show Empty Cart Message
    if (cartEmpty) {
        cartEmpty.style.display =
            cart.length === 0 ? "block" : "none";
    }

}


// Open Cart Drawer
function openCart() {

    if (cartDrawer) {
        cartDrawer.classList.add("active");
    }

    if (cartOverlay) {
        cartOverlay.classList.add("active");
    }

}


// Close Cart Drawer
function closeCartDrawer() {

    if (cartDrawer) {
        cartDrawer.classList.remove("active");
    }

    if (cartOverlay) {
        cartOverlay.classList.remove("active");
    }

}


// Cart Icon Click
if (cartToggle) {

    cartToggle.addEventListener("click", openCart);

}


// Close Button Click
if (closeCart) {

    closeCart.addEventListener("click", closeCartDrawer);

}


// Overlay Click
if (cartOverlay) {

    cartOverlay.addEventListener("click", closeCartDrawer);

}


// Initial Cart Render
renderCart();