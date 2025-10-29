import { Hono } from "hono";
import { Env, Order, OrderItem, CreateOrderRequest, Product } from "../types";
import { authMiddleware } from "../middleware/auth";

const orders = new Hono<{ Bindings: Env }>();

// POST neue Bestellung erstellen (öffentlich)
orders.post("/", async (c) => {
  try {
    const body: CreateOrderRequest = await c.req.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      customer_address,
      notes,
      items,
    } = body;

    if (!customer_name || !customer_email || !items || items.length === 0) {
      return c.json({ error: "Missing required fields" }, 400);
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

    // Bestellung erstellen
    const orderResult = await c.env.DB.prepare(
      `INSERT INTO orders (customer_name, customer_email, customer_phone, customer_address, total_price, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`
    )
      .bind(
        customer_name,
        customer_email,
        customer_phone || null,
        customer_address || null,
        totalPrice,
        notes || null
      )
      .run();

    const orderId = orderResult.meta.last_row_id;

    // Bestellpositionen erstellen
    for (const item of orderItems) {
      await c.env.DB.prepare(
        "INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)"
      )
        .bind(
          orderId,
          item.product_id,
          item.product_name,
          item.quantity,
          item.price
        )
        .run();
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
