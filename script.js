const config = window.ACCARDI_CONFIG || {};
const products = [
  {
    id: "ac-milan-white-long",
    name: "AC Milan-Inspired White Long-Sleeve Jersey",
    category: "Shirts",
    price: 489,
    image: "images/ac-milan-white-long-sleeve.jpeg",
    description:
      "White long-sleeve football jersey with red-and-black trim, an AC Milan crest and a 2007 Champions League final detail.",
    label: "THE CLASSIC",
  },
  {
    id: "manchester-united-blue-short",
    name: "Manchester United Blue Short-Sleeve Jersey",
    category: "Shirts",
    price: 488,
    image: "images/manchester-united-black-short-sleeve.jpeg",
    description:
      "Blue short-sleeve jersey with red piping, a Manchester United crest and an AIG chest graphic.",
    label: "FAN FAVOURITE",
  },
  {
    id: "manchester-united-black-long",
    name: "Manchester United Black Long-Sleeve Jersey",
    category: "Shirts",
    price: 499,
    image: "images/manchester-united-black-long-sleeve.jpeg",
    description:
      "Black long-sleeve jersey with red piping, a Manchester United crest and an AIG chest graphic.",
    label: "THE STATEMENT",
  },
];

const money = (amount) => "₹" + amount.toLocaleString("en-IN");
const SHIPPING_CHARGE = 99;
const cart = new Map();
const elements = {
  bagCount: document.querySelector("#bag-count"),
  bagDialog: document.querySelector("#bag-dialog"),
  bagHeadingCount: document.querySelector("#bag-heading-count"),
  bagItems: document.querySelector("#bag-items"),
  bagTotal: document.querySelector("#bag-total"),
  categoryTabs: document.querySelectorAll(".category-tab"),
  orderForm: document.querySelector("#order-form"),
  products: document.querySelector("#products"),
  quickContent: document.querySelector("#quick-content"),
  quickView: document.querySelector("#quick-view"),
  search: document.querySelector("#product-search"),
  sendNote: document.querySelector("#send-note"),
  shippingProgress: document.querySelector("#shipping-progress"),
  sort: document.querySelector("#sort-products"),
  toast: document.querySelector("#toast"),
};

let activeCategory = "all";
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function getCartCount() {
  return [...cart.values()].reduce((total, quantity) => total + quantity, 0);
}

function getCartTotal() {
  return [...cart.entries()].reduce((total, [productId, quantity]) => {
    return total + getProduct(productId).price * quantity;
  }, 0);
}

function renderProducts() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const sortOrder = elements.sort.value;
  let visibleProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.description}`
      .toLowerCase()
      .includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  if (sortOrder === "price-low") {
    visibleProducts = visibleProducts.sort((a, b) => a.price - b.price);
  } else if (sortOrder === "price-high") {
    visibleProducts = visibleProducts.sort((a, b) => b.price - a.price);
  }

  document.querySelector("#result-count").textContent =
    visibleProducts.length === 1
      ? "1 PIECE TO MAKE YOURS"
      : `${String(visibleProducts.length).padStart(2, "0")} PIECES TO MAKE YOURS`;

  elements.products.innerHTML = visibleProducts.length
    ? visibleProducts
        .map(
          (product, index) => `
            <article class="product-card reveal" style="--card-index:${index}">
              <div class="product-image-wrap">
                <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
                <span class="product-label">${escapeHtml(product.label)}</span>
                <button class="quick-view-trigger" type="button" data-quick-view="${escapeHtml(product.id)}">QUICK VIEW <span aria-hidden="true">↗</span></button>
              </div>
              <div class="product-info">
                <div class="product-title-row">
                  <h3>${escapeHtml(product.name)}</h3>
                  <span class="product-price">${money(product.price)}</span>
                </div>
                <p>${escapeHtml(product.description)}</p>
                <button class="add-button" type="button" data-add="${escapeHtml(product.id)}">ADD TO BAG <span aria-hidden="true">＋</span></button>
              </div>
            </article>
          `,
        )
        .join("")
    : '<div class="empty-search"><span>✳</span><p>No pieces found. Try another search.</p></div>';

  observeReveals();
}

function renderBag() {
  const count = getCartCount();
  const subtotal = getCartTotal();
  const shipping = cart.size ? SHIPPING_CHARGE : 0;
  const total = subtotal + shipping;
  elements.bagCount.textContent = count;
  elements.bagHeadingCount.textContent = `(${count})`;
  document.querySelector("#bag-trigger").setAttribute(
    "aria-label",
    `Open shopping bag, ${count} ${count === 1 ? "item" : "items"}`,
  );
  elements.bagItems.innerHTML = cart.size
    ? [...cart.entries()]
        .map(([productId, quantity]) => {
          const product = getProduct(productId);
          return `
            <article class="bag-item">
              <img src="${escapeHtml(product.image)}" alt="">
              <div class="bag-item-details">
                <h3>${escapeHtml(product.name)}</h3>
                <p>${money(product.price)}</p>
                <div class="quantity-control" aria-label="Quantity for ${escapeHtml(product.name)}">
                  <button type="button" data-quantity="-1" data-id="${escapeHtml(productId)}" aria-label="Remove one">−</button>
                  <span>${quantity}</span>
                  <button type="button" data-quantity="1" data-id="${escapeHtml(productId)}" aria-label="Add one">+</button>
                </div>
              </div>
              <button class="remove-item" type="button" data-remove="${escapeHtml(productId)}" aria-label="Remove ${escapeHtml(product.name)}">REMOVE</button>
            </article>
          `;
        })
        .join("")
    : '<div class="empty-bag"><span>✳</span><p>Your bag is waiting for its first favourite.</p><button class="text-link" type="button" data-close="bag-dialog">DISCOVER THE EDIT <span aria-hidden="true">↗</span></button></div>';

  elements.bagTotal.innerHTML = `
    <div class="bag-total-row"><span>SUBTOTAL</span><strong>${money(subtotal)}</strong></div>
    <div class="bag-total-row"><span>SHIPPING</span><strong>${money(shipping)}</strong></div>
    <div class="bag-total-row bag-grand-total"><span>TOTAL</span><strong>${money(total)}</strong></div>
  `;
  elements.shippingProgress.textContent = "A flat ₹99 shipping charge applies to every order.";

  elements.orderForm.hidden = !cart.size;
}

function addToBag(productId) {
  if (!getProduct(productId)) return;
  cart.set(productId, (cart.get(productId) || 0) + 1);
  renderBag();
  showToast(`${getProduct(productId).name} added to your bag.`);
}

function updateQuantity(productId, change) {
  const quantity = (cart.get(productId) || 0) + change;
  if (quantity <= 0) cart.delete(productId);
  else cart.set(productId, quantity);
  renderBag();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => elements.toast.classList.remove("is-visible"),
    2600,
  );
}

function openQuickView(productId) {
  const product = getProduct(productId);
  if (!product) return;
  elements.quickContent.innerHTML = `
    <div class="quick-image"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}"></div>
    <div class="quick-details">
      <p class="eyebrow eyebrow-dark"><span class="eyebrow-line"></span>${escapeHtml(product.label)}</p>
      <h2 id="quick-title">${escapeHtml(product.name)}</h2>
      <p class="quick-price">${money(product.price)}</p>
      <p class="quick-description">${escapeHtml(product.description)}</p>
      <p class="quick-note">A considered piece for game days, slow days, and all the moments in between.</p>
      <button class="button button-dark" type="button" data-add="${escapeHtml(product.id)}">ADD TO BAG <span aria-hidden="true">＋</span></button>
    </div>
  `;
  elements.quickView.showModal();
}

function observeReveals() {
  const pending = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    pending.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  pending.forEach((element) => observer.observe(element));
}

function getStoreNumber() {
  return (config.storeNumber || config.whatsappNumber || "").replace(/\D/g, "");
}

function updateSendNote() {
  const channel = document.querySelector('input[name="channel"]:checked').value;
  elements.sendNote.textContent =
    channel === "sms"
      ? "SMS opens a message to ACCARDI at +91 81716 87709. Your mobile number is included in the order details."
      : "WhatsApp sends your order directly to ACCARDI.";
}

document.querySelector("#year").textContent = new Date().getFullYear();
document.querySelector("#all-count").textContent = String(products.length).padStart(2, "0");

document.querySelector("#bag-trigger").addEventListener("click", () => {
  elements.bagDialog.showModal();
});
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(`#${button.dataset.close}`).close();
  });
});

document.querySelector("#menu-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const isExpanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!isExpanded));
  button.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  document.querySelector("#main-nav").classList.toggle("is-open", !isExpanded);
});
document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector("#main-nav").classList.remove("is-open");
    document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
    document.querySelector("#menu-toggle").setAttribute("aria-label", "Open menu");
  });
});

elements.categoryTabs.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    elements.categoryTabs.forEach((tab) => {
      const isActive = tab === button;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  });
});
elements.search.addEventListener("input", renderProducts);
elements.sort.addEventListener("change", renderProducts);

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const quickButton = event.target.closest("[data-quick-view]");
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");

  if (addButton) {
    addToBag(addButton.dataset.add);
    if (elements.quickView.open) elements.quickView.close();
  } else if (quickButton) {
    openQuickView(quickButton.dataset.quickView);
  } else if (quantityButton) {
    updateQuantity(quantityButton.dataset.id, Number(quantityButton.dataset.quantity));
  } else if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    renderBag();
  }
});

document.querySelectorAll('input[name="channel"]').forEach((input) => {
  input.addEventListener("change", updateSendNote);
});

elements.orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!cart.size) {
    showToast("Add a piece to your bag before placing an order.");
    return;
  }

  const details = Object.fromEntries(new FormData(elements.orderForm));
  const isSms = details.channel === "sms";
  const number = getStoreNumber();

  if (isSms && !/^\+?\d[\d\s()-]{8,18}\d$/.test(details.phone.trim())) {
    showToast("Enter a valid contact number for your order.");
    document.querySelector('#order-form input[name="phone"]').focus();
    return;
  }
  if (number.length < 10) {
    showToast("The store contact number is not configured. Please contact ACCARDI.");
    return;
  }

  const orderLines = [...cart.entries()]
    .map(([productId, quantity]) => {
      const product = getProduct(productId);
      return `${quantity} × ${product.name} — ${money(product.price * quantity)}`;
    })
    .join("\n");
  const message = encodeURIComponent(
    `ACCARDI ORDER\n${orderLines}\nSubtotal: ${money(getCartTotal())}\nShipping: ${money(SHIPPING_CHARGE)}\nTotal: ${money(getCartTotal() + SHIPPING_CHARGE)}\nName: ${details.name}\nPhone: ${details.phone}\nAddress: ${details.address}\nPayment: ${details.payment}`,
  );

  if (isSms) {
    window.location.href = `sms:${number}?body=${message}`;
  } else {
    window.open(`https://wa.me/${number}?text=${message}`, "_blank", "noopener");
  }
});

renderProducts();
renderBag();
