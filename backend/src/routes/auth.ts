import { Hono } from "hono";
import bcrypt from "bcryptjs";
import * as jose from "jose";
import { Env, User, Variables } from "../types";
import { authMiddleware } from "../middleware/auth";

const auth = new Hono<{ Bindings: Env; Variables: Variables }>();

// JWT Token erstellen
async function createToken(user: User, secret: string): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);

  const token = await new jose.SignJWT({
    sub: user.id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secretKey);

  return token;
}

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

    // JWT Token erstellen
    const token = await createToken(user, c.env.JWT_SECRET);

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
    console.error("Login error:", error);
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
    const currentUser = c.get("user");

    if (currentUser.role !== "admin") {
      return c.json({ error: "Forbidden: Admin role required" }, 403);
    }

    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: "Email, Passwort und Name sind erforderlich" }, 400);
    }

    if (password.length < 8) {
      return c.json({ error: "Passwort muss mindestens 8 Zeichen lang sein" }, 400);
    }

    // Validate role
    const validRoles = ["admin", "backstube", "besteller"];
    const userRole = role || "besteller";
    if (!validRoles.includes(userRole)) {
      return c.json({ error: "Invalid role. Must be: admin, backstube, or besteller" }, 400);
    }

    // Check if email already exists
    const existingUser = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?")
      .bind(email)
      .first();

    if (existingUser) {
      return c.json({ error: "Diese E-Mail-Adresse wird bereits verwendet" }, 400);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await c.env.DB.prepare(
      "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)"
    )
      .bind(email, passwordHash, name, userRole)
      .run();

    return c.json(
      {
        success: true,
        id: result.meta.last_row_id,
      },
      201
    );
  } catch (error) {
    console.error("Create user error:", error);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

// GET alle Users (nur Admin)
auth.get("/users", authMiddleware, async (c) => {
  try {
    const currentUser = c.get("user");

    if (currentUser.role !== "admin") {
      return c.json({ error: "Forbidden: Admin role required" }, 403);
    }

    const { results } = await c.env.DB.prepare(
      "SELECT id, email, name, role, created_at FROM users"
    ).all();

    return c.json({ users: results });
  } catch (error) {
    return c.json({ error: "Failed to fetch users" }, 500);
  }
});

export default auth;
