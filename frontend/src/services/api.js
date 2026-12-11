const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const token = localStorage.getItem("te_token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (body) => request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body) => request("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  me: () => request("/api/auth/me"),

  // Products
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/products${q ? `?${q}` : ""}`);
  },
  getProduct: (id) => request(`/api/products/${id}`),
  createProduct: (formData) => request("/api/products", { method: "POST", body: formData }),
  updateProduct: (id, body) =>
    request(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),

  // Movements
  getMovements: (productId) =>
    request(`/api/movements${productId ? `?productId=${productId}` : ""}`),
  createMovement: (body) =>
    request("/api/movements", { method: "POST", body: JSON.stringify(body) }),

  // Analytics & Alerts
  getAnalyticsSummary: () => request("/api/analytics/summary"),
  resolveAlert: (id) => request(`/api/analytics/alerts/${id}/resolve`, { method: "PATCH" }),

  // Forecasts
  getForecasts: () => request("/api/forecasts"),
  generateForecast: (productId) =>
    request(`/api/forecasts/generate/${productId}`, { method: "POST" }),

  // Users
  getUsers: () => request("/api/users"),
  updateUserRole: (id, role) =>
    request(`/api/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
};
