export interface Env {
  DB: D1Database;
  ENVIRONMENT: string;
  JWT_SECRET: string;
}

export interface Variables {
  user: {
    id: number;
    email: string;
    name: string;
    role: string;
  };
}

export interface JWTPayload {
  sub: number;
  email: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  product_type: string;
  available: number;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: number;
  name: string;
  type: string;
  address: string | null;
  active: number;
  created_at: string;
}

export interface Order {
  id: number;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  total_price: number;
  status: string;
  notes: string | null;
  order_type: string;
  location_id: number | null;
  delivery_date: string | null;
  delivery_time: string | null;
  orderer_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  // Externe Bestellung
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  customer_address?: string;
  // Interne Bestellung
  order_type?: "internal" | "external";
  location_id?: number;
  orderer_name?: string;
  // Gemeinsame Felder
  delivery_date: string;
  delivery_time: string;
  notes?: string;
  items: {
    product_id: number;
    quantity: number;
  }[];
}
