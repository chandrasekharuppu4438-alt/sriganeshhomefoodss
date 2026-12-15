(() => {
  const WHATSAPP = "919948724440";
  const CATS = window.SGHF_CATEGORIES;
  const PRODUCTS = window.SGHF_PRODUCTS;
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Rendering ----------
  const card = (p) => `
    <article class="card" data-product="${p.id}" data-size="0">
      <div class="card__img">
        <img src="/${p.image}" alt="${esc(p.name)}" loading="lazy" width="640" height="640" />
        <span class="tag ${p.nonveg ? "tag--nonveg" : "tag--veg"}">${p.nonveg ? "Non-veg" : "Veg"}</span>
        ${p.best ? '<span class="tag tag--best">★ Bestseller</span>' : ""}
      </div>
      <div class="card__body">
        <h3>${esc(p.name)}</h3>
        <span class="te">${p.te}</span>
        <p>${esc(p.desc)}</p>
        <div class="sizes" role="group" aria-label="Choose size">
          ${p.sizes.map((s, i) => `<button type="button" data-size-idx="${i}" aria-pressed="${i === 0}"><b>${s}</b>${rupee(p.prices[i])}</button>`).join("")}
        </div>
        <div class="card__foot">
          <span class="price" data-price>${rupee(p.prices[0])}</span>
          <button type="button" class="add-btn" data-add>Add to cart</button>
        </div>
      </div>
    </article>`;

  $("[data-categories]").innerHTML = CATS.map((c) => {
    const n = PRODUCTS.filter((p) => p.cat === c.id).length;
    return `<a class="cat" href="#cat-${c.id}">
      <img src="/${c.image}" alt="" loading="lazy" />
      <span class="cat__count">${n} items</span>
      <div class="cat__text"><span class="te">${c.te}</span><h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p></div>
    </a>`;
  }).join("");

  $("[data-bestsellers]").innerHTML = PRODUCTS.filter((p) => p.best).map(card).join("");

  $("[data-category-rows]").innerHTML = CATS.map((c, i) => `
    <section class="section ${i % 2 ? "section--tint" : ""}" id="cat-${c.id}">
      <div class="wrap">
        <div class="section__row">
          <div><p class="eyebrow">${esc(c.blurb)}</p><h2>${esc(c.name)} <span class="te">${c.te}</span></h2></div>
          <div class="row-nav"><button type="button" data-scroll="-1" aria-label="Scroll left">←</button><button type="button" data-scroll="1" aria-label="Scroll right">→</button></div>
        </div>
        <div class="row">${PRODUCTS.filter((p) => p.cat === c.id).map(card).join("")}</div>
      </div>
    </section>`).join("");

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // ---------- Cart state ----------
  const KEY = "sghf-cart-v1";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter((l) => byId[l.id] && byId[l.id].sizes[l.size] && l.qty > 0);
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const linePrice = (l) => byId[l.id].prices[l.size] * l.qty;
  const total = () => cart.reduce((s, l) => s + linePrice(l), 0);

  function addToCart(id, size) {
    const line = cart.find((l) => l.id === id && l.size === size);
    if (line) line.qty++;
    else cart.push({ id, size, qty: 1 });
    save(); renderCart();
    const p = byId[id];
    toast(`Added ${p.name} (${p.sizes[size]})`);
    $$(".cart-btn").forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
  }

  function renderCart() {
    const count = cart.reduce((s, l) => s + l.qty, 0);
    $$("[data-cart-count]").forEach((el) => (el.textContent = count));
    $("[data-cart-total]").textContent = rupee(total());
    $("[data-cart-empty]").hidden = cart.length > 0;
    $("[data-checkout]").hidden = cart.length === 0;
    $("[data-cart-items]").innerHTML = cart.map((l, i) => {
      const p = byId[l.id];
      return `<div class="cart-item">
        <img src="/${p.image}" alt="" />
        <div><h4>${esc(p.name)}</h4><small>${p.sizes[l.size]} · ${rupee(p.prices[l.size])}</small><br/>
          <span class="qty"><button type="button" data-qty="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button type="button" data-qty="${i}" data-d="1" aria-label="Increase">+</button></span>
        </div>
        <div class="cart-item__price">${rupee(linePrice(l))}<button type="button" data-remove="${i}">Remove</button></div>
      </div>`;
    }).join("");
  }

  // ---------- Events ----------
  document.addEventListener("click", (e) => {
    const sizeBtn = e.target.closest("[data-size-idx]");
    if (sizeBtn) {
      const c = sizeBtn.closest("[data-product]");
      const idx = +sizeBtn.dataset.sizeIdx;
      c.dataset.size = idx;
      $$("[data-size-idx]", c).forEach((b) => b.setAttribute("aria-pressed", b === sizeBtn));
      $("[data-price]", c).textContent = rupee(byId[c.dataset.product].prices[idx]);
      return;
    }
    const add = e.target.closest("[data-add]");
    if (add) {
      const c = add.closest("[data-product]");
      addToCart(c.dataset.product, +c.dataset.size);
      add.textContent = "Added ✓"; add.classList.add("added");
      setTimeout(() => { add.textContent = "Add to cart"; add.classList.remove("added"); }, 1400);
      return;
    }
    const q = e.target.closest("[data-qty]");
    if (q) {
      const l = cart[+q.dataset.qty];
      l.qty += +q.dataset.d;
      if (l.qty <= 0) cart.splice(+q.dataset.qty, 1);
      save(); renderCart(); return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) { cart.splice(+rm.dataset.remove, 1); save(); renderCart(); return; }
    const sc = e.target.closest("[data-scroll]");
    if (sc) {
      const row = $(".row", sc.closest("section"));
      row.scrollBy({ left: +sc.dataset.scroll * row.clientWidth * 0.8, behavior: "smooth" });
      return;
    }
    if (e.target.closest("[data-open-cart]")) { openCart(); return; }
    const close = e.target.closest("[data-close-cart], [data-overlay]");
    if (close) {
      closeCart();
      if (close.dataset.goto) location.hash = close.dataset.goto;
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  const drawer = $("[data-drawer]"), overlay = $("[data-overlay]");
  function openCart() { overlay.hidden = false; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function closeCart() { overlay.hidden = true; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }

  let toastTimer;
  function toast(msg) {
    const t = $("[data-toast]");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- Checkout → WhatsApp ----------
  const form = $("[data-checkout]");
  // Remember customer details for next time
  const DKEY = "sghf-details-v1";
  try {
    const saved = JSON.parse(localStorage.getItem(DKEY)) || {};
    ["name", "phone", "address", "city", "pincode"].forEach((k) => { if (saved[k]) form.elements[k].value = saved[k]; });
  } catch {}

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const f = form.elements;
    const phoneDigits = f.phone.value.replace(/\D/g, "");
    if (phoneDigits.length < 10) { f.phone.setCustomValidity("Please enter a valid 10-digit phone number"); f.phone.reportValidity(); f.phone.setCustomValidity(""); return; }

    const lines = cart.map((l, i) => {
      const p = byId[l.id];
      return `${i + 1}. ${p.name} (${p.sizes[l.size]}) × ${l.qty} = ${rupee(linePrice(l))}`;
    });
    const orderText = lines.join("\n");
    f.order.value = orderText;
    f.total.value = rupee(total());

    const msg = [
      "Namaskaram Sri Ganesh Home Foods!",
      "I'd like to place an order:",
      "",
      orderText,
      "",
      `*Items total: ${rupee(total())}*`,
      "",
      `Name: ${f.name.value.trim()}`,
      `Phone: ${f.phone.value.trim()}`,
      `Delivery: ${f.delivery.value}`,
      `Address: ${f.address.value.trim()}, ${f.city.value.trim()} - ${f.pincode.value.trim()}`,
      f.notes.value.trim() ? `Notes: ${f.notes.value.trim()}` : "",
      "",
      "Please confirm the delivery charge and payment details. Thank you!",
    ].filter((x, i, a) => !(x === "" && a[i - 1] === "")).join("\n");

    // Keep a copy of the order in Netlify Forms (best effort; WhatsApp is the main channel)
    try {
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
        keepalive: true,
      }).catch(() => {});
    } catch {}

    try {
      localStorage.setItem(DKEY, JSON.stringify({ name: f.name.value, phone: f.phone.value, address: f.address.value, city: f.city.value, pincode: f.pincode.value }));
    } catch {}

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else location.href = url;

    cart = []; save(); renderCart(); closeCart();
    toast("Order sent to WhatsApp. We'll confirm shortly! 🙏");
  });

  renderCart();
})();
