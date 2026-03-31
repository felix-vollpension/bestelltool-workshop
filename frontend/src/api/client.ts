import type {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  Order,
  CreateOrderRequest,
  User,
  CreateUserRequest,
  Location,
  CreateLocationRequest,
  UpdateLocationRequest,
  DailyOrdersResponse,
  ReportResponse,
  ReportParams,
} from "../types";

const API_URL = (import.meta as { env: { VITE_API_URL?: string } }).env.VITE_API_URL || "/api";

export class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem("auth-storage");
    let authToken: string | null = null;

    if (token) {
      try {
        const parsed = JSON.parse(token);
        authToken = parsed.state?.token;
      } catch {
        // ignore
      }
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || "Request failed");
    }

    return response.json();
  }

  // Products
  async getProducts() {
    return this.request<{ products: Product[] }>("/products");
  }

  async getProduct(id: number) {
    return this.request<{ product: Product }>(`/products/${id}`);
  }

  async createProduct(data: CreateProductRequest) {
    return this.request<{ success: boolean; id: number }>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: number, data: UpdateProductRequest) {
    return this.request<{ success: boolean }>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: number) {
    return this.request<{ success: boolean }>(`/products/${id}`, {
      method: "DELETE",
    });
  }

  // Orders
  async createOrder(data: CreateOrderRequest) {
    return this.request<{
      success: boolean;
      order_id: number;
      total_price: number;
    }>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getOrders() {
    return this.request<{ orders: Order[] }>("/orders");
  }

  async getOrder(id: number) {
    return this.request<{ order: Order }>(`/orders/${id}`);
  }

  async updateOrderStatus(id: number, status: string) {
    return this.request<{ success: boolean }>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async cancelOrder(id: number) {
    return this.request<{ success: boolean }>(`/orders/${id}/cancel`, {
      method: "PATCH",
    });
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ success: boolean; token: string; user: User }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
  }

  async getMe() {
    return this.request<{ user: User }>("/auth/me");
  }

  async getUsers() {
    return this.request<{ users: User[] }>("/auth/users");
  }

  async createUser(data: CreateUserRequest) {
    return this.request<{ success: boolean; id: number }>("/auth/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Locations
  async getLocations() {
    return this.request<{ locations: Location[] }>("/locations");
  }

  async getAllLocations() {
    return this.request<{ locations: Location[] }>("/locations/all");
  }

  async createLocation(data: CreateLocationRequest) {
    return this.request<{ success: boolean; id: number }>("/locations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateLocation(id: number, data: UpdateLocationRequest) {
    return this.request<{ success: boolean }>(`/locations/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteLocation(id: number) {
    return this.request<{ success: boolean }>(`/locations/${id}`, {
      method: "DELETE",
    });
  }

  // Daily Orders (Backstube)
  async getDailyOrders(date: string) {
    return this.request<DailyOrdersResponse>(`/orders/daily?date=${date}`);
  }

  // Reports
  async getReport(params: ReportParams) {
    const searchParams = new URLSearchParams({
      from: params.from,
      to: params.to,
    });
    if (params.location_id) searchParams.set("location_id", params.location_id.toString());
    if (params.product_type) searchParams.set("product_type", params.product_type);
    if (params.order_type) searchParams.set("order_type", params.order_type);

    return this.request<ReportResponse>(`/reports?${searchParams.toString()}`);
  }

  getReportCsvUrl(params: {
    from: string;
    to: string;
    location_id?: number;
    product_type?: string;
  }) {
    const searchParams = new URLSearchParams({
      from: params.from,
      to: params.to,
    });
    if (params.location_id) searchParams.set("location_id", params.location_id.toString());
    if (params.product_type) searchParams.set("product_type", params.product_type);

    return `${this.baseUrl}/reports/export/csv?${searchParams.toString()}`;
  }

  // Feedback
  async createFeedback(data: {
    type: "bug" | "improvement" | "question";
    description: string;
    page?: string;
    reported_by?: string;
  }) {
    return this.request<{ success: boolean; id: number; mailto: string }>("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getFeedback(status?: "open" | "closed") {
    const url = status ? `/feedback?status=${status}` : "/feedback";
    return this.request<{
      feedback: Array<{
        id: number;
        type: string;
        description: string;
        page: string | null;
        reported_by: string | null;
        status: string;
        created_at: string;
      }>;
    }>(url);
  }

  async updateFeedbackStatus(id: number, status: "open" | "closed") {
    return this.request<{ success: boolean }>(`/feedback/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }
}

export const api = new ApiClient();
