import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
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

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const token = getToken();
    headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

//esta funcion es para agregar la session id al url si no hay token
const baseQueryWithCartSession: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const token = getToken();
  let modifiedArgs: string | FetchArgs = args;
  if (!token) {
    const sessionId = getSessionId();
    const appendSession = (url: string) => {
      if (url.includes("/cart") || url.includes("cart/items")) {
        const sep = url.includes("?") ? "&" : "?";
        return `${url}${sep}sessionId=${encodeURIComponent(sessionId)}`;//si la url es /cart o /cart/items se agrega la session id al url
      }
      return url;
    };
    if (typeof args === "string") {
      modifiedArgs = appendSession(args);//se agrega la session id al url si no hay token
    } else if (args && typeof args === "object" && "url" in args) {
      const url = String((args as FetchArgs).url);
      modifiedArgs = { ...args, url: appendSession(url) } as FetchArgs;//modifiedArgs es el args con la session id al url si no hay token
    }
  }
  return baseQuery(modifiedArgs, api, extraOptions);
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithCartSession,
  tagTypes: ["Cart", "Profile", "Orders", "Addresses", "Products", "Categories", "AdminProducts", "AdminCategories", "AdminOrders", "AdminUsers"],
  endpoints: (builder) => ({
    // ─── Auth ──────────────────────────────────────────────────────────────────
    login: builder.mutation<{ access_token: string }, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    register: builder.mutation<
      { access_token: string },
      { name: string; lastName: string; email: string; password: string }
    >({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
    }),
    // ─── Products ─────────────────────────────────────────────────────────────
    getProducts: builder.query<
      { data: unknown[]; meta?: { total: number } },
      {
        limit?: number;
        page?: number;
        category?: string;
        search?: string;
        minPrice?: number;
        maxPrice?: number;
        sortBy?: string;
        sortOrder?: "asc" | "desc";
      }
    >({
      query: (params) => {
        const q = new URLSearchParams();
        if (params?.limit) q.set("limit", String(params.limit));
        if (params?.page) q.set("page", String(params.page));
        if (params?.category) q.set("category", params.category);
        if (params?.search) q.set("search", params.search);
        if (params?.minPrice != null) q.set("minPrice", String(params.minPrice));
        if (params?.maxPrice != null) q.set("maxPrice", String(params.maxPrice));
        if (params?.sortBy) q.set("sortBy", params.sortBy);
        if (params?.sortOrder) q.set("sortOrder", params.sortOrder);
        return { url: `/products?${q.toString()}` };
      },
      providesTags: ["Products"],
    }),
    getProduct: builder.query<unknown, string>({
      query: (slug) => ({ url: `/products/${slug}` }),
      providesTags: (_result, _err, slug) => [{ type: "Products", id: slug }],
    }),
    // ─── Categories ───────────────────────────────────────────────────────────
    getCategories: builder.query<unknown[], void>({
      query: () => ({ url: "/categories" }),
      providesTags: ["Categories"],
    }),
    getCategory: builder.query<unknown, string>({
      query: (slug) => ({ url: `/categories/${slug}` }),
      providesTags: (_result, _err, slug) => [{ type: "Categories", id: slug }],
    }),
    // ─── Cart ─────────────────────────────────────────────────────────────────
    getCart: builder.query<{ items: unknown[] }, void>({
      query: () => ({ url: "/cart" }),
      providesTags: ["Cart"],
    }),
    addToCart: builder.mutation<
      { items: unknown[] },
      { productId: string; quantity?: number; variantId?: string }
    >({
      query: (body) => ({
        url: "/cart",
        method: "POST",
        body: { productId: body.productId, quantity: body.quantity ?? 1, variantId: body.variantId },
      }),
      invalidatesTags: ["Cart"],
    }),
    removeFromCart: builder.mutation<{ items: unknown[] }, string>({
      query: (itemId) => ({ url: `/cart/items/${itemId}`, method: "DELETE" }),
      invalidatesTags: ["Cart"],
    }),
    updateCartQuantity: builder.mutation<
      { items: unknown[] },
      { itemId: string; quantity: number }
    >({
      query: ({ itemId, quantity }) => ({
        url: `/cart/items/${itemId}`,
        method: "PATCH",
        body: { quantity },
      }),
      invalidatesTags: ["Cart"],
    }),
    // ─── Orders ───────────────────────────────────────────────────────────────
    createOrder: builder.mutation<
      { orderNumber: string; [k: string]: unknown },
      {
        items: { productId: string; variantId?: string; quantity: number }[];
        shipping: {
          name: string;
          street: string;
          city: string;
          state: string;
          zip: string;
          phone?: string;
          email?: string;
        };
        payment?: { method: string };
      }
    >({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      invalidatesTags: ["Cart", "Orders"],
    }),
    trackOrder: builder.query<
      unknown,
      { orderNumber: string; email?: string }
    >({
      query: ({ orderNumber, email }) => {
        const q = new URLSearchParams();
        q.set("orderNumber", orderNumber);
        if (email) q.set("email", email);
        return { url: `/orders/track?${q.toString()}` };
      },
    }),
    getOrders: builder.query<unknown[], void>({
      query: () => ({ url: "/orders" }),
      providesTags: ["Orders"],
    }),
    getOrder: builder.query<unknown, string>({
      query: (id) => ({ url: `/orders/${id}` }),
      providesTags: (_result, _err, id) => [{ type: "Orders", id }],
    }),
    // ─── Auth / Profile ───────────────────────────────────────────────────────
    getProfile: builder.query<{ name?: string; lastName?: string; email: string; phone?: string; role?: string }, void>({
      query: () => ({ url: "/users/me" }),
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation<unknown, { name?: string; lastName?: string; phone?: string }>({
      query: (body) => ({ url: "/users/me", method: "PATCH", body }),
      invalidatesTags: ["Profile"],
    }),
    changePassword: builder.mutation<
      void,
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({ url: "/users/me/password", method: "PATCH", body }),
    }),
    // ─── Addresses ────────────────────────────────────────────────────────────
    getAddresses: builder.query<unknown[], void>({
      query: () => ({ url: "/users/me/addresses" }),
      providesTags: ["Addresses"],
    }),
    createAddress: builder.mutation<
      unknown,
      {
        street: string;
        city: string;
        state: string;
        zip: string;
        label?: string;
        phone?: string;
        isDefault?: boolean;
      }
    >({
      query: (body) => ({ url: "/users/me/addresses", method: "POST", body }),
      invalidatesTags: ["Addresses"],
    }),
    updateAddress: builder.mutation<
      unknown,
      {
        id: string;
        data: Partial<{
          street: string;
          city: string;
          state: string;
          zip: string;
          label: string;
          phone: string;
          isDefault: boolean;
        }>;
      }
    >({
      query: ({ id, data }) => ({
        url: `/users/me/addresses/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Addresses"],
    }),
    deleteAddress: builder.mutation<void, string>({
      query: (id) => ({ url: `/users/me/addresses/${id}`, method: "DELETE" }),
      invalidatesTags: ["Addresses"],
    }),
    // ─── Admin ────────────────────────────────────────────────────────────────
    adminGetDashboard: builder.query<unknown, void>({
      query: () => ({ url: "/admin/dashboard" }),
      providesTags: ["AdminProducts", "AdminOrders"],
    }),
    adminGetProducts: builder.query<
      { data: unknown[]; meta?: { total: number } },
      { page?: number; limit?: number; search?: string }
    >({
      query: (params) => {
        const q = new URLSearchParams();
        if (params?.page) q.set("page", String(params.page));
        if (params?.limit) q.set("limit", String(params.limit));
        if (params?.search) q.set("search", params.search);
        return { url: `/admin/products?${q}` };
      },
      providesTags: ["AdminProducts"],
    }),
    adminGetProduct: builder.query<unknown, string>({
      query: (id) => ({ url: `/admin/products/${id}` }),
      providesTags: (_r, _e, id) => [{ type: "AdminProducts", id }],
    }),
    adminCreateProduct: builder.mutation<
      unknown,
      {
        name: string;
        slug: string;
        description?: string;
        price: number;
        categoryId: string;
        images?: string[];
        stock?: number;
      }
    >({
      query: (body) => ({ url: "/admin/products", method: "POST", body }),
      invalidatesTags: ["AdminProducts", "Products"],
    }),
    adminUpdateProduct: builder.mutation<
      unknown,
      {
        id: string;
        data: Partial<{
          name: string;
          slug: string;
          description: string;
          price: number;
          categoryId: string;
          images: string[];
          stock: number;
        }>;
      }
    >({
      query: ({ id, data }) => ({
        url: `/admin/products/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["AdminProducts", "Products"],
    }),
    adminDeleteProduct: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/products/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminProducts", "Products"],
    }),
    adminGetCategories: builder.query<unknown[], void>({
      query: () => ({ url: "/admin/categories" }),
      providesTags: ["AdminCategories"],
    }),
    adminCreateCategory: builder.mutation<
      unknown,
      { name: string; slug: string; description?: string }
    >({
      query: (body) => ({ url: "/admin/categories", method: "POST", body }),
      invalidatesTags: ["AdminCategories", "Categories"],
    }),
    adminUpdateCategory: builder.mutation<
      unknown,
      { id: string; data: Partial<{ name: string; slug: string; description: string }> }
    >({
      query: ({ id, data }) => ({
        url: `/admin/categories/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["AdminCategories", "Categories"],
    }),
    adminDeleteCategory: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminCategories", "Categories"],
    }),
    adminGetOrders: builder.query<
      unknown,
      { status?: string; page?: number; limit?: number }
    >({
      query: (params) => {
        const q = new URLSearchParams();
        if (params?.status) q.set("status", params.status);
        if (params?.page) q.set("page", String(params.page));
        if (params?.limit) q.set("limit", String(params.limit));
        return { url: `/admin/orders?${q}` };
      },
      providesTags: ["AdminOrders"],
    }),
    adminGetSalesReport: builder.query<
      unknown,
      { from?: string; to?: string } | void
    >({
      query: (params) => {
        const q = new URLSearchParams();
        if (params && params.from) q.set("from", params.from);
        if (params && params.to) q.set("to", params.to);
        const qs = q.toString();
        return { url: `/admin/reports/sales${qs ? `?${qs}` : ""}` };
      },
    }),
    adminUpdateOrderStatus: builder.mutation<
      unknown,
      { orderId: string; status: string }
    >({
      query: ({ orderId, status }) => ({
        url: `/admin/orders/${orderId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["AdminOrders", "Orders"],
    }),
    adminGetUsers: builder.query<
      unknown,
      { page?: number; limit?: number }
    >({
      query: (params) => {
        const q = new URLSearchParams();
        if (params?.page) q.set("page", String(params.page));
        if (params?.limit) q.set("limit", String(params.limit));
        return { url: `/admin/users?${q}` };
      },
      providesTags: ["AdminUsers"],
    }),
    adminGetUserOrders: builder.query<unknown, string>({
      query: (userId) => ({ url: `/admin/users/${userId}/orders` }),
    }),
    adminCreateShipment: builder.mutation<
      unknown,
      { orderId: string; carrier?: string; trackingNumber?: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/admin/shipping/${orderId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminOrders", "Orders"],
    }),
    adminUpdateShipment: builder.mutation<
      unknown,
      { shipmentId: string; status?: string; trackingNumber?: string }
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/admin/shipping/${shipmentId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["AdminOrders"],
    }),
    adminAddShippingEvent: builder.mutation<
      unknown,
      { shipmentId: string; status: string; location?: string; description?: string }
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/admin/shipping/${shipmentId}/events`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminOrders"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetCartQuery,
  useAddToCartMutation,
  useRemoveFromCartMutation,
  useUpdateCartQuantityMutation,
  useCreateOrderMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useTrackOrderQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useGetAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useAdminGetDashboardQuery,
  useAdminGetProductsQuery,
  useAdminGetProductQuery,
  useAdminCreateProductMutation,
  useAdminUpdateProductMutation,
  useAdminDeleteProductMutation,
  useAdminGetCategoriesQuery,
  useAdminCreateCategoryMutation,
  useAdminUpdateCategoryMutation,
  useAdminDeleteCategoryMutation,
  useAdminGetOrdersQuery,
  useAdminUpdateOrderStatusMutation,
  useAdminGetUsersQuery,
  useAdminGetUserOrdersQuery,
  useAdminCreateShipmentMutation,
  useAdminUpdateShipmentMutation,
  useAdminAddShippingEventMutation,
  useAdminGetSalesReportQuery,
} = api;
