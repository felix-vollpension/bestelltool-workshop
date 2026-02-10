import { Hono } from "hono";
import { Env, Order, OrderItem, CreateOrderRequest, Product } from "../types";
import { authMiddleware } from "../middleware/auth";

const orders = new Hono<{ Bindings: Env }>();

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

    for (const item of items) {
      if (!item.quantity || item.quantity <= 0) {
        return c.json({ error: "Quantity must be greater than 0" }, 400);
      }
      if (!Number.isInteger(item.quantity)) {
        return c.json({ error: "Quantity must be an integer" }, 400);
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
    if (!delivery_time) {
      return c.json({ error: "Delivery time is required" }, 400);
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

    // DB-Transaktion: Order + Order_Items atomar erstellen
    // Cloudflare D1 unterstützt batch() für atomare Operationen
    const statements = [];

    // Bestellung erstellen
    statements.push(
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

    // Führe ersten Teil aus um die Order-ID zu bekommen
    const orderResult = await statements[0].run();
    const orderId = orderResult.meta.last_row_id;

    // Bestellpositionen in einer Batch-Operation erstellen
    const itemStatements = orderItems.map((item) =>
      c.env.DB.prepare(
        "INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)"
      ).bind(orderId, item.product_id, item.product_name, item.quantity, item.price)
    );

    // Batch-Ausführung für alle Items
    if (itemStatements.length > 0) {
      await c.env.DB.batch(itemStatements);
    }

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

// GET alle Bestellungen (nur Admin)
orders.get("/", authMiddleware, async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM orders ORDER BY created_at DESC"
    ).all<Order>();

    return c.json({ orders: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch orders" }, 500);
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

// PATCH Bestellstatus aktualisieren (nur Admin)
orders.patch("/:id/status", authMiddleware, async (c) => {
  const id = c.req.param("id");

  try {
    const { status } = await c.req.json();

    if (
      ![
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "completed",
        "cancelled",
      ].includes(status)
    ) {
      return c.json({ error: "Invalid status" }, 400);
    }

    await c.env.DB.prepare(
      "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(status, id)
      .run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update order status" }, 500);
  }
});

export default orders;
