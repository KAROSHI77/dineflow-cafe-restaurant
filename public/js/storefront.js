import { $, $$, apiFetch, connectRealtime, formatRupees, safeText, showToast } from "./common.js";

const state = {
  menu: [],
  category: "all",
  dietary: "all",
  search: "",
  tableNumber: "",
  cart: loadCart(),
  promo: null,
  activeOrderNumber: loadActiveOrderNumber(),
  trackedOrder: null,
  customizingItem: null,
  customizingQty: 1
};

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem("dineflow-v3-cart") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("dineflow-v3-cart", JSON.stringify(state.cart));
  } catch {
    // Ignore storage errors
  }
}

function loadActiveOrderNumber() {
  try {
    return localStorage.getItem("dineflow-active-order") || "";
  } catch {
    return "";
  }
}

function saveActiveOrderNumber(orderNumber) {
  state.activeOrderNumber = orderNumber || "";
  try {
    if (orderNumber) localStorage.setItem("dineflow-active-order", orderNumber);
    else localStorage.removeItem("dineflow-active-order");
  } catch {
    // Ignore storage errors
  }
}

function populateTableSelects() {
  const options = Array.from({ length: 12 }, (_, idx) => {
    const num = String(idx + 1);
    return `<option value="${num}">Table ${num}</option>`;
  }).join("");

  $("#inlineTableSelect").innerHTML = options;
  $("#checkoutTable").innerHTML = `<option value="">Choose a table…</option>${options}`;
}

function applyTableFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const tbl = params.get("table");
  if (tbl && /^[1-9]\d?$/.test(tbl)) {
    setTableMode(tbl);
  }
}

function setTableMode(tableNum) {
  state.tableNumber = tableNum ? String(tableNum) : "";
  const banner = $("#tableBanner");
  if (state.tableNumber) {
    banner.hidden = false;
    $("#tableBannerText").textContent = `Dine-in Mode Active • Table ${state.tableNumber} (Free packaging)`;
    $("#inlineTableSelect").value = state.tableNumber;
    const dineRadio = $(`input[name="orderType"][value="Dine-in"]`);
    if (dineRadio) dineRadio.checked = true;
    $("#checkoutTable").value = state.tableNumber;
    syncOrderTypeFields();
  } else {
    banner.hidden = true;
    const pickupRadio = $(`input[name="orderType"][value="Pickup"]`);
    if (pickupRadio) pickupRadio.checked = true;
    syncOrderTypeFields();
  }
  renderCart();
}

function updateServicePulse(service) {
  if (!service) return;
  const mins = service.estimatedWaitMinutes || 12;
  $("#serviceStatusText").textContent = `Open Now • Freshly prepared in ~${mins} min`;
}

async function fetchMenu() {
  try {
    const data = await apiFetch("/api/menu");
    state.menu = data.items || [];
    updateServicePulse(data.service);
    renderMenu();
    renderCart();
  } catch (err) {
    showToast(err.message || "Could not load menu.");
  }
}

function renderMenu() {
  const query = state.search.trim().toLowerCase();
  const filtered = state.menu.filter((item) => {
    const matchesCategory = state.category === "all" || item.category === state.category;
    const matchesDiet = state.dietary === "all" || (item.dietary || []).includes(state.dietary);
    const matchesSearch =
      !query ||
      `${item.name} ${item.description} ${item.category} ${item.label}`.toLowerCase().includes(query);
    return matchesCategory && matchesDiet && matchesSearch;
  });

  $("#menuResultCount").textContent = `${filtered.length} ${filtered.length === 1 ? "delicious thing" : "delicious things"}`;

  if (!filtered.length) {
    $("#menuGrid").innerHTML = `<div class="no-results"><strong>No dishes matched.</strong>Try clearing a filter or searching another flavour.</div>`;
    return;
  }

  $("#menuGrid").innerHTML = filtered
    .map((item) => {
      const hasOptions = Array.isArray(item.options) && item.options.length > 0;
      const dietaryBadges = (item.dietary || [])
        .map((tag) => `<span class="dietary-pill">${safeText(tag)}</span>`)
        .join("");

      return `
      <article class="menu-card">
        <div class="menu-card-image-wrap">
          <img class="menu-card-image" src="${safeText(item.image)}" alt="${safeText(item.name)}" loading="lazy">
          <span class="menu-tag">${safeText(item.label)}</span>
          <span class="prep-badge">~${item.prepMinutes} min</span>
        </div>
        <div class="menu-card-body">
          <div class="menu-card-top">
            <h3>${safeText(item.name)}</h3>
            <span class="menu-price">${formatRupees(item.price)}</span>
          </div>
          <p>${safeText(item.description)}</p>
          <div class="dietary-row">${dietaryBadges}</div>
          <div class="menu-card-footer">
            <span class="veg-label"><span class="veg-dot" aria-hidden="true"></span> Fresh made</span>
            <div class="card-btn-group">
              ${hasOptions ? `<button class="add-button" data-customize="${item.id}">Customize</button>` : ""}
              <button class="add-button" data-add="${item.id}" aria-label="Add ${safeText(item.name)}">
                Add <span aria-hidden="true">+</span>
              </button>
            </div>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function buildCartKey(menuItemId, selectedOptions = [], notes = "") {
  const optSig = selectedOptions.map((o) => `${o.group}:${o.choice}`).sort().join("|");
  return `${menuItemId}__${optSig}__${notes.trim().toLowerCase()}`;
}

function resolveCartEntries() {
  return state.cart
    .map((entry) => {
      const menuItem = state.menu.find((m) => m.id === entry.menuItemId);
      if (!menuItem) return null;

      let optionDelta = 0;
      const optionLabels = [];
      for (const sel of entry.selectedOptions || []) {
        const grp = (menuItem.options || []).find((g) => g.name === sel.group);
        const ch = grp?.choices?.find((c) => c.label === sel.choice);
        if (ch) {
          optionDelta += Number(ch.delta || 0);
          optionLabels.push(ch.delta > 0 ? `${ch.label} (+₹${ch.delta})` : ch.label);
        }
      }

      const unitPrice = menuItem.price + optionDelta;
      return {
        ...entry,
        menuItem,
        unitPrice,
        optionLabels,
        lineTotal: unitPrice * entry.quantity
      };
    })
    .filter((e) => e && e.quantity > 0);
}

function getSelectedOrderType() {
  const checked = $(`input[name="orderType"]:checked`);
  return checked ? checked.value : state.tableNumber ? "Dine-in" : "Pickup";
}

function calculateTotals(entries) {
  const subtotal = entries.reduce((sum, e) => sum + e.lineTotal, 0);
  let discount = 0;
  if (state.promo && state.promo.valid) {
    discount = Math.min(state.promo.discount, subtotal);
  }
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const gst = Math.round(discountedSubtotal * 0.05);
  const orderType = getSelectedOrderType();
  const packaging = entries.length === 0 || orderType === "Dine-in" ? 0 : 10;
  const total = discountedSubtotal + gst + packaging;
  return { subtotal, discount, gst, packaging, total, orderType };
}

function renderCart() {
  const entries = resolveCartEntries();
  const count = entries.reduce((sum, e) => sum + e.quantity, 0);
  const totals = calculateTotals(entries);

  $("#cartCount").textContent = count;
  $("#drawerCount").textContent = count ? `(${count})` : "";

  $("#cartItems").innerHTML = entries
    .map(
      (entry) => `
      <div class="cart-row">
        <img src="${safeText(entry.menuItem.image)}" alt="" loading="lazy">
        <div>
          <h3>${safeText(entry.menuItem.name)}</h3>
          ${
            entry.optionLabels.length || entry.notes
              ? `<div class="cart-row-meta">${safeText(entry.optionLabels.join(" • "))}${
                  entry.notes ? ` — "${safeText(entry.notes)}"` : ""
                }</div>`
              : ""
          }
          <span class="cart-row-price">${formatRupees(entry.lineTotal)}</span>
          <div class="quantity-control">
            <button type="button" data-qty-key="${safeText(entry.key)}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${entry.quantity}</span>
            <button type="button" data-qty-key="${safeText(entry.key)}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button type="button" class="remove-item" data-remove-key="${safeText(entry.key)}" aria-label="Remove item">×</button>
      </div>`
    )
    .join("");

  $("#cartEmpty").hidden = count > 0;
  $("#cartSummary").hidden = count === 0;
  $("#cartSubtotal").textContent = formatRupees(totals.subtotal);
  $("#discountRow").hidden = totals.discount <= 0;
  $("#cartDiscount").textContent = `-${formatRupees(totals.discount)}`;
  $("#cartGst").textContent = formatRupees(totals.gst);
  $("#packagingCost").textContent = formatRupees(totals.packaging);
  $("#packagingHint").textContent = totals.orderType === "Dine-in" ? "(Dine-in free)" : "";
  $("#cartTotal").textContent = formatRupees(totals.total);
  $("#checkoutTotal").textContent = formatRupees(totals.total);

  saveCart();
}

function addToCart(menuItemId, selectedOptions = [], notes = "", quantity = 1) {
  const item = state.menu.find((m) => m.id === menuItemId);
  if (!item) {
    showToast("This item is currently unavailable.");
    return;
  }

  const key = buildCartKey(menuItemId, selectedOptions, notes);
  const existing = state.cart.find((c) => c.key === key);
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({ key, menuItemId, selectedOptions, notes: notes.trim(), quantity });
  }
  renderCart();
  showToast(`${item.name} added to your order`);
}

function openCustomizeModal(menuItemId) {
  const item = state.menu.find((m) => m.id === menuItemId);
  if (!item) return;

  state.customizingItem = item;
  state.customizingQty = 1;
  $("#custTitle").textContent = item.name;
  $("#custImage").src = item.image;
  $("#custImage").alt = item.name;
  $("#custPrice").textContent = formatRupees(item.price);
  $("#custDesc").textContent = item.description;
  $("#custNotes").value = "";
  $("#custQtyValue").textContent = "1";

  $("#custOptionsContainer").innerHTML = (item.options || [])
    .map(
      (group, gIdx) => `
      <div class="option-group">
        <span class="form-label">${safeText(group.name)}</span>
        <div class="pill-group">
          ${group.choices
            .map(
              (choice, cIdx) => `
              <label class="pill-radio">
                <input type="radio" name="opt_${gIdx}" value="${safeText(choice.label)}" data-delta="${choice.delta}" ${
                cIdx === 0 ? "checked" : ""
              }>
                <span>${safeText(choice.label)}${choice.delta > 0 ? ` (+₹${choice.delta})` : ""}</span>
              </label>`
            )
            .join("")}
        </div>
      </div>`
    )
    .join("");

  updateCustomizeLiveTotal();
  $("#customizeDialog").showModal();
}

function updateCustomizeLiveTotal() {
  if (!state.customizingItem) return;
  let unit = state.customizingItem.price;
  $$("#custOptionsContainer input:checked").forEach((inp) => {
    unit += Number(inp.dataset.delta || 0);
  });
  $("#custQtyValue").textContent = String(state.customizingQty);
  $("#custLiveTotal").textContent = formatRupees(unit * state.customizingQty);
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#overlay").hidden = false;
  document.body.classList.add("no-scroll");
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#overlay").hidden = true;
  document.body.classList.remove("no-scroll");
}

function syncOrderTypeFields() {
  const type = getSelectedOrderType();
  $("#tableFieldWrap").hidden = type !== "Dine-in";
  $("#addressFieldWrap").hidden = type !== "Delivery";
  $("#checkoutTable").required = type === "Dine-in";
  $("#deliveryAddress").required = type === "Delivery";
  renderCart();
}

async function applyPromoCode() {
  const code = $("#promoInput").value.trim();
  const entries = resolveCartEntries();
  const subtotal = entries.reduce((sum, e) => sum + e.lineTotal, 0);
  const feedback = $("#promoFeedback");

  if (!code) {
    state.promo = null;
    feedback.textContent = "";
    renderCart();
    return;
  }

  try {
    const result = await apiFetch("/api/promo/validate", {
      method: "POST",
      body: JSON.stringify({ code, subtotal })
    });
    feedback.textContent = result.message;
    feedback.classList.toggle("error", !result.valid);
    state.promo = result.valid ? result : null;
    renderCart();
  } catch (err) {
    feedback.textContent = err.message;
    feedback.classList.add("error");
  }
}

function renderActiveOrderBar(order) {
  const bar = $("#activeOrderBar");
  if (!order) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  const chip = $("#barOrderStatus");
  chip.className = `status-chip status-${order.status}`;
  chip.textContent = order.status;
  $("#barOrderNumber").textContent = order.orderNumber;
  $("#barOrderEta").textContent =
    order.status === "Ready"
      ? "Ready for pickup / serving!"
      : order.status === "Completed"
      ? "Order completed"
      : `Est. ${order.estimatedMinutes} min`;
}

function renderTrackerModal(order) {
  if (!order) {
    $("#trackerBody").innerHTML = `<p style="font-size:12px;color:var(--danger);">Order not found. Check the order number (e.g. DF-1001).</p>`;
    return;
  }

  const steps = ["Pending", "Confirmed", "Preparing", "Ready"];
  const stepLabels = {
    Pending: "Order Placed",
    Confirmed: "Confirmed",
    Preparing: "Preparing",
    Ready: "Ready"
  };
  const currentIdx = order.status === "Completed" ? 4 : steps.indexOf(order.status);

  const stepsHtml =
    order.status === "Cancelled"
      ? `<div style="padding:12px;background:#fbe4e2;color:#9a2f25;border-radius:6px;font-size:12px;font-weight:700;">This order was cancelled.</div>`
      : `<div class="tracker-steps">
          ${steps
            .map((key, idx) => {
              const cls = idx < currentIdx ? "done" : idx === currentIdx ? "current" : "";
              return `<div class="tracker-step ${cls}">${stepLabels[key]}</div>`;
            })
            .join("")}
        </div>`;

  const statusMessage =
    order.status === "Pending"
      ? "Received! Confirming your order shortly…"
      : order.status === "Confirmed"
      ? "Confirmed — our team is getting your ingredients ready."
      : order.status === "Preparing"
      ? `Freshly preparing your dishes now (~${order.estimatedMinutes} min est.).`
      : order.status === "Ready"
      ? order.orderType === "Dine-in"
        ? `🎉 Ready! Bringing your order to Table ${order.tableNumber || ""} shortly.`
        : "🎉 Your order is freshly packed and ready!"
      : "✓ Thank you for ordering with DineFlow.";

  const itemsHtml = (order.items || [])
    .map(
      (item) => `
      <div class="tracker-item-row">
        <div>
          <strong>${item.quantity} × ${safeText(item.name)}</strong>
          ${item.customization ? `<div style="font-size:10px;color:var(--muted);">${safeText(item.customization)}</div>` : ""}
          ${item.notes ? `<div style="font-size:10px;color:var(--orange);">Note: ${safeText(item.notes)}</div>` : ""}
        </div>
        <strong>${formatRupees(item.lineTotal)}</strong>
      </div>`
    )
    .join("");

  $("#trackerBody").innerHTML = `
    <div class="tracker-card">
      <div class="tracker-head">
        <div>
          <strong style="font-family:var(--serif);font-size:22px;color:var(--forest);">${safeText(order.orderNumber)}</strong>
          <div style="font-size:11px;color:var(--muted);">
            ${safeText(order.customerName)} • ${safeText(order.orderType)}${
    order.tableNumber ? ` (Table ${safeText(order.tableNumber)})` : ""
  } • ${safeText(order.paymentMethod)}
          </div>
        </div>
        <span class="status-chip status-${safeText(order.status)}">${safeText(order.status)}</span>
      </div>

      ${stepsHtml}

      <div style="font-size:12px;color:var(--forest);font-weight:600;">${statusMessage}</div>

      <div class="tracker-items">
        ${itemsHtml}
        <div class="tracker-item-row" style="border-top:1px dashed var(--line);padding-top:8px;color:var(--muted);">
          <span>Subtotal</span><span>${formatRupees(order.subtotal)}</span>
        </div>
        ${
          order.discountAmount > 0
            ? `<div class="tracker-item-row" style="color:var(--success);"><span>Promo (${safeText(order.promoCode)})</span><span>-${formatRupees(order.discountAmount)}</span></div>`
            : ""
        }
        <div class="tracker-item-row" style="color:var(--muted);"><span>GST (5%)</span><span>${formatRupees(order.gstAmount)}</span></div>
        <div class="tracker-item-row" style="color:var(--muted);"><span>Packaging</span><span>${formatRupees(order.packagingFee)}</span></div>
        <div class="tracker-item-row" style="font-size:15px;color:var(--forest);"><strong>Total Paid</strong><strong>${formatRupees(order.totalAmount)}</strong></div>
      </div>

      <div class="tracker-actions no-print">
        <button type="button" class="button button-outline" id="printReceiptBtn" style="min-height:38px;">🖨️ Print / Save Receipt</button>
        <button type="button" class="button button-dark" id="reorderBtn" style="min-height:38px;">↻ Order Again</button>
      </div>
    </div>`;

  $("#printReceiptBtn")?.addEventListener("click", () => window.print());
  $("#reorderBtn")?.addEventListener("click", () => {
    for (const item of order.items || []) {
      if (item.menuItemId) addToCart(item.menuItemId, [], item.notes || "", item.quantity);
    }
    $("#trackerDialog").close();
    openCart();
  });
}

async function loadTrackedOrder(orderNumber, openModal = false) {
  if (!orderNumber) return;
  try {
    const data = await apiFetch(`/api/orders/${encodeURIComponent(orderNumber)}`);
    state.trackedOrder = data.order;
    saveActiveOrderNumber(data.order.orderNumber);
    renderActiveOrderBar(data.order);
    renderTrackerModal(data.order);
    $("#trackerSearchInput").value = data.order.orderNumber;
    if (openModal && !$("#trackerDialog").open) {
      $("#trackerDialog").showModal();
    }
  } catch {
    if (openModal) {
      renderTrackerModal(null);
      if (!$("#trackerDialog").open) $("#trackerDialog").showModal();
    }
  }
}

function bindEvents() {
  // Mobile nav toggle
  $("#menuToggle").addEventListener("click", () => {
    const isOpen = $("#mainNav").classList.toggle("open");
    $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
    $("#menuToggle").textContent = isOpen ? "×" : "☰";
  });
  $("#mainNav").addEventListener("click", (e) => {
    if (e.target.closest("a, button")) {
      $("#mainNav").classList.remove("open");
      $("#menuToggle").setAttribute("aria-expanded", "false");
      $("#menuToggle").textContent = "☰";
    }
  });

  // Hero dine-in quick selector
  $("#heroDineInBtn").addEventListener("click", () => {
    setTableMode(state.tableNumber || "4");
    $("#menu").scrollIntoView({ behavior: "smooth" });
    showToast("Dine-in table mode enabled (free packaging)");
  });

  // Table switcher
  $("#inlineTableSelect").addEventListener("change", (e) => setTableMode(e.target.value));
  $("#clearTableMode").addEventListener("click", () => setTableMode(""));

  // Menu filters
  $("#categoryTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    $$("#categoryTabs .category-tab").forEach((t) => t.classList.toggle("active", t === btn));
    renderMenu();
  });
  $("#dietaryFilter").addEventListener("change", (e) => {
    state.dietary = e.target.value;
    renderMenu();
  });
  $("#menuSearch").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderMenu();
  });

  // Menu grid clicks
  $("#menuGrid").addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    const custBtn = e.target.closest("[data-customize]");
    if (addBtn) addToCart(Number(addBtn.dataset.add));
    if (custBtn) openCustomizeModal(Number(custBtn.dataset.customize));
  });

  // Customize dialog
  $("#custOptionsContainer").addEventListener("change", updateCustomizeLiveTotal);
  $("#custQtyMinus").addEventListener("click", () => {
    state.customizingQty = Math.max(1, state.customizingQty - 1);
    updateCustomizeLiveTotal();
  });
  $("#custQtyPlus").addEventListener("click", () => {
    state.customizingQty = Math.min(20, state.customizingQty + 1);
    updateCustomizeLiveTotal();
  });
  $("#closeCustomize").addEventListener("click", () => $("#customizeDialog").close());
  $("#customizeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const item = state.customizingItem;
    if (!item) return;

    const selectedOptions = (item.options || []).map((grp, gIdx) => {
      const checked = $(`input[name="opt_${gIdx}"]:checked`, $("#custOptionsContainer"));
      return { group: grp.name, choice: checked ? checked.value : grp.choices[0]?.label };
    });

    addToCart(item.id, selectedOptions, $("#custNotes").value, state.customizingQty);
    $("#customizeDialog").close();
  });

  // Cart drawer & controls
  $("#openCart").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  $("#browseMenu").addEventListener("click", () => {
    closeCart();
    $("#menu").scrollIntoView({ behavior: "smooth" });
  });

  $("#cartItems").addEventListener("click", (e) => {
    const qtyBtn = e.target.closest("[data-qty-key]");
    const rmBtn = e.target.closest("[data-remove-key]");
    if (qtyBtn) {
      const entry = state.cart.find((c) => c.key === qtyBtn.dataset.qtyKey);
      if (entry) {
        entry.quantity += Number(qtyBtn.dataset.delta);
        if (entry.quantity <= 0) state.cart = state.cart.filter((c) => c.key !== entry.key);
        renderCart();
      }
    }
    if (rmBtn) {
      state.cart = state.cart.filter((c) => c.key !== rmBtn.dataset.removeKey);
      renderCart();
      showToast("Item removed from your order");
    }
  });

  $("#applyPromoBtn").addEventListener("click", applyPromoCode);

  // Checkout dialog
  $("#checkoutButton").addEventListener("click", () => {
    closeCart();
    syncOrderTypeFields();
    $("#checkoutDialog").showModal();
  });
  $("#closeCheckout").addEventListener("click", () => $("#checkoutDialog").close());
  $("#orderTypeGroup").addEventListener("change", syncOrderTypeFields);

  $("#checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;

    const entries = resolveCartEntries();
    if (!entries.length) {
      $("#checkoutDialog").close();
      showToast("Your basket is empty.");
      return;
    }

    const submitBtn = $("#placeOrderSubmit");
    const errEl = $("#formError");
    errEl.textContent = "";
    submitBtn.disabled = true;
    submitBtn.textContent = "Placing order…";

    try {
      const formData = new FormData(form);
      const payload = {
        customerName: $("#customerName").value.trim(),
        customerPhone: $("#customerPhone").value.trim(),
        orderType: formData.get("orderType"),
        tableNumber: $("#checkoutTable").value,
        deliveryAddress: $("#deliveryAddress").value.trim(),
        paymentMethod: formData.get("paymentMethod"),
        promoCode: state.promo?.code || "",
        notes: $("#orderNotes").value.trim(),
        items: entries.map((entry) => ({
          menuItemId: entry.menuItemId,
          quantity: entry.quantity,
          selectedOptions: entry.selectedOptions || [],
          notes: entry.notes || ""
        }))
      };

      const data = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      state.cart = [];
      state.promo = null;
      $("#promoInput").value = "";
      $("#promoFeedback").textContent = "";
      renderCart();
      form.reset();
      if (state.tableNumber) {
        $(`input[name="orderType"][value="Dine-in"]`).checked = true;
        $("#checkoutTable").value = state.tableNumber;
      }

      $("#checkoutDialog").close();
      updateServicePulse(data.service);
      state.trackedOrder = data.order;
      saveActiveOrderNumber(data.order.orderNumber);
      renderActiveOrderBar(data.order);
      renderTrackerModal(data.order);
      $("#trackerSearchInput").value = data.order.orderNumber;
      $("#trackerDialog").showModal();
      showToast(`Order ${data.order.orderNumber} placed!`);
    } catch (err) {
      errEl.textContent = err.message || "Could not place order.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = "Place order now <span>→</span>";
    }
  });

  // Tracker dialog
  $("#openTrackerNav").addEventListener("click", () => {
    if (state.trackedOrder) renderTrackerModal(state.trackedOrder);
    $("#trackerDialog").showModal();
  });
  $("#barViewTracker").addEventListener("click", () => {
    if (state.trackedOrder) renderTrackerModal(state.trackedOrder);
    $("#trackerDialog").showModal();
  });
  $("#closeTracker").addEventListener("click", () => $("#trackerDialog").close());
  $("#trackerLookupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const num = $("#trackerSearchInput").value.trim().toUpperCase();
    if (num) loadTrackedOrder(num, true);
  });

  // Table reservation form
  const today = new Date().toISOString().slice(0, 10);
  $("#resDate").value = today;
  $("#resDate").min = today;

  $("#reserveForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;

    try {
      const data = await apiFetch("/api/reservations", {
        method: "POST",
        body: JSON.stringify({
          customerName: $("#resName").value.trim(),
          customerPhone: $("#resPhone").value.trim(),
          date: $("#resDate").value,
          timeSlot: $("#resTime").value,
          partySize: Number($("#resGuests").value),
          seatingArea: $("#resArea").value,
          specialRequests: $("#resNotes").value.trim()
        })
      });

      const r = data.reservation;
      const box = $("#reserveConfirmation");
      box.hidden = false;
      box.innerHTML = `<strong>✓ Table Confirmed (${safeText(r.reservationCode)})</strong><br>
        ${safeText(r.customerName)} — ${r.partySize} guests on ${safeText(r.date)} at ${safeText(r.timeSlot)} (${safeText(r.seatingArea)}).`;
      form.reset();
      $("#resDate").value = today;
      showToast(`Reservation ${r.reservationCode} confirmed!`);
    } catch (err) {
      showToast(err.message || "Could not create reservation.");
    }
  });
}

function initRealtime() {
  connectRealtime({
    role: "customer",
    onStatusChange: (connected) => {
      $("#liveDot").classList.toggle("offline", !connected);
      if (!connected) $("#serviceStatusText").textContent = "Reconnecting…";
    },
    handlers: {
      "order:updated": (payload) => {
        updateServicePulse(payload.service);
        const order = payload.order;
        if (order && state.activeOrderNumber === order.orderNumber) {
          state.trackedOrder = order;
          renderActiveOrderBar(order);
          renderTrackerModal(order);
          showToast(`Order ${order.orderNumber} is now ${order.status}!`);
        }
      }
    }
  });
}

$("#year").textContent = new Date().getFullYear();
populateTableSelects();
applyTableFromUrl();
bindEvents();
fetchMenu();
initRealtime();
if (state.activeOrderNumber) {
  loadTrackedOrder(state.activeOrderNumber, false);
}
