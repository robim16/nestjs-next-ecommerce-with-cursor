import { API_URL } from "./utils";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = localStorage.getItem("cart_session");
  if (!sid) {
    sid = crypto.randomUUID?.() || Math.random().toString(36).slice(2);
    localStorage.setItem("cart_session", sid);
  }
  return sid;
}

export async function apiFetch(path: string, init?: RequestInit) {
  const token = getToken();
  const headers: HeadersInit = {
    ...init?.headers,
  };
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!isFormData) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
  }
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  return fetch(`${API_URL}${path}`, { ...init, headers });
}

export async function adminUploadImages(files: FileList | File[]): Promise<string[]> {
  const form = new FormData();
  Array.from(files).forEach((file) => {
    form.append("files", file);
  });
  const res = await apiFetch("/admin/uploads/images", {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new Error("Error al subir imágenes");
  }
  const data = (await res.json()) as { urls?: string[] };
  return data.urls ?? [];
}

export async function getCart() {
  const token = getToken();
  const sessionId = getSessionId();
  const url = token
    ? "/cart"
    : `/cart?sessionId=${encodeURIComponent(sessionId)}`;
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Error al cargar carrito");
  return res.json();
}

export async function addToCart(productId: string, quantity = 1, variantId?: string) {
  const token = getToken();
  const sessionId = getSessionId();
  const url = token
    ? "/cart"
    : `/cart?sessionId=${encodeURIComponent(sessionId)}`;
  const res = await apiFetch(url, {
    method: "POST",
    body: JSON.stringify({ productId, quantity, variantId }),
  });
  if (!res.ok) throw new Error("Error al añadir al carrito");
  return res.json();
}

export async function removeFromCart(itemId: string) {
  const token = getToken();
  const sessionId = getSessionId();
  const url = token
    ? `/cart/items/${itemId}`
    : `/cart/items/${itemId}?sessionId=${encodeURIComponent(sessionId)}`;
  const res = await apiFetch(url, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar");
  return res.json();
}

export async function updateCartQuantity(itemId: string, quantity: number) {
  const token = getToken();
  const sessionId = getSessionId();
  const url = token
    ? `/cart/items/${itemId}`
    : `/cart/items/${itemId}?sessionId=${encodeURIComponent(sessionId)}`;
  const res = await apiFetch(url, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
  if (!res.ok) throw new Error("Error al actualizar");
  return res.json();
}

export async function createOrder(data: {
  items: { productId: string; variantId?: string; quantity: number }[];
  shipping: { name: string; street: string; city: string; state: string; zip: string; phone?: string; email?: string };
  payment?: { method: string };
}) {
  const res = await apiFetch("/orders", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Error al crear pedido");
  }
  return res.json();
}

// Auth required
export async function getProfile() {
  const res = await apiFetch("/users/me");
  if (!res.ok) throw new Error("No autenticado");
  return res.json();
}

export async function updateProfile(data: { name?: string; phone?: string }) {
  const res = await apiFetch("/users/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar");
  return res.json();
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const res = await apiFetch("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) throw new Error("Error al cambiar contraseña");
  return res.json();
}

export async function getAddresses() {
  const res = await apiFetch("/users/me/addresses");
  if (!res.ok) throw new Error("Error al cargar direcciones");
  return res.json();
}

export async function createAddress(data: { street: string; city: string; state: string; zip: string; label?: string; phone?: string; isDefault?: boolean }) {
  const res = await apiFetch("/users/me/addresses", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear");
  return res.json();
}

export async function updateAddress(id: string, data: Partial<{ street: string; city: string; state: string; zip: string; label: string; phone: string; isDefault: boolean }>) {
  const res = await apiFetch(`/users/me/addresses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar");
  return res.json();
}

export async function deleteAddress(id: string) {
  const res = await apiFetch(`/users/me/addresses/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar");
}

export async function getOrders() {
  const res = await apiFetch("/orders");
  if (!res.ok) throw new Error("Error al cargar pedidos");
  return res.json();
}

export async function getOrder(id: string) {
  const res = await apiFetch(`/orders/${id}`);
  if (!res.ok) throw new Error("Pedido no encontrado");
  return res.json();
}

// Admin API
export async function adminGetDashboard() {
  const res = await apiFetch("/admin/dashboard");
  if (!res.ok) throw new Error("No autorizado");
  return res.json();
}

export async function adminGetProduct(id: string) {
  const res = await apiFetch(`/admin/products/${id}`);
  if (!res.ok) throw new Error("Producto no encontrado");
  return res.json();
}

export async function adminGetProducts(params?: { page?: number; limit?: number; search?: string }) {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  if (params?.search) q.set("search", params.search);
  const res = await apiFetch(`/admin/products?${q}`);
  if (!res.ok) throw new Error("Error al cargar productos");
  return res.json();
}

export async function adminCreateProduct(data: {
  name: string;
  slug: string;
  description?: string;
  price: number;
  categoryId: string;
  images?: string[];
  stock?: number;
}) {
  const res = await apiFetch("/admin/products", { method: "POST", body: JSON.stringify(data) });
  if (!res.ok) throw new Error((await res.json()).message || "Error");
  return res.json();
}

export async function adminUpdateProduct(
  id: string,
  data: Partial<{ name: string; slug: string; description: string; price: number; categoryId: string; images: string[]; stock: number }>,
) {
  const res = await apiFetch(`/admin/products/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminDeleteProduct(id: string) {
  const res = await apiFetch(`/admin/products/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error");
}

export async function adminGetCategories() {
  const res = await apiFetch("/admin/categories");
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminCreateCategory(data: { name: string; slug: string; description?: string }) {
  const res = await apiFetch("/admin/categories", { method: "POST", body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminUpdateCategory(id: string, data: Partial<{ name: string; slug: string; description: string }>) {
  const res = await apiFetch(`/admin/categories/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminDeleteCategory(id: string) {
  const res = await apiFetch(`/admin/categories/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error");
}

export async function adminGetOrders(params?: { status?: string; page?: number; limit?: number }) {
  const q = new URLSearchParams();
  if (params?.status) q.set("status", params.status);
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  const res = await apiFetch(`/admin/orders?${q}`);
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminUpdateOrderStatus(orderId: string, status: string) {
  const res = await apiFetch(`/admin/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminGetUsers(params?: { page?: number; limit?: number }) {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  const res = await apiFetch(`/admin/users?${q}`);
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminGetUserOrders(userId: string) {
  const res = await apiFetch(`/admin/users/${userId}/orders`);
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminCreateShipment(orderId: string, data: { carrier?: string; trackingNumber?: string }) {
  const res = await apiFetch(`/admin/shipping/${orderId}`, { method: "POST", body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}

export async function adminUpdateShipment(shipmentId: string, data: { status?: string; trackingNumber?: string }) {
  const res = await apiFetch(`/admin/shipping/${shipmentId}`, { method: "PATCH", body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Error");
  return res.json();
}
