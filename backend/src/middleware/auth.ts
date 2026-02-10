import { Context, Next } from "hono";
import * as jose from "jose";
import { Env, Variables } from "../types";

interface UserPayload {
  id: number;
  email: string;
  name: string;
  role: string;
}

export async function authMiddleware(
  c: Context<{ Bindings: Env; Variables: Variables }>,
  next: Next
) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized: No token provided" }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const secretKey = new TextEncoder().encode(c.env.JWT_SECRET);

    const { payload } = await jose.jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    // User-Daten aus JWT-Payload extrahieren
    const user: UserPayload = {
      id: parseInt(payload.sub as string, 10),
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as string,
    };

    c.set("user", user);
    await next();
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired) {
      return c.json({ error: "Unauthorized: Token expired" }, 401);
    }
    return c.json({ error: "Unauthorized: Invalid token" }, 401);
  }
}

// Rollen-basierte Middleware Factory
export function requireRole(...allowedRoles: string[]) {
  return async (c: Context<{ Bindings: Env; Variables: Variables }>, next: Next) => {
    const user = c.get("user");

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (!allowedRoles.includes(user.role)) {
      return c.json(
        { error: `Forbidden: Requires one of roles: ${allowedRoles.join(", ")}` },
        403
      );
    }

    await next();
  };
}
