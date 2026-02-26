"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useAdminGetUserOrdersQuery } from "@/lib/apiSlice";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  createdAt: string;
};

export default function AdminUserOrdersPage() {
  const params = useParams();
  const { data, isLoading } = useAdminGetUserOrdersQuery(params.id as string);
  const orders = (data ?? []) as Order[];

  if (isLoading) return <div className="py-8">Cargando...</div>;

  return (
    <div>
      <Link href="/admin/users" className="text-primary hover:underline text-sm mb-4 inline-block">
        ← Volver a usuarios
      </Link>
      <h1 className="text-2xl font-bold mb-6">Pedidos del cliente</h1>
      {orders.length === 0 ? (
        <p className="text-neutral-500">No tiene pedidos</p>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left p-3">Número</th>
                <th className="text-left p-3">Fecha</th>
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
                    <td className="p-3 text-right">${total.toFixed(2)}</td>
                    <td className="p-3">{o.status}</td>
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
      )}
    </div>
  );
}
