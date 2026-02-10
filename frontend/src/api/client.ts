const API_URL = import.meta.env.VITE_API_URL || "/api";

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
    let authToken = null;

    if (token) {
      try {
        const parsed = JSON.parse(token);
        authToken = parsed.state?.token;
      } catch (e) {
        // ignore
      }
    }

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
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
    return this.request<{ products: any[] }>("/products");
  }

  async getProduct(id: number) {
    return this.request<{ product: any }>(`/products/${id}`);
  }

  async createProduct(data: any) {
    return this.request<{ success: boolean; id: number }>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: number, data: any) {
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
  async createOrder(data: any) {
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
    return this.request<{ orders: any[] }>("/orders");
  }

  async getOrder(id: number) {
    return this.request<{ order: any }>(`/orders/${id}`);
  }

  async updateOrderStatus(id: number, status: string) {
    return this.request<{ success: boolean }>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ success: boolean; token: string; user: any }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
  }

  async getMe() {
    return this.request<{ user: any }>("/auth/me");
  }

  async getUsers() {
    return this.request<{ users: any[] }>("/auth/users");
  }

  async createUser(data: any) {
    return this.request<{ success: boolean; id: number }>("/auth/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Locations
  async getLocations() {
    return this.request<{ locations: any[] }>("/locations");
  }

  async getAllLocations() {
    return this.request<{ locations: any[] }>("/locations/all");
  }

  async createLocation(data: any) {
    return this.request<{ success: boolean; id: number }>("/locations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateLocation(id: number, data: any) {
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
    return this.request<{
      date: string;
      groups: any[];
      total_orders: number;
    }>(`/orders/daily?date=${date}`);
  }

  // Reports
  async getReport(params: {
    from: string;
    to: string;
    location_id?: number;
    product_type?: string;
    order_type?: string;
  }) {
    const searchParams = new URLSearchParams({
      from: params.from,
      to: params.to,
    });
    if (params.location_id) searchParams.set("location_id", params.location_id.toString());
    if (params.product_type) searchParams.set("product_type", params.product_type);
    if (params.order_type) searchParams.set("order_type", params.order_type);

    return this.request<any>(`/reports?${searchParams.toString()}`);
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
}

export const api = new ApiClient();
