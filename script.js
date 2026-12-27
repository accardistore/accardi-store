const config = window.ACCARDI_CONFIG || {};
const products = [
  [
    "AC Milan-Inspired White Long-Sleeve Jersey",
    "Shirts",
    489,
    "images/ac-milan-white-long-sleeve.jpeg",
    "White long-sleeve football jersey with red-and-black trim, an AC Milan crest and a 2007 Champions League final detail.",
  ],
  [
    "Manchester United Black Short-Sleeve Jersey",
    "Shirts",
    488,
    "images/manchester-united-black-short-sleeve.jpeg",
    "Black short-sleeve jersey with red piping, a Manchester United crest and an AIG chest graphic.",
  ],
  [
    "Manchester United Black Long-Sleeve Jersey",
    "Shirts",
    499,
    "images/manchester-united-black-long-sleeve.jpeg",
    "Black long-sleeve jersey with red piping, a Manchester United crest and an AIG chest graphic.",
  ],
];

let cart = [];
const money = (amount) => "₹" + amount.toLocaleString("en-IN");

function render() {
  const filter = document.querySelector("#filter").value;
  document.querySelector("#products").innerHTML = products
    .map((product, index) => ({ product, index }))
    .filter(({ product }) => filter === "all" || product[1] === filter)
    .map(
      ({ product, index }) =>
        '<article class="product"><img src="' +
        product[3] +
        '" alt="' +
        product[0] +
        '"><h3>' +
        product[0] +
        '</h3><p class="description">' +
        product[4] +
        '</p><p>' +
        money(product[2]) +
        '</p><button onclick="add(' +
        index +
        ')">ADD TO BAG +</button></article>',
    )
    .join("");
}

function add(index) {
  cart.push(index);
  document.querySelector("#count").textContent = cart.length;
  renderCart();
}

function renderCart() {
  document.querySelector("#items").innerHTML =
    cart
      .map(
        (index) =>
          "<p>" +
          products[index][0] +
          " — " +
          money(products[index][2]) +
          "</p>",
      )
      .join("") || "<p>Your bag is empty.</p>";
  document.querySelector("#total").textContent =
    "Subtotal: " +
    money(cart.reduce((sum, index) => sum + products[index][2], 0));
}

document.querySelector("#filter").onchange = render;
document.querySelector("#bag").onclick = () =>
  document.querySelector("#cartdlg").showModal();
document.querySelector("#close").onclick = () =>
  document.querySelector("#cartdlg").close();
document.querySelector("#menu").onclick = () =>
  document.querySelector("#nav").classList.toggle("show");
document.querySelector("#year").textContent = new Date().getFullYear();

const channelInputs = document.querySelectorAll('input[name="channel"]');
const sendNote = document.querySelector("#send-note");
const phoneInput = document.querySelector('#order input[name="phone"]');

function getStoreNumber() {
  return (config.storeNumber || config.whatsappNumber || "").replace(/\D/g, "");
}

function updateSendNote() {
  const channel = document.querySelector('input[name="channel"]:checked').value;
  sendNote.textContent =
    channel === "sms"
      ? "SMS opens a message to the phone number you enter above."
      : "WhatsApp sends your order to the store.";
}

channelInputs.forEach((input) => {
  input.onchange = updateSendNote;
});

document.querySelector("#order").onsubmit = (event) => {
  event.preventDefault();
  const details = Object.fromEntries(new FormData(event.target));
  if (cart.length === 0) {
    alert("Your bag is empty. Please add at least one item before sending an order.");
    return;
  }
  if (details.channel === "sms" && !details.phone.trim()) {
    phoneInput.focus();
    phoneInput.reportValidity();
    return;
  }
  const items = cart
    .map((index) => products[index][0] + " " + money(products[index][2]))
    .join("\n");
  const total = cart.reduce((sum, index) => sum + products[index][2], 0);
  const number = details.channel === "sms"
    ? details.phone.trim().replace(/[^\d+]/g, "")
    : getStoreNumber();

  if (details.channel === "sms" && !/^\+?\d{10,15}$/.test(number)) {
    alert("Please enter a valid mobile number for SMS.");
    phoneInput.focus();
    return;
  }
  if (details.channel !== "sms" && number.length < 10) {
    alert(
      "Store mobile number has not been configured yet. Please contact the owners.",
    );
    return;
  }

  const message = encodeURIComponent(
    "ACCARDI ORDER\n" +
      items +
      "\nTotal: " +
      money(total) +
      "\nName: " +
      details.name +
      "\nPhone: " +
      details.phone +
      "\nAddress: " +
      details.address +
      "\nPayment: " +
      details.payment,
  );

  if (details.channel === "sms") {
    window.location.href = "sms:".concat(number, "?body=", message);
  } else {
    window.open("https://wa.me/" + number + "?text=" + message, "_blank");
  }
};

render();
renderCart();
