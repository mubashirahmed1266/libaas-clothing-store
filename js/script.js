// 1. Product Search and Category Filtering

const productCards = document.querySelectorAll(".product-card");
const productSearch = document.getElementById("product-search");
const headerSearch = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const noProducts = document.getElementById("no-products");

let activeCategory = "all";
let searchText = "";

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

    if (noProducts) {
        noProducts.hidden = visibleProducts !== 0;
    }
}

if (productSearch) {
    productSearch.addEventListener("input", () => {
        searchText = productSearch.value.trim().toLowerCase();

        if (headerSearch) {
            headerSearch.value = productSearch.value;
        }

        filterProducts();
    });
}

if (headerSearch) {
    headerSearch.addEventListener("input", () => {
        searchText = headerSearch.value.trim().toLowerCase();

        if (productSearch) {
            productSearch.value = headerSearch.value;
        }

        filterProducts();
    });
}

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


// 2. Product Details and Quick View

const productModal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");

const modalImage = document.getElementById("modal-image");
const modalCategory = document.getElementById("modal-category");
const modalName = document.getElementById("modal-name");
const modalPrice = document.getElementById("modal-price");
const modalDescription = document.getElementById("modal-description");

const modalAddToCart = document.getElementById("modal-add-to-cart");

let selectedProductId = null;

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

    selectedProductId = productId;

    if (modalImage && image) {
        modalImage.src = image.src;
        modalImage.alt = image.alt || name;
    }

    if (modalName) modalName.textContent = name;

    if (modalPrice) {
        modalPrice.textContent =
            `Rs. ${Number(price).toLocaleString("en-PK")}`;
    }

    if (modalCategory) {
        modalCategory.textContent = category;
    }

    if (modalDescription) {
        modalDescription.textContent = description;
    }

    if (productModal) {
        productModal.classList.add("active");
    }
});

function closeProductModal() {
    if (productModal) {
        productModal.classList.remove("active");
    }
}

if (modalClose) {
    modalClose.addEventListener("click", closeProductModal);
}

if (productModal) {
    productModal.addEventListener("click", (event) => {
        if (event.target === productModal) {
            closeProductModal();
        }
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeProductModal();
    }
});


// 3. Initial Product Filtering

filterProducts();


// 4. Cart Elements and LocalStorage

const cartToggle = document.getElementById("cart-toggle");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const closeCart = document.getElementById("close-cart");

const cartItems = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("libasCart")
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter((item) => {
            return (
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                typeof item.image === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            );
        }).map((item) => ({
            id: item.id,
            name: item.name,
            image: item.image,
            price: Number(item.price),
            quantity: Number(item.quantity)
        }));

    } catch (error) {
        console.error("Unable to load cart:", error);
        return [];
    }
}

let cart = loadCart();

function saveCart() {
    try {
        localStorage.setItem("libasCart", JSON.stringify(cart));
    } catch (error) {
        console.error("Unable to save cart:", error);
        alert("Your cart could not be saved in this browser.");
    }
}


// 5. Get Product Information

function getProductDetails(productId) {
    const productCard = document.querySelector(
        `.product-card[data-id="${productId}"]`
    );

    if (!productCard) return null;

    const image = productCard.querySelector("img");
    const price = Number(productCard.dataset.price);

    if (!Number.isFinite(price) || price < 0) {
        return null;
    }

    return {
        id: productId,
        name: productCard.dataset.name ||
            productCard.querySelector("h3")?.textContent || "",
        price: price,
        image: image ? image.src : "",
        quantity: 1
    };
}


// 6. Add to Cart

function addToCart(productId) {
    const product = getProductDetails(productId);

    if (!product) return;

    const existingProduct = cart.find(
        (item) => item.id === productId
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push(product);
    }

    renderCart();

    alert(`${product.name} added to your cart!`);
}

document.addEventListener("click", (event) => {
    const addButton = event.target.closest(".add-to-cart");

    if (!addButton) return;

    const productId = addButton.dataset.productId;

    addToCart(productId);
});

if (modalAddToCart) {
    modalAddToCart.addEventListener("click", () => {
        if (selectedProductId) {
            addToCart(selectedProductId);
            closeProductModal();
        }
    });
}


// 7. Quantity Increase and Decrease

function updateQuantity(productId, change) {
    const product = cart.find(
        (item) => item.id === productId
    );

    if (!product) return;

    product.quantity += change;

    if (product.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    renderCart();
}


// 8. Remove Product from Cart

function removeFromCart(productId) {
    cart = cart.filter(
        (item) => item.id !== productId
    );

    renderCart();
}


// 9. Calculate Cart Total

function calculateCartTotal() {
    return cart.reduce((total, product) => {
        return total + (product.price * product.quantity);
    }, 0);
}


// 10. Render Cart

function renderCart() {
    saveCart();

    if (!cartItems) return;

    cartItems.innerHTML = "";

    cart.forEach((product) => {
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

        price.textContent =
            `Rs. ${product.price.toLocaleString("en-PK")}`;

        const quantityControls = document.createElement("div");
        quantityControls.classList.add("quantity-controls");

        const decreaseButton = document.createElement("button");

        decreaseButton.type = "button";
        decreaseButton.textContent = "-";
        decreaseButton.classList.add("quantity-decrease");
        decreaseButton.setAttribute("aria-label", "Decrease quantity");

        const quantity = document.createElement("span");
        quantity.textContent = product.quantity;

        const increaseButton = document.createElement("button");

        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.classList.add("quantity-increase");
        increaseButton.setAttribute("aria-label", "Increase quantity");

        quantityControls.append(
            decreaseButton,
            quantity,
            increaseButton
        );

        const subtotal = document.createElement("p");
        subtotal.classList.add("cart-item-subtotal");

        subtotal.textContent =
            `Rs. ${(product.price * product.quantity).toLocaleString("en-PK")}`;

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.classList.add("remove-cart-item");

        removeButton.setAttribute(
            "aria-label",
            `Remove ${product.name}`
        );

        info.append(
            name,
            price,
            quantityControls,
            subtotal,
            removeButton
        );

        cartItem.append(image, info);
        cartItems.appendChild(cartItem);

        decreaseButton.addEventListener("click", () => {
            updateQuantity(product.id, -1);
        });

        increaseButton.addEventListener("click", () => {
            updateQuantity(product.id, 1);
        });

        removeButton.addEventListener("click", () => {
            removeFromCart(product.id);
        });
    });

    if (cartCount) {
        const totalQuantity = cart.reduce(
            (total, product) => total + product.quantity,
            0
        );

        cartCount.textContent = totalQuantity;
    }

    if (cartEmpty) {
        cartEmpty.style.display =
            cart.length === 0 ? "block" : "none";
    }

    if (cartTotal) {
        cartTotal.textContent =
            `Rs. ${calculateCartTotal().toLocaleString("en-PK")}`;
    }
}


// 11. Shopping Cart Drawer

function openCart() {
    if (cartDrawer) {
        cartDrawer.classList.add("active");
    }

    if (cartOverlay) {
        cartOverlay.classList.add("active");
    }
}

function closeCartDrawer() {
    if (cartDrawer) {
        cartDrawer.classList.remove("active");
    }

    if (cartOverlay) {
        cartOverlay.classList.remove("active");
    }
}

if (cartToggle) {
    cartToggle.addEventListener("click", openCart);
}

if (closeCart) {
    closeCart.addEventListener("click", closeCartDrawer);
}

if (cartOverlay) {
    cartOverlay.addEventListener("click", closeCartDrawer);
}


// 12. WhatsApp Order Integration

const whatsappNumber = "923258711947";
const checkoutBtn = document.getElementById("checkout-btn");

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }

        let message = "Hello LIBAS! I want to place an order.\n\n";
        message += "ORDER DETAILS:\n\n";

        cart.forEach((item, index) => {
            const subtotal = item.price * item.quantity;

            message += `${index + 1}. ${item.name}\n`;
            message += `Price: Rs. ${item.price.toLocaleString("en-PK")}\n`;
            message += `Quantity: ${item.quantity}\n`;
            message += `Subtotal: Rs. ${subtotal.toLocaleString("en-PK")}\n\n`;
        });

        const total = calculateCartTotal();

        message += `TOTAL: Rs. ${total.toLocaleString("en-PK")}\n\n`;
        message += "Please confirm my order. Thank you!";

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");
    });
}


// 13. Initial Cart Render

renderCart();