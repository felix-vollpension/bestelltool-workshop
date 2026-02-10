// User types
export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  name: string;
  role: string;
}

// Product types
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

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category?: string;
  product_type: string;
  available?: number;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  image_url?: string;
  category?: string;
  product_type?: string;
  available?: number;
}

// Location types
export interface Location {
  id: number;
  name: string;
  type: string;
  address: string | null;
  active: number;
  created_at: string;
}

export interface CreateLocationRequest {
  name: string;
  type: string;
  address?: string;
  active?: number;
}

export interface UpdateLocationRequest {
  name?: string;
  type?: string;
  address?: string;
  active?: number;
}

// Cart types
export interface CartItem {
  product: Product;
  quantity: number;
}

// Order types
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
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
  location_name?: string;
  delivery_date: string | null;
  delivery_time: string | null;
  orderer_name: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface CreateOrderRequest {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  customer_address?: string;
  order_type?: string;
  location_id?: number;
  orderer_name?: string;
  delivery_date: string;
  delivery_time: string;
  notes?: string;
  items: {
    product_id: number;
    quantity: number;
  }[];
}

// Daily orders for Backstube
export interface DailyOrderGroup {
  location_id: number | null;
  location_name: string;
  delivery_time: string;
  order_type: string;
  orders: Array<{
    id: number;
    orderer_name: string | null;
    customer_name: string | null;
    customer_address: string | null;
    notes: string | null;
    status: string;
    items: OrderItem[];
  }>;
}

export interface DailyOrdersResponse {
  date: string;
  groups: DailyOrderGroup[];
  total_orders: number;
}

// Report types
export interface ReportItem {
  product_id: number;
  product_name: string;
  category: string | null;
  product_type: string;
  location_id: number | null;
  location_name: string | null;
  quantity: number;
  unit_price: number;
  total_value: number;
}

export interface ReportSummary {
  total_orders: number;
  total_items: number;
  total_value: number;
  by_location: Array<{
    location_id: number | null;
    location_name: string | null;
    order_count: number;
    item_count: number;
    total_value: number;
  }>;
  by_product: Array<{
    product_id: number;
    product_name: string;
    category: string | null;
    product_type: string;
    total_quantity: number;
    total_value: number;
  }>;
}

export interface ReportResponse {
  period: { from: string; to: string };
  filters: {
    location_id: string | null;
    product_type: string | null;
    order_type: string | null;
  };
  items: ReportItem[];
  summary: ReportSummary;
}

export interface ReportParams {
  from: string;
  to: string;
  location_id?: number;
  product_type?: string;
  order_type?: string;
}
