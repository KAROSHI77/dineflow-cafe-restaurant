import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createOrder,
  createReservation,
  getKitchenSummary,
  getMenuItems,
  getOrderById,
  getOrderByNumber,
  updateOrderStatus,
  validatePromo
} from "./db.js";
import { addSseClient, broadcastEvent, getConnectedClientStats } from "./sse.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT || 3000);

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(PUBLIC_DIR));

// Automatic real-time order progress so customers experience live status updates
function scheduleOrderProgression(orderId, orderNumber) {
  const stages = [
    { delayMs: 3500, status: "Confirmed" },
    { delayMs: 9500, status: "Preparing" },
    { delayMs: 20000, status: "Ready" }
  ];

  for (const stage of stages) {
    setTimeout(() => {
      const current = getOrderById(orderId);
      if (!current || current.status === "Cancelled" || current.status === "Completed") return;
      const updated = updateOrderStatus(orderId, { status: stage.status });
      if (updated) {
        broadcastEvent(
          "order:updated",
          { order: updated, service: getKitchenSummary() },
          { targetOrderNumber: orderNumber }
        );
      }
    }, stage.delayMs);
  }
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "DineFlow Customer Ordering API",
    uptimeSeconds: Math.round(process.uptime()),
    serviceInfo: getKitchenSummary(),
    realtime: getConnectedClientStats()
  });
});

// Real-time Server-Sent Events stream for live order status updates
app.get("/api/events", (req, res) => {
  const orderNumber = req.query.orderNumber ? String(req.query.orderNumber) : null;
  addSseClient(req, res, { role: "customer", orderNumber });
});

// Customer Menu API
app.get("/api/menu", (req, res) => {
  const category = req.query.category || "all";
  const search = req.query.search || "";
  const items = getMenuItems({ category, search, includeUnavailable: false });
  res.json({ items, service: getKitchenSummary() });
});

// Promo code validation
app.post("/api/promo/validate", (req, res) => {
  const { code, subtotal } = req.body || {};
  const result = validatePromo(code, Number(subtotal || 0));
  res.json(result);
});

// Lookup a customer order by Order Number (e.g., DF-1001) or ID
app.get("/api/orders/:orderNumber", (req, res) => {
  const param = String(req.params.orderNumber || "").trim();
  const order = /^\d+$/.test(param) ? getOrderById(param) : getOrderByNumber(param);
  if (!order) {
    return res.status(404).json({ error: `Order ${param} was not found.` });
  }
  res.json({ order, service: getKitchenSummary() });
});

// Place a new customer order
app.post("/api/orders", (req, res) => {
  const { customerName, customerPhone } = req.body || {};
  if (!customerName || String(customerName).trim().length < 2) {
    return res.status(400).json({ error: "Please enter your name (at least 2 characters)." });
  }
  if (!customerPhone || !/^[0-9 +()-]{8,16}$/.test(String(customerPhone).trim())) {
    return res.status(400).json({ error: "Please enter a valid 8–16 digit phone number." });
  }

  try {
    const order = createOrder(req.body);
    const service = getKitchenSummary();
    broadcastEvent("order:created", { order, service }, { targetOrderNumber: order.orderNumber });
    scheduleOrderProgression(order.id, order.orderNumber);
    res.status(201).json({ order, service });
  } catch (err) {
    res.status(400).json({ error: err.message || "Could not place order." });
  }
});

// Book a table reservation
app.post("/api/reservations", (req, res) => {
  const { customerName, customerPhone, partySize, date, timeSlot, seatingArea, specialRequests } = req.body || {};
  if (!customerName || String(customerName).trim().length < 2) {
    return res.status(400).json({ error: "Please enter guest name." });
  }
  if (!customerPhone || !/^[0-9 +()-]{8,16}$/.test(String(customerPhone).trim())) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }
  if (!date || !timeSlot) {
    return res.status(400).json({ error: "Please pick a reservation date and time slot." });
  }

  const reservation = createReservation({
    customerName,
    customerPhone,
    partySize,
    date,
    timeSlot,
    seatingArea,
    specialRequests
  });

  res.status(201).json({ reservation });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`DineFlow Customer Website running at http://localhost:${PORT}/`);
});
