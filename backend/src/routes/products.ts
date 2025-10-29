import { Hono } from "hono";
import { Env, Product } from "../types";
import { authMiddleware } from "../middleware/auth";

const products = new Hono<{ Bindings: Env }>();

// GET alle verfügbaren Torten (öffentlich)
products.get("/", async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM products WHERE available = 1 ORDER BY category, name"
    ).all<Product>();

    return c.json({ products: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch products" }, 500);
  }
});

// GET einzelne Torte (öffentlich)
products.get("/:id", async (c) => {
  const id = c.req.param("id");

  try {
    const product = await c.env.DB.prepare(
      "SELECT * FROM products WHERE id = ?"
    )
      .bind(id)
      .first<Product>();

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    return c.json({ product });
  } catch (error) {
    return c.json({ error: "Failed to fetch product" }, 500);
  }
});

// POST neue Torte erstellen (nur Admin)
products.post("/", authMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { name, description, price, image_url, category } = body;

    if (!name || !price) {
      return c.json({ error: "Name and price are required" }, 400);
    }

    const result = await c.env.DB.prepare(
      "INSERT INTO products (name, description, price, image_url, category) VALUES (?, ?, ?, ?, ?)"
    )
      .bind(
        name,
        description || null,
        price,
        image_url || null,
        category || null
      )
      .run();

    return c.json(
      {
        success: true,
        id: result.meta.last_row_id,
      },
      201
    );
  } catch (error) {
    return c.json({ error: "Failed to create product" }, 500);
  }
});

// PUT Torte aktualisieren (nur Admin)
products.put("/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");

  try {
    const body = await c.req.json();
    const { name, description, price, image_url, category, available } = body;

    await c.env.DB.prepare(
      `UPDATE products 
       SET name = ?, description = ?, price = ?, image_url = ?, category = ?, available = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
      .bind(
        name,
        description || null,
        price,
        image_url || null,
        category || null,
        available,
        id
      )
      .run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update product" }, 500);
  }
});

// DELETE Torte löschen (nur Admin)
products.delete("/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");

  try {
    await c.env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to delete product" }, 500);
  }
});

export default products;
