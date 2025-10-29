import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { Env, User } from "../types";
import { authMiddleware } from "../middleware/auth";

const auth = new Hono<{ Bindings: Env }>();

// POST Login
auth.post("/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Email and password required" }, 400);
    }

    const user = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first<User>();

    if (!user) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    // Einfacher Token (in Production: JWT verwenden)
    const token = btoa(`${user.email}:${user.password_hash}`);

    return c.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    return c.json({ error: "Login failed" }, 500);
  }
});

// GET aktueller User
auth.get("/me", authMiddleware, async (c) => {
  const user = c.get("user");
  return c.json({ user });
});

// POST User erstellen (nur Admin)
auth.post("/users", authMiddleware, async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: "Email, password and name required" }, 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await c.env.DB.prepare(
      "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)"
    )
      .bind(email, passwordHash, name, role || "admin")
      .run();

    return c.json(
      {
        success: true,
        id: result.meta.last_row_id,
      },
      201
    );
  } catch (error) {
    return c.json({ error: "Failed to create user" }, 500);
  }
});

// GET alle Users (nur Admin)
auth.get("/users", authMiddleware, async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, email, name, role, created_at FROM users"
    ).all();

    return c.json({ users: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch users" }, 500);
  }
});

export default auth;
