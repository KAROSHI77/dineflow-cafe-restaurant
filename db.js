import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "dineflow.db");

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

const COFFEE_OPTIONS = [
  {
    name: "Milk Choice",
    choices: [
      { label: "Oat Milk", delta: 0 },
      { label: "Regular Dairy", delta: 0 },
      { label: "Almond Milk", delta: 30 }
    ]
  },
  {
    name: "Preparation",
    choices: [
      { label: "Standard", delta: 0 },
      { label: "Less Sweet", delta: 0 },
      { label: "Extra Espresso Shot", delta: 50 }
    ]
  }
];

const SAVORY_OPTIONS = [
  {
    name: "Spice Level",
    choices: [
      { label: "Balanced", delta: 0 },
      { label: "Mild", delta: 0 },
      { label: "Extra Chilli", delta: 0 }
    ]
  },
  {
    name: "Add-ons",
    choices: [
      { label: "None", delta: 0 },
      { label: "Extra Herb Dip", delta: 35 },
      { label: "Artisan Cheese", delta: 45 }
    ]
  }
];

const BAKE_OPTIONS = [
  {
    name: "Serving Style",
    choices: [
      { label: "Warmed", delta: 0 },
      { label: "Room Temp", delta: 0 },
      { label: "With Whipped Cream", delta: 40 }
    ]
  }
];

const SEED_MENU_ITEMS = [
  {
    name: "Honey Oat Latte",
    category: "coffee",
    label: "Bestseller",
    price: 190,
    description: "Espresso, silky oat milk and a touch of wild honey.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 6,
    dietary: ["Veg", "Dairy-Free"],
    options: COFFEE_OPTIONS
  },
  {
    name: "Iced Vanilla Cloud",
    category: "coffee",
    label: "Customer favourite",
    price: 210,
    description: "Chilled espresso with a soft, vanilla-kissed cream top.",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 5,
    dietary: ["Veg"],
    options: COFFEE_OPTIONS
  },
  {
    name: "Matcha Oat Latte",
    category: "coffee",
    label: "Feel-good sip",
    price: 220,
    description: "Earthy ceremonial-style matcha whisked until smooth.",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 6,
    dietary: ["Vegan", "Dairy-Free"],
    options: [COFFEE_OPTIONS[0]]
  },
  {
    name: "Classic Cappuccino",
    category: "coffee",
    label: "The classic",
    price: 160,
    description: "A double espresso with velvety milk and cocoa dust.",
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 5,
    dietary: ["Veg"],
    options: COFFEE_OPTIONS
  },
  {
    name: "Avocado Toast",
    category: "brunch",
    label: "Fresh pick",
    price: 280,
    description: "Sourdough, smashed avocado, chilli flakes and lemon.",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 10,
    dietary: ["Vegan"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Garden Breakfast Bowl",
    category: "brunch",
    label: "Nourishing",
    price: 320,
    description: "Seasonal greens, roasted veggies, grains and herby dressing.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 12,
    dietary: ["Vegan", "Gluten-Free"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Fluffy Pancake Stack",
    category: "brunch",
    label: "Weekend mood",
    price: 290,
    description: "Golden pancakes with berries and maple-style syrup.",
    image: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 14,
    dietary: ["Veg"],
    options: BAKE_OPTIONS
  },
  {
    name: "Pesto Grilled Sandwich",
    category: "brunch",
    label: "Comfort food",
    price: 250,
    description: "Toasted sourdough, basil pesto, tomato and melted cheese.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 11,
    dietary: ["Veg"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Pistachio Croissant",
    category: "bakes",
    label: "Baked today",
    price: 180,
    description: "Buttery, flaky layers filled with a nutty pistachio cream.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 4,
    dietary: ["Veg"],
    options: BAKE_OPTIONS
  },
  {
    name: "Chocolate Brownie",
    category: "bakes",
    label: "Little treat",
    price: 150,
    description: "Rich chocolate, a soft centre and a delicate crisp top.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 4,
    dietary: ["Veg"],
    options: BAKE_OPTIONS
  },
  {
    name: "Lemon Loaf Cake",
    category: "bakes",
    label: "Bright & lovely",
    price: 140,
    description: "A tender citrus loaf finished with a light lemon glaze.",
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 4,
    dietary: ["Veg"],
    options: BAKE_OPTIONS
  },
  {
    name: "Berry Cheesecake",
    category: "bakes",
    label: "Sweet favourite",
    price: 230,
    description: "Creamy cheesecake with a bright mixed-berry topping.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 5,
    dietary: ["Veg"],
    options: []
  },
  {
    name: "Crispy Garden Bites",
    category: "starters",
    label: "Shareable starter",
    price: 240,
    description: "Golden vegetable bites with a cooling herb dip.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 12,
    dietary: ["Vegan"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Creamy Tomato Pasta",
    category: "mains",
    label: "Comfort favourite",
    price: 360,
    description: "Pasta tossed in a slow-cooked tomato and basil sauce.",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 16,
    dietary: ["Veg"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Grilled Paneer Plate",
    category: "mains",
    label: "Kitchen special",
    price: 390,
    description: "Spiced grilled paneer served with seasonal vegetables.",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 18,
    dietary: ["Veg", "Gluten-Free"],
    options: SAVORY_OPTIONS
  },
  {
    name: "Rosemary Potato Wedges",
    category: "sides",
    label: "Perfect side",
    price: 170,
    description: "Oven-roasted potato wedges with rosemary and sea salt.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80",
    prep_minutes: 10,
    dietary: ["Vegan", "Gluten-Free"],
    options: SAVORY_OPTIONS
  }
];

const SEED_PROMOS = [
  { code: "WELCOME10", type: "percent", value: 10, min_subtotal: 200, max_discount: 150, description: "10% off orders ₹200+" },
  { code: "DINE50", type: "flat", value: 50, min_subtotal: 300, max_discount: 50, description: "Flat ₹50 off orders ₹300+" },
  { code: "CAFE20", type: "percent", value: 20, min_subtotal: 450, max_discount: 200, description: "20% off orders ₹450+" }
];

export const ORDER_STATUSES = ["Pending", "Confirmed", "Preparing", "Ready", "Completed", "Cancelled"];
export const RESERVATION_STATUSES = ["Confirmed", "Seated", "Completed", "Cancelled"];

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'House pick',
      price INTEGER NOT NULL,
      description TEXT NOT NULL,
      image TEXT NOT NULL,
      prep_minutes INTEGER NOT NULL DEFAULT 10,
      dietary TEXT NOT NULL DEFAULT '["Veg"]',
      options TEXT NOT NULL DEFAULT '[]',
      available INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      value INTEGER NOT NULL,
      min_subtotal INTEGER NOT NULL DEFAULT 0,
      max_discount INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      order_type TEXT NOT NULL,
      table_number TEXT DEFAULT '',
      delivery_address TEXT DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'UPI',
      promo_code TEXT DEFAULT '',
      discount_amount INTEGER NOT NULL DEFAULT 0,
      subtotal INTEGER NOT NULL,
      gst_amount INTEGER NOT NULL DEFAULT 0,
      packaging_fee INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      estimated_minutes INTEGER NOT NULL DEFAULT 15,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER,
      item_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      customization TEXT DEFAULT '',
      item_notes TEXT DEFAULT '',
      line_total INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      party_size INTEGER NOT NULL,
      res_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      seating_area TEXT NOT NULL DEFAULT 'Indoor',
      special_requests TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function parseJsonField(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapMenuRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    label: row.label,
    price: row.price,
    description: row.description,
    image: row.image,
    prepMinutes: row.prep_minutes,
    dietary: parseJsonField(row.dietary, ["Veg"]),
    options: parseJsonField(row.options, []),
    available: Boolean(row.available),
    sortOrder: row.sort_order
  };
}

function mapOrderRow(row, items = []) {
  if (!row) return null;
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    orderType: row.order_type,
    tableNumber: row.table_number || "",
    deliveryAddress: row.delivery_address || "",
    paymentMethod: row.payment_method,
    promoCode: row.promo_code || "",
    discountAmount: row.discount_amount,
    subtotal: row.subtotal,
    gstAmount: row.gst_amount,
    packagingFee: row.packaging_fee,
    totalAmount: row.total_amount,
    notes: row.notes || "",
    status: row.status,
    estimatedMinutes: row.estimated_minutes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: items.map((item) => ({
      id: item.id,
      menuItemId: item.menu_item_id,
      name: item.item_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      customization: item.customization || "",
      notes: item.item_notes || "",
      lineTotal: item.line_total
    }))
  };
}

function mapReservationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    reservationCode: row.reservation_code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    partySize: row.party_size,
    date: row.res_date,
    timeSlot: row.time_slot,
    seatingArea: row.seating_area,
    specialRequests: row.special_requests || "",
    status: row.status,
    createdAt: row.created_at
  };
}

function seedMenuAndPromos() {
  const countRow = db.prepare("SELECT COUNT(*) AS cnt FROM menu_items").get();
  if (countRow.cnt === 0) {
    const insertMenu = db.prepare(`
      INSERT INTO menu_items (name, category, label, price, description, image, prep_minutes, dietary, options, available, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    SEED_MENU_ITEMS.forEach((item, index) => {
      insertMenu.run(
        item.name,
        item.category,
        item.label,
        item.price,
        item.description,
        item.image,
        item.prep_minutes,
        JSON.stringify(item.dietary),
        JSON.stringify(item.options),
        index + 1
      );
    });
  }

  const promoCount = db.prepare("SELECT COUNT(*) AS cnt FROM promo_codes").get();
  if (promoCount.cnt === 0) {
    const insertPromo = db.prepare(`
      INSERT INTO promo_codes (code, type, value, min_subtotal, max_discount, description, active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    for (const promo of SEED_PROMOS) {
      insertPromo.run(
        promo.code,
        promo.type,
        promo.value,
        promo.min_subtotal,
        promo.max_discount,
        promo.description
      );
    }
  }
}

function seedDemoActivityIfEmpty() {
  const orderCount = db.prepare("SELECT COUNT(*) AS cnt FROM orders").get();
  if (orderCount.cnt === 0) {
    const nowMinus6 = new Date(Date.now() - 6 * 60 * 1000).toISOString();
    const nowMinus2 = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const nowMinus35 = new Date(Date.now() - 35 * 60 * 1000).toISOString();

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, order_type, table_number,
        delivery_address, payment_method, promo_code, discount_amount,
        subtotal, gst_amount, packaging_fee, total_amount, notes, status,
        estimated_minutes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity, customization, item_notes, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const r1 = insertOrder.run(
      "DF-1001", "Aanya Sharma", "98765 43210", "Dine-in", "4", "", "UPI", "", 0,
      470, 24, 0, 494, "Window seat near plants", "Preparing", 12, nowMinus6, nowMinus6
    );
    insertItem.run(r1.lastInsertRowid, 1, "Honey Oat Latte", 190, 1, "Oat Milk, Less Sweet", "Extra foam", 190);
    insertItem.run(r1.lastInsertRowid, 5, "Avocado Toast", 280, 1, "Balanced", "", 280);

    const r2 = insertOrder.run(
      "DF-1002", "Rohan Mehta", "99001 22334", "Pickup", "", "", "Card", "WELCOME10", 54,
      540, 24, 10, 520, "Ring at pickup counter", "Pending", 15, nowMinus2, nowMinus2
    );
    insertItem.run(r2.lastInsertRowid, 14, "Creamy Tomato Pasta", 360, 1, "Balanced, Extra Herb Dip", "", 395);
    insertItem.run(r2.lastInsertRowid, 10, "Chocolate Brownie", 150, 1, "Warmed", "", 150);

    const r3 = insertOrder.run(
      "DF-1000", "Meera Nair", "98450 11223", "Dine-in", "2", "", "Pay at Counter", "", 0,
      380, 19, 0, 399, "", "Completed", 10, nowMinus35, nowMinus6
    );
    insertItem.run(r3.lastInsertRowid, 3, "Matcha Oat Latte", 220, 1, "Oat Milk", "", 220);
    insertItem.run(r3.lastInsertRowid, 4, "Classic Cappuccino", 160, 1, "Regular Dairy", "", 160);
  }

  const resCount = db.prepare("SELECT COUNT(*) AS cnt FROM reservations").get();
  if (resCount.cnt === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const insertRes = db.prepare(`
      INSERT INTO reservations (reservation_code, customer_name, customer_phone, party_size, res_date, time_slot, seating_area, special_requests, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertRes.run("RES-201", "Kabir & Priya", "98111 44556", 2, today, "19:30", "Garden Patio", "Anniversary dessert candle", "Confirmed", new Date().toISOString());
    insertRes.run("RES-202", "Devika Rao", "97400 88990", 4, today, "20:00", "Indoor", "Quiet corner table", "Confirmed", new Date().toISOString());
  }
}

initSchema();
seedMenuAndPromos();
seedDemoActivityIfEmpty();

export function resetDemoData() {
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM order_items");
    db.exec("DELETE FROM orders");
    db.exec("DELETE FROM reservations");
    db.exec("DELETE FROM menu_items");
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('menu_items','orders','order_items','reservations')");
    seedMenuAndPromos();
    seedDemoActivityIfEmpty();
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getMenuItems({ category = "all", search = "", includeUnavailable = false } = {}) {
  let sql = "SELECT * FROM menu_items WHERE 1=1";
  const params = [];

  if (!includeUnavailable) {
    sql += " AND available = 1";
  }
  if (category && category !== "all") {
    sql += " AND category = ?";
    params.push(category);
  }
  if (search && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    sql += " AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(label) LIKE ?)";
    params.push(term, term, term, term);
  }

  sql += " ORDER BY sort_order ASC, id ASC";
  return db.prepare(sql).all(...params).map(mapMenuRow);
}

export function getMenuItemById(id) {
  const row = db.prepare("SELECT * FROM menu_items WHERE id = ?").get(Number(id));
  return mapMenuRow(row);
}

export function createMenuItem(data) {
  const maxOrder = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_items").get().m;
  const stmt = db.prepare(`
    INSERT INTO menu_items (name, category, label, price, description, image, prep_minutes, dietary, options, available, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    String(data.name).trim(),
    String(data.category || "mains").trim(),
    String(data.label || "House special").trim(),
    Math.max(10, Math.round(Number(data.price))),
    String(data.description).trim(),
    String(data.image || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80").trim(),
    Math.max(1, Math.round(Number(data.prepMinutes || 10))),
    JSON.stringify(Array.isArray(data.dietary) ? data.dietary : ["Veg"]),
    JSON.stringify(Array.isArray(data.options) ? data.options : []),
    data.available === false ? 0 : 1,
    maxOrder + 1
  );
  return getMenuItemById(result.lastInsertRowid);
}

export function updateMenuItem(id, patch) {
  const existing = getMenuItemById(id);
  if (!existing) return null;

  const next = {
    name: patch.name !== undefined ? String(patch.name).trim() : existing.name,
    category: patch.category !== undefined ? String(patch.category).trim() : existing.category,
    label: patch.label !== undefined ? String(patch.label).trim() : existing.label,
    price: patch.price !== undefined ? Math.max(10, Math.round(Number(patch.price))) : existing.price,
    description: patch.description !== undefined ? String(patch.description).trim() : existing.description,
    image: patch.image !== undefined ? String(patch.image).trim() : existing.image,
    prepMinutes: patch.prepMinutes !== undefined ? Math.max(1, Math.round(Number(patch.prepMinutes))) : existing.prepMinutes,
    dietary: patch.dietary !== undefined ? patch.dietary : existing.dietary,
    options: patch.options !== undefined ? patch.options : existing.options,
    available: patch.available !== undefined ? Boolean(patch.available) : existing.available
  };

  db.prepare(`
    UPDATE menu_items
    SET name = ?, category = ?, label = ?, price = ?, description = ?, image = ?, prep_minutes = ?, dietary = ?, options = ?, available = ?
    WHERE id = ?
  `).run(
    next.name,
    next.category,
    next.label,
    next.price,
    next.description,
    next.image,
    next.prepMinutes,
    JSON.stringify(next.dietary),
    JSON.stringify(next.options),
    next.available ? 1 : 0,
    Number(id)
  );

  return getMenuItemById(id);
}

export function deleteMenuItem(id) {
  const existing = getMenuItemById(id);
  if (!existing) return false;
  db.prepare("DELETE FROM menu_items WHERE id = ?").run(Number(id));
  return true;
}

export function validatePromo(code, subtotalAmount) {
  const cleanCode = String(code || "").trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, discount: 0, message: "Enter a promo code." };
  }
  const promo = db.prepare("SELECT * FROM promo_codes WHERE code = ? AND active = 1").get(cleanCode);
  if (!promo) {
    return { valid: false, discount: 0, message: "Invalid promo code. Try WELCOME10 or DINE50." };
  }
  if (subtotalAmount < promo.min_subtotal) {
    return {
      valid: false,
      discount: 0,
      message: `${promo.code} requires a minimum subtotal of ₹${promo.min_subtotal}.`
    };
  }
  let discount = promo.type === "percent"
    ? Math.round((subtotalAmount * promo.value) / 100)
    : promo.value;
  if (promo.max_discount > 0) {
    discount = Math.min(discount, promo.max_discount);
  }
  discount = Math.min(discount, subtotalAmount);

  return {
    valid: true,
    code: promo.code,
    discount,
    description: promo.description,
    message: `${promo.code} applied (-₹${discount})`
  };
}

function generateNextOrderNumber() {
  const row = db.prepare("SELECT MAX(id) AS maxId FROM orders").get();
  const nextSeq = 1001 + (row?.maxId || 0);
  return `DF-${nextSeq}`;
}

export function createOrder(payload) {
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) {
    throw new Error("Order must include at least one menu item.");
  }

  const orderType = ["Dine-in", "Pickup", "Delivery"].includes(payload.orderType)
    ? payload.orderType
    : "Pickup";
  const tableNumber = orderType === "Dine-in" ? String(payload.tableNumber || "").trim() : "";
  const deliveryAddress = orderType === "Delivery" ? String(payload.deliveryAddress || "").trim() : "";
  const paymentMethod = ["UPI", "Card", "Pay at Counter"].includes(payload.paymentMethod)
    ? payload.paymentMethod
    : "UPI";

  if (orderType === "Dine-in" && !tableNumber) {
    throw new Error("Please select a table number for Dine-in orders.");
  }
  if (orderType === "Delivery" && deliveryAddress.length < 6) {
    throw new Error("Please enter a complete delivery address.");
  }

  const resolvedItems = [];
  let subtotal = 0;
  let maxPrep = 8;

  for (const entry of rawItems) {
    const qty = Math.max(1, Math.min(25, Math.round(Number(entry.quantity || 1))));
    const menuItem = getMenuItemById(entry.menuItemId);
    if (!menuItem) {
      throw new Error(`Menu item #${entry.menuItemId} was not found.`);
    }
    if (!menuItem.available) {
      throw new Error(`${menuItem.name} is currently sold out.`);
    }

    // Validate option price deltas server-side against menuItem.options
    let optionDelta = 0;
    const selectedLabels = [];
    const selectedChoices = Array.isArray(entry.selectedOptions) ? entry.selectedOptions : [];

    for (const sel of selectedChoices) {
      const group = menuItem.options.find((g) => g.name === sel.group);
      if (group) {
        const choice = group.choices.find((c) => c.label === sel.choice);
        if (choice) {
          optionDelta += Number(choice.delta || 0);
          selectedLabels.push(choice.delta > 0 ? `${choice.label} (+₹${choice.delta})` : choice.label);
        }
      }
    }

    const unitPrice = menuItem.price + optionDelta;
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;
    maxPrep = Math.max(maxPrep, menuItem.prepMinutes);

    resolvedItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      unitPrice,
      quantity: qty,
      customization: selectedLabels.join(", "),
      notes: String(entry.notes || "").trim().slice(0, 140),
      lineTotal
    });
  }

  let discountAmount = 0;
  let appliedPromo = "";
  if (payload.promoCode && String(payload.promoCode).trim()) {
    const promoCheck = validatePromo(payload.promoCode, subtotal);
    if (promoCheck.valid) {
      discountAmount = promoCheck.discount;
      appliedPromo = promoCheck.code;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round(discountedSubtotal * 0.05);
  const packagingFee = orderType === "Dine-in" ? 0 : 10;
  const totalAmount = discountedSubtotal + gstAmount + packagingFee;

  const activeQueue = db.prepare("SELECT COUNT(*) AS cnt FROM orders WHERE status IN ('Pending','Confirmed','Preparing')").get().cnt;
  const estimatedMinutes = Math.min(45, maxPrep + Math.min(12, activeQueue * 2));
  const nowIso = new Date().toISOString();

  db.exec("BEGIN");
  try {
    const orderNumber = generateNextOrderNumber();
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, order_type, table_number,
        delivery_address, payment_method, promo_code, discount_amount,
        subtotal, gst_amount, packaging_fee, total_amount, notes, status,
        estimated_minutes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)
    `);

    const res = insertOrder.run(
      orderNumber,
      String(payload.customerName).trim(),
      String(payload.customerPhone).trim(),
      orderType,
      tableNumber,
      deliveryAddress,
      paymentMethod,
      appliedPromo,
      discountAmount,
      subtotal,
      gstAmount,
      packagingFee,
      totalAmount,
      String(payload.notes || "").trim().slice(0, 240),
      estimatedMinutes,
      nowIso,
      nowIso
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity, customization, item_notes, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of resolvedItems) {
      insertItem.run(
        res.lastInsertRowid,
        item.menuItemId,
        item.name,
        item.unitPrice,
        item.quantity,
        item.customization,
        item.notes,
        item.lineTotal
      );
    }

    db.exec("COMMIT");
    return getOrderById(res.lastInsertRowid);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function hydrateOrders(orderRows) {
  if (!orderRows.length) return [];
  const ids = orderRows.map((o) => o.id);
  const placeholders = ids.map(() => "?").join(",");
  const itemRows = db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...ids);

  const itemsByOrder = new Map();
  for (const row of itemRows) {
    if (!itemsByOrder.has(row.order_id)) itemsByOrder.set(row.order_id, []);
    itemsByOrder.get(row.order_id).push(row);
  }

  return orderRows.map((row) => mapOrderRow(row, itemsByOrder.get(row.id) || []));
}

export function getOrders({ status = "all", limit = 60 } = {}) {
  let sql = "SELECT * FROM orders";
  const params = [];
  if (status && status !== "all") {
    sql += " WHERE status = ?";
    params.push(status);
  }
  sql += " ORDER BY id DESC LIMIT ?";
  params.push(Math.max(1, Math.min(200, Number(limit))));
  const rows = db.prepare(sql).all(...params);
  return hydrateOrders(rows);
}

export function getOrderById(id) {
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id));
  if (!row) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC").all(row.id);
  return mapOrderRow(row, items);
}

export function getOrderByNumber(orderNumber) {
  const clean = String(orderNumber || "").trim().toUpperCase();
  const row = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(clean);
  if (!row) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC").all(row.id);
  return mapOrderRow(row, items);
}

export function updateOrderStatus(id, { status, estimatedMinutes } = {}) {
  const existing = getOrderById(id);
  if (!existing) return null;

  const nextStatus = ORDER_STATUSES.includes(status) ? status : existing.status;
  const nextMinutes = estimatedMinutes !== undefined
    ? Math.max(1, Math.min(90, Math.round(Number(estimatedMinutes))))
    : existing.estimatedMinutes;
  const nowIso = new Date().toISOString();

  db.prepare(`
    UPDATE orders
    SET status = ?, estimated_minutes = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextMinutes, nowIso, Number(id));

  return getOrderById(id);
}

export function getReservations({ status = "all" } = {}) {
  let sql = "SELECT * FROM reservations";
  const params = [];
  if (status && status !== "all") {
    sql += " WHERE status = ?";
    params.push(status);
  }
  sql += " ORDER BY res_date ASC, time_slot ASC, id DESC LIMIT 100";
  return db.prepare(sql).all(...params).map(mapReservationRow);
}

export function createReservation(payload) {
  const row = db.prepare("SELECT COALESCE(MAX(id), 0) AS maxId FROM reservations").get();
  const code = `RES-${201 + row.maxId}`;
  const nowIso = new Date().toISOString();

  const res = db.prepare(`
    INSERT INTO reservations (
      reservation_code, customer_name, customer_phone, party_size,
      res_date, time_slot, seating_area, special_requests, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)
  `).run(
    code,
    String(payload.customerName).trim(),
    String(payload.customerPhone).trim(),
    Math.max(1, Math.min(16, Math.round(Number(payload.partySize || 2)))),
    String(payload.date).trim(),
    String(payload.timeSlot).trim(),
    String(payload.seatingArea || "Indoor").trim(),
    String(payload.specialRequests || "").trim().slice(0, 200),
    nowIso
  );

  const inserted = db.prepare("SELECT * FROM reservations WHERE id = ?").get(res.lastInsertRowid);
  return mapReservationRow(inserted);
}

export function updateReservationStatus(id, status) {
  const existing = db.prepare("SELECT * FROM reservations WHERE id = ?").get(Number(id));
  if (!existing) return null;
  const nextStatus = RESERVATION_STATUSES.includes(status) ? status : existing.status;
  db.prepare("UPDATE reservations SET status = ? WHERE id = ?").run(nextStatus, Number(id));
  const updated = db.prepare("SELECT * FROM reservations WHERE id = ?").get(Number(id));
  return mapReservationRow(updated);
}

export function getKitchenSummary() {
  const active = db.prepare(
    "SELECT COUNT(*) AS cnt, COALESCE(AVG(estimated_minutes), 12) AS avgPrep FROM orders WHERE status IN ('Pending','Confirmed','Preparing')"
  ).get();
  const ready = db.prepare("SELECT COUNT(*) AS cnt FROM orders WHERE status = 'Ready'").get().cnt;
  return {
    activeQueue: active.cnt,
    readyCount: ready,
    estimatedWaitMinutes: Math.round(active.avgPrep || 12)
  };
}

export function getAnalytics() {
  const totals = db.prepare(`
    SELECT
      COUNT(*) AS totalOrders,
      COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS totalRevenue,
      COALESCE(AVG(CASE WHEN status != 'Cancelled' THEN total_amount END), 0) AS avgOrderValue,
      SUM(CASE WHEN status IN ('Pending','Confirmed','Preparing','Ready') THEN 1 ELSE 0 END) AS activeOrders
    FROM orders
  `).get();

  const statusRows = db.prepare("SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status").all();
  const statusCounts = {};
  for (const s of ORDER_STATUSES) statusCounts[s] = 0;
  for (const r of statusRows) statusCounts[r.status] = r.cnt;

  const typeRows = db.prepare(
    "SELECT order_type AS type, COUNT(*) AS cnt, COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE status != 'Cancelled' GROUP BY order_type"
  ).all();

  const topItems = db.prepare(`
    SELECT oi.item_name AS name, SUM(oi.quantity) AS qty, SUM(oi.line_total) AS revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status != 'Cancelled'
    GROUP BY oi.item_name
    ORDER BY qty DESC, revenue DESC
    LIMIT 6
  `).all();

  const menuStats = db.prepare(
    "SELECT COUNT(*) AS total, SUM(CASE WHEN available = 1 THEN 1 ELSE 0 END) AS inStock FROM menu_items"
  ).get();

  const resStats = db.prepare(
    "SELECT COUNT(*) AS total, SUM(CASE WHEN status IN ('Confirmed','Seated') THEN 1 ELSE 0 END) AS active FROM reservations"
  ).get();

  return {
    totalOrders: totals.totalOrders || 0,
    totalRevenue: Math.round(totals.totalRevenue || 0),
    avgOrderValue: Math.round(totals.avgOrderValue || 0),
    activeOrders: totals.activeOrders || 0,
    statusCounts,
    orderTypes: typeRows,
    topItems,
    menuTotal: menuStats.total || 0,
    menuInStock: menuStats.inStock || 0,
    reservationsTotal: resStats.total || 0,
    reservationsActive: resStats.active || 0
  };
}
