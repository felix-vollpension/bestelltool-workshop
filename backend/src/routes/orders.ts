import { Hono } from "hono";
import { Env, Order, OrderItem, CreateOrderRequest, Product, Location } from "../types";
import { authMiddleware, requireRole } from "../middleware/auth";

const orders = new Hono<{ Bindings: Env }>();

// Interface fuer Daily Orders Response
interface DailyOrderGroup {
  location_id: number | null;
  location_name: string;
  delivery_time: string;
  order_type: string;
  orders: Array<{
    id: number;
    orderer_name: string | null;
    customer_name: string | null;
    customer_address: string | null;
    notes: string | null;
    status: string;
    items: OrderItem[];
  }>;
}

// POST neue Bestellung erstellen (öffentlich für externe, authentifiziert für interne)
orders.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      customer_address,
      notes,
      items,
      // Neue Felder für interne Bestellungen
      order_type,
      location_id,
      delivery_date,
      delivery_time,
      orderer_name,
    } = body;

    // Input-Validierung: Quantity muss > 0 sein
    if (!items || items.length === 0) {
      return c.json({ error: "At least one item is required" }, 400);
    }

    if (items.length > 50) {
      return c.json({ error: "Maximum 50 items per order" }, 400);
    }

    for (const item of items) {
      if (!item.quantity || item.quantity <= 0) {
        return c.json({ error: "Quantity must be greater than 0" }, 400);
      }
      if (!Number.isInteger(item.quantity)) {
        return c.json({ error: "Quantity must be an integer" }, 400);
      }
      if (item.quantity > 999) {
        return c.json({ error: "Quantity must be at most 999" }, 400);
      }
    }

    // Validierung je nach Bestelltyp
    const isInternal = order_type === "internal";

    if (isInternal) {
      if (!location_id) {
        return c.json({ error: "Location is required for internal orders" }, 400);
      }
      if (!orderer_name) {
        return c.json({ error: "Orderer name is required for internal orders" }, 400);
      }
    } else {
      // Externe Bestellung
      if (!customer_name || !customer_email) {
        return c.json({ error: "Customer name and email are required" }, 400);
      }
    }

    // Lieferdatum und -zeit sind für beide Bestelltypen erforderlich
    if (!delivery_date) {
      return c.json({ error: "Delivery date is required" }, 400);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(delivery_date)) {
      return c.json({ error: "Delivery date must be in YYYY-MM-DD format" }, 400);
    }
    if (!delivery_time) {
      return c.json({ error: "Delivery time is required" }, 400);
    }

    // Email-Format validieren bei externen Bestellungen
    if (!isInternal && customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email)) {
      return c.json({ error: "Invalid email format" }, 400);
    }

    // String-Längen validieren
    if (notes && notes.length > 1000) {
      return c.json({ error: "Notes must be at most 1000 characters" }, 400);
    }
    if (customer_name && customer_name.length > 200) {
      return c.json({ error: "Customer name too long" }, 400);
    }
    if (customer_address && customer_address.length > 500) {
      return c.json({ error: "Customer address too long" }, 400);
    }
    if (orderer_name && orderer_name.length > 200) {
      return c.json({ error: "Orderer name too long" }, 400);
    }

    // Preise aus DB holen und validieren
    let totalPrice = 0;
    const orderItems: Array<{
      product_id: number;
      product_name: string;
      quantity: number;
      price: number;
    }> = [];

    for (const item of items) {
      const product = await c.env.DB.prepare(
        "SELECT id, name, price, available FROM products WHERE id = ?"
      )
        .bind(item.product_id)
        .first<Product>();

      if (!product || !product.available) {
        return c.json(
          { error: `Product ${item.product_id} not available` },
          400
        );
      }

      const itemTotal = product.price * item.quantity;
      totalPrice += itemTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Atomic: Order + Items in single batch() transaction
    // D1 batch() wraps all statements in a transaction — if any fails, all roll back
    const batchStatements = [];

    batchStatements.push(
      c.env.DB.prepare(
        `INSERT INTO orders (customer_name, customer_email, customer_phone, customer_address, total_price, notes, status, order_type, location_id, delivery_date, delivery_time, orderer_name)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`
      ).bind(
        customer_name || null,
        customer_email || null,
        customer_phone || null,
        customer_address || null,
        totalPrice,
        notes || null,
        order_type || "external",
        location_id || null,
        delivery_date,
        delivery_time,
        orderer_name || null
      )
    );

    // Use (SELECT MAX(id) FROM orders) as order_id — safe within the transaction
    for (const item of orderItems) {
      batchStatements.push(
        c.env.DB.prepare(
          "INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES ((SELECT MAX(id) FROM orders), ?, ?, ?, ?)"
        ).bind(item.product_id, item.product_name, item.quantity, item.price)
      );
    }

    const results = await c.env.DB.batch(batchStatements);
    const orderId = results[0].meta.last_row_id;

    return c.json(
      {
        success: true,
        order_id: orderId,
        total_price: totalPrice,
      },
      201
    );
  } catch (error) {
    console.error("Order creation error:", error);
    return c.json({ error: "Failed to create order" }, 500);
  }
});

// GET alle Bestellungen (Admin/Backstube sieht alle, Besteller nur eigene)
orders.get("/", authMiddleware, async (c) => {
  try {
    const user = c.get("user");

    if (user.role === "besteller") {
      const { results } = await c.env.DB.prepare(
        `SELECT o.*, l.name as location_name
         FROM orders o
         LEFT JOIN locations l ON o.location_id = l.id
         WHERE o.orderer_name = ?
         ORDER BY o.created_at DESC`
      )
        .bind(user.name)
        .all<Order & { location_name: string | null }>();
      return c.json({ orders: results });
    }

    const limit = Math.min(parseInt(c.req.query("limit") || "100"), 500);
    const offset = parseInt(c.req.query("offset") || "0");

    const { results } = await c.env.DB.prepare(
      `SELECT o.*, l.name as location_name
       FROM orders o
       LEFT JOIN locations l ON o.location_id = l.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`
    )
      .bind(limit, offset)
      .all<Order & { location_name: string | null }>();

    return c.json({ orders: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch orders" }, 500);
  }
});

// GET Tagesbestellungen (Admin + Backstube)
orders.get("/daily", authMiddleware, requireRole("admin", "backstube"), async (c) => {
  try {
    const date = c.req.query("date");

    if (!date) {
      return c.json({ error: "Date parameter is required (YYYY-MM-DD)" }, 400);
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return c.json({ error: "Date must be in YYYY-MM-DD format" }, 400);
    }

    // Alle Bestellungen fuer das Datum laden
    const { results: ordersData } = await c.env.DB.prepare(
      `SELECT o.*, l.name as location_name
       FROM orders o
       LEFT JOIN locations l ON o.location_id = l.id
       WHERE o.delivery_date = ?
       ORDER BY o.delivery_time, o.location_id`
    )
      .bind(date)
      .all<Order & { location_name: string | null }>();

    // Order Items fuer alle Bestellungen laden
    const orderIds = ordersData.map((o) => o.id);
    let allItems: OrderItem[] = [];

    if (orderIds.length > 0) {
      const placeholders = orderIds.map(() => "?").join(",");
      const { results: items } = await c.env.DB.prepare(
        `SELECT * FROM order_items WHERE order_id IN (${placeholders})`
      )
        .bind(...orderIds)
        .all<OrderItem>();
      allItems = items;
    }

    // Gruppieren nach Zielort und Lieferzeit
    const groupMap = new Map<string, DailyOrderGroup>();

    for (const order of ordersData) {
      const groupKey =
        order.order_type === "internal"
          ? `internal_${order.location_id}_${order.delivery_time}`
          : `external_${order.customer_address || "keine"}_${order.delivery_time}`;

      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          location_id: order.location_id,
          location_name:
            order.order_type === "internal"
              ? order.location_name || "Unbekannt"
              : order.customer_address || "Externe Lieferung",
          delivery_time: order.delivery_time || "",
          order_type: order.order_type,
          orders: [],
        });
      }

      const group = groupMap.get(groupKey)!;
      const orderItems = allItems.filter((item) => item.order_id === order.id);

      group.orders.push({
        id: order.id,
        orderer_name: order.orderer_name,
        customer_name: order.customer_name,
        customer_address: order.customer_address,
        notes: order.notes,
        status: order.status,
        items: orderItems,
      });
    }

    // Als Array zurueckgeben, sortiert nach Lieferzeit
    const groups = Array.from(groupMap.values()).sort((a, b) =>
      a.delivery_time.localeCompare(b.delivery_time)
    );

    return c.json({
      date,
      groups,
      total_orders: ordersData.length,
    });
  } catch (error) {
    console.error("Daily orders error:", error);
    return c.json({ error: "Failed to fetch daily orders" }, 500);
  }
});

// GET einzelne Bestellung mit Items (nur Admin)
orders.get("/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");

  try {
    const order = await c.env.DB.prepare("SELECT * FROM orders WHERE id = ?")
      .bind(id)
      .first<Order>();

    if (!order) {
      return c.json({ error: "Order not found" }, 404);
    }

    const { results: items } = await c.env.DB.prepare(
      "SELECT * FROM order_items WHERE order_id = ?"
    )
      .bind(id)
      .all<OrderItem>();

    return c.json({ order: { ...order, items } });
  } catch (error) {
    return c.json({ error: "Failed to fetch order" }, 500);
  }
});

// PATCH Bestellstatus aktualisieren (Admin + Backstube)
orders.patch("/:id/status", authMiddleware, requireRole("admin", "backstube"), async (c) => {
  const id = c.req.param("id");

  try {
    const { status } = await c.req.json();

    if (
      ![
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "delivered",
        "cancelled",
      ].includes(status)
    ) {
      return c.json({ error: "Invalid status" }, 400);
    }

    const result = await c.env.DB.prepare(
      "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(status, id)
      .run();

    if (result.meta.changes === 0) {
      return c.json({ error: "Order not found" }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update order status" }, 500);
  }
});

// PATCH Bestellung stornieren (eigene, nur wenn noch "pending")
orders.patch("/:id/cancel", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const user = c.get("user") as { id: number; role: string };

  try {
    const order = await c.env.DB.prepare("SELECT * FROM orders WHERE id = ?")
      .bind(id)
      .first<Order>();

    if (!order) {
      return c.json({ error: "Order not found" }, 404);
    }

    // Admin/Backstube can cancel any order
    if (user.role !== "admin" && user.role !== "backstube") {
      // Besteller can only cancel pending orders
      if (order.status !== "pending") {
        return c.json({ error: "Nur ausstehende Bestellungen können storniert werden" }, 400);
      }
    }

    await c.env.DB.prepare(
      "UPDATE orders SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to cancel order" }, 500);
  }
});

export default orders;
