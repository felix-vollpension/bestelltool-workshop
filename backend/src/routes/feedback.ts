import { Hono } from "hono";
import { Env } from "../types";
import { authMiddleware, requireRole } from "../middleware/auth";

interface Feedback {
  id: number;
  type: "bug" | "improvement" | "question";
  description: string;
  page: string | null;
  reported_by: string | null;
  screenshot_url: string | null;
  status: "open" | "closed";
  created_at: string;
}

const feedback = new Hono<{ Bindings: Env }>();

// POST neues Feedback erstellen (öffentlich)
feedback.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { type, description, page, reported_by } = body;

    if (!type || !description) {
      return c.json({ error: "Type and description are required" }, 400);
    }

    if (!["bug", "improvement", "question"].includes(type)) {
      return c.json({ error: "Invalid type. Must be: bug, improvement, or question" }, 400);
    }

    if (description.length > 5000) {
      return c.json({ error: "Description too long (max 5000 chars)" }, 400);
    }

    if (reported_by && reported_by.length > 200) {
      return c.json({ error: "Reporter name too long (max 200 chars)" }, 400);
    }

    if (page && page.length > 500) {
      return c.json({ error: "Page reference too long (max 500 chars)" }, 400);
    }

    const result = await c.env.DB.prepare(
      "INSERT INTO feedback (type, description, page, reported_by) VALUES (?, ?, ?, ?)"
    )
      .bind(type, description, page || null, reported_by || null)
      .run();

    // Sanitize mailto inputs to prevent header injection
    const safeSubject = `[Feedback] ${type}: ${description.substring(0, 50)}`.replace(/[\r\n]/g, " ");
    const safePage = (page || "Unbekannt").replace(/[\r\n]/g, " ");
    const safeReporter = (reported_by || "Anonym").replace(/[\r\n]/g, " ");

    return c.json(
      {
        success: true,
        id: result.meta.last_row_id,
        mailto: `mailto:it@vollpension.wien?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(`Typ: ${type}\nSeite: ${safePage}\nGemeldet von: ${safeReporter}\n\nBeschreibung:\n${description}`)}`,
      },
      201
    );
  } catch (error) {
    console.error("Feedback creation error:", error);
    return c.json({ error: "Failed to create feedback" }, 500);
  }
});

// GET alle Feedbacks (nur Admin)
feedback.get("/", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const status = c.req.query("status");

    let query = "SELECT * FROM feedback";
    const params: string[] = [];

    if (status) {
      query += " WHERE status = ?";
      params.push(status);
    }

    query += " ORDER BY created_at DESC";

    const stmt = params.length > 0
      ? c.env.DB.prepare(query).bind(...params)
      : c.env.DB.prepare(query);

    const { results } = await stmt.all<Feedback>();

    return c.json({ feedback: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch feedback" }, 500);
  }
});

// PATCH Feedback-Status ändern (nur Admin)
feedback.patch("/:id/status", authMiddleware, requireRole("admin"), async (c) => {
  const id = c.req.param("id");

  try {
    const { status } = await c.req.json();

    if (!["open", "closed"].includes(status)) {
      return c.json({ error: "Invalid status. Must be: open or closed" }, 400);
    }

    const result = await c.env.DB.prepare("UPDATE feedback SET status = ? WHERE id = ?")
      .bind(status, id)
      .run();

    if (result.meta.changes === 0) {
      return c.json({ error: "Feedback not found" }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Failed to update feedback status" }, 500);
  }
});

export default feedback;
