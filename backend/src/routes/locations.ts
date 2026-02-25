import { Hono } from "hono";
import { Env, Location } from "../types";
import { authMiddleware, requireRole } from "../middleware/auth";

const locations = new Hono<{ Bindings: Env }>();

// GET alle aktiven Standorte (oeffentlich - fuer Bestellformular)
locations.get("/", async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM locations WHERE active = 1 ORDER BY name"
    ).all<Location>();

    return c.json({ locations: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch locations" }, 500);
  }
});

// GET alle Standorte inkl. inaktive (nur Admin)
locations.get("/all", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM locations ORDER BY name"
    ).all<Location>();

    return c.json({ locations: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch locations" }, 500);
  }
});

// POST neuen Standort erstellen (nur Admin)
locations.post("/", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const { name, type, address, active } = await c.req.json();

    if (!name || !type) {
      return c.json({ error: "Name and type are required" }, 400);
    }

    const validTypes = ["cafe", "event", "sales", "produktion", "sonstiges", "theke", "standort", "partner"];
    if (!validTypes.includes(type)) {
      return c.json({ error: `Invalid type. Must be one of: ${validTypes.join(", ")}` }, 400);
    }

    const result = await c.env.DB.prepare(
      "INSERT INTO locations (name, type, address, active) VALUES (?, ?, ?, ?)"
    )
      .bind(name, type, address || null, active !== undefined ? active : 1)
      .run();

    return c.json(
      {
        success: true,
        id: result.meta.last_row_id,
      },
      201
    );
  } catch (error) {
    return c.json({ error: "Failed to create location" }, 500);
  }
});

// PUT Standort aktualisieren (nur Admin)
locations.put("/:id", authMiddleware, requireRole("admin"), async (c) => {
  const id = c.req.param("id");

  try {
    const existing = await c.env.DB.prepare("SELECT * FROM locations WHERE id = ?")
      .bind(id)
      .first<Location>();

    if (!existing) {
      return c.json({ error: "Location not found" }, 404);
    }

    const { name, type, address, active } = await c.req.json();

    if (!name || !type) {
      return c.json({ error: "Name and type are required" }, 400);
    }

    const validTypes = ["cafe", "event", "sales", "produktion", "sonstiges", "theke", "standort", "partner"];
    if (!validTypes.includes(type)) {
      return c.json({ error: `Invalid type. Must be one of: ${validTypes.join(", ")}` }, 400);
    }

    await c.env.DB.prepare(
      "UPDATE locations SET name = ?, type = ?, address = ?, active = ? WHERE id = ?"
    )
      .bind(name, type, address || null, active, id)
      .run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update location" }, 500);
  }
});

// DELETE Standort loeschen (nur Admin)
locations.delete("/:id", authMiddleware, requireRole("admin"), async (c) => {
  const id = c.req.param("id");

  try {
    // Pruefen ob Bestellungen mit diesem Standort existieren
    const ordersCount = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM orders WHERE location_id = ?"
    )
      .bind(id)
      .first<{ count: number }>();

    if (ordersCount && ordersCount.count > 0) {
      return c.json(
        { error: "Cannot delete location with existing orders. Deactivate instead." },
        400
      );
    }

    await c.env.DB.prepare("DELETE FROM locations WHERE id = ?").bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to delete location" }, 500);
  }
});

export default locations;
