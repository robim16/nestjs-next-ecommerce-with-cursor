"use client";

import Link from "next/link";
import { useAdminGetDashboardQuery } from "@/lib/apiSlice";

type DashboardStats = {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStock: number;
  totalUsers: number;
};

const emptyStats: DashboardStats = {
  totalOrders: 0,
  pendingOrders: 0,
  totalProducts: 0,
  lowStock: 0,
  totalUsers: 0,
};

export default function AdminDashboardPage() {
  const { data, isLoading, isError } = useAdminGetDashboardQuery();

  if (isLoading) return <div className="py-8">Cargando...</div>;
  if (isError || !data) return <div className="py-8 text-red-600">Error al cargar</div>;

  const { stats, recentOrders } = (data ?? {}) as {
    stats?: DashboardStats;
    recentOrders?: {
      id: string;
      orderNumber: string;
      total: number | string;
      createdAt: string | Date;
    }[];
  };

  const typedStats: DashboardStats = stats ?? emptyStats;
  const recent = recentOrders ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-neutral-50 rounded-lg p-4">
          <p className="text-sm text-neutral-600">Total pedidos</p>
          <p className="text-2xl font-bold">{typedStats.totalOrders ?? 0}</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-4">
          <p className="text-sm text-neutral-600">Pendientes</p>
          <p className="text-2xl font-bold">{typedStats.pendingOrders ?? 0}</p>
        </div>
        <div className="bg-neutral-50 rounded-lg p-4">
          <p className="text-sm text-neutral-600">Productos</p>
          <p className="text-2xl font-bold">{typedStats.totalProducts ?? 0}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4">
          <p className="text-sm text-neutral-600">Stock bajo</p>
          <p className="text-2xl font-bold">{typedStats.lowStock ?? 0}</p>
        </div>
      </div>
      <div>
        <h2 className="font-semibold mb-4">Pedidos recientes</h2>
        {recent.length === 0 ? (
          <p className="text-neutral-500">No hay pedidos</p>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="text-left p-3">Número</th>
                  <th className="text-right p-3">Total</th>
                  <th className="text-left p-3">Fecha</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o: (typeof recent)[number]) => {
                  const total = typeof o.total === "string" ? parseFloat(o.total) : o.total;
                  return (
                    <tr key={o.id} className="border-t">
                      <td className="p-3 font-mono">{o.orderNumber}</td>
                      <td className="p-3 text-right">${total.toFixed(2)}</td>
                      <td className="p-3">{new Date(o.createdAt).toLocaleDateString("es")}</td>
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
    </div>
  );
}