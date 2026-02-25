import { Hono } from "hono";
import { Env, Product } from "../types";
import { authMiddleware, requireRole } from "../middleware/auth";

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
products.post("/", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const body = await c.req.json();
    const { name, description, price, image_url, category, product_type } = body;

    if (!name || price === undefined || price === null) {
      return c.json({ error: "Name and price are required" }, 400);
    }

    // Input-Validierung
    if (typeof price !== "number" || price < 0) {
      return c.json({ error: "Price must be a positive number" }, 400);
    }
    if (price > 99999) {
      return c.json({ error: "Price exceeds maximum" }, 400);
    }
    if (name.length > 200) {
      return c.json({ error: "Name too long" }, 400);
    }
    if (description && description.length > 2000) {
      return c.json({ error: "Description too long" }, 400);
    }

    const result = await c.env.DB.prepare(
      "INSERT INTO products (name, description, price, image_url, category, product_type) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(
        name,
        description || null,
        price,
        image_url || null,
        category || null,
        product_type || "backwerk"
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
products.put("/:id", authMiddleware, requireRole("admin"), async (c) => {
  const id = c.req.param("id");

  try {
    const existing = await c.env.DB.prepare("SELECT * FROM products WHERE id = ?")
      .bind(id)
      .first<Product>();

    if (!existing) {
      return c.json({ error: "Product not found" }, 404);
    }

    const body = await c.req.json();
    const name = body.name ?? existing.name;
    const description = body.description ?? existing.description;
    const price = body.price ?? existing.price;
    const image_url = body.image_url ?? existing.image_url;
    const category = body.category ?? existing.category;
    const available = body.available ?? existing.available;
    const product_type = body.product_type ?? existing.product_type;

    // Input-Validierung: Preis muss positiv sein
    if (typeof price !== "number" || price < 0) {
      return c.json({ error: "Price must be a positive number" }, 400);
    }

    await c.env.DB.prepare(
      `UPDATE products
       SET name = ?, description = ?, price = ?, image_url = ?, category = ?, available = ?, product_type = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
      .bind(name, description, price, image_url, category, available, product_type, id)
      .run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update product" }, 500);
  }
});

// DELETE Torte loeschen (nur Admin)
products.delete("/:id", authMiddleware, requireRole("admin"), async (c) => {
  const id = c.req.param("id");

  try {
    await c.env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to delete product" }, 500);
  }
});

export default products;
