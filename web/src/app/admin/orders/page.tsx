"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAdminGetOrdersQuery, useAdminUpdateOrderStatusMutation, useAdminGetUsersQuery } from "@/lib/apiSlice";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  createdAt: string;
  user?: { id: string; name?: string | null; lastName?: string | null; email: string };
};

const statusLabels: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmado",
  PROCESSING: "Procesando",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

export default function AdminOrdersPage() {
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState(searchParams.get("status") || "");
  const { data, isLoading } = useAdminGetOrdersQuery({ status: filter || undefined });
  const { data: usersData } = useAdminGetUsersQuery({});
  const [updateStatus] = useAdminUpdateOrderStatusMutation();

  async function handleStatusChange(orderId: string, status: string) {
    await updateStatus({ orderId, status }).unwrap();
  }

  const ordersData = data as { data?: Order[] } | undefined;
  const orders = ordersData?.data ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pedidos</h1>
      <div className="mb-4 flex gap-2 flex-wrap">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-md px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          {Object.entries(statusLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-3">Número</th>
              <th className="text-left p-3">Fecha</th>
              <th className="text-left p-3">Cliente</th>
              <th className="text-right p-3">Total</th>
              <th className="text-left p-3">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const total = typeof o.total === "string" ? parseFloat(o.total) : o.total;
              return (
                <tr key={o.id} className="border-t">
                  <td className="p-3 font-mono">{o.orderNumber}</td>
                  <td className="p-3">{new Date(o.createdAt).toLocaleDateString("es")}</td>
                  <td className="p-3">
                    {o.user ? (
                      <div>
                        <div className="font-medium">
                          {o.user.name || o.user.lastName
                            ? `${o.user.name ?? ""} ${o.user.lastName ?? ""}`.trim()
                            : "(Sin nombre)"}
                        </div>
                        <div className="text-xs text-neutral-500">{o.user.email}</div>
                      </div>
                    ) : (
                      <span className="text-xs text-neutral-500">Invitado</span>
                    )}
                  </td>
                  <td className="p-3 text-right">${total.toFixed(2)}</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="border rounded px-2 py-1 text-xs"
                    >
                      {Object.entries(statusLabels).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <Link href={`/admin/orders/${o.id}`} className="text-primary hover:underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {orders.length === 0 && !isLoading && (
        <p className="py-8 text-neutral-500 text-center">No hay pedidos</p>
      )}
    </div>
  );
}
