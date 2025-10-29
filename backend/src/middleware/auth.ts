import { Context, Next } from "hono";
import { Env } from "../types";

export async function authMiddleware(
  c: Context<{ Bindings: Env }>,
  next: Next
) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const token = authHeader.substring(7);

  // Simple token validation (in production, use JWT)
  // Format: base64(email:password_hash)
  try {
    const decoded = atob(token);
    const [email] = decoded.split(":");

    const user = await c.env.DB.prepare(
      "SELECT id, email, name, role FROM users WHERE email = ?"
    )
      .bind(email)
      .first();

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    c.set("user", user);
    await next();
  } catch (error) {
    return c.json({ error: "Invalid token" }, 401);
  }
}
