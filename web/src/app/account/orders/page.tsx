"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGetOrdersQuery } from "@/lib/apiSlice";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  createdAt: string;
};

export default function OrdersPage() {
  const router = useRouter();
  const { data: ordersData, isLoading, isError } = useGetOrdersQuery();

  useEffect(() => {
    if (isError) router.push("/login");
  }, [isError, router]);

  const orders = (ordersData ?? []) as Order[];

  if (isLoading) return <div className="py-8">Cargando...</div>;

  const statusLabels: Record<string, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmado",
    PROCESSING: "Procesando",
    SHIPPED: "Enviado",
    DELIVERED: "Entregado",
    CANCELLED: "Cancelado",
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mis pedidos</h1>
      {orders.length === 0 ? (
        <p className="text-neutral-600">No tienes pedidos aún.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const total = typeof order.total === "string" ? parseFloat(order.total) : order.total;
            return (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block border rounded-lg p-4 hover:border-primary transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString("es")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${total.toFixed(2)}</p>
                    <span className="text-sm text-neutral-600">
                      {statusLabels[order.status] ?? order.status}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
