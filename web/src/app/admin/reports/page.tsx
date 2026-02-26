"use client";

import { useAdminGetSalesReportQuery } from "@/lib/apiSlice";

export default function AdminReportsPage() {
  const { data } = useAdminGetSalesReportQuery();

  const report = data as
    | {
        summary: { from: string; to: string; totalOrders: number; totalRevenue: number };
        byMonth: Record<string, { orders: number; revenue: number }>;
        byProduct: { productId: string; quantity: number; revenue: number }[];
        byCustomer: {
          userId: string;
          email: string;
          name: string | null;
          lastName: string | null;
          orders: number;
          revenue: number;
        }[];
      }
    | undefined;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reportes de ventas</h1>

      {report && (
        <>
          <section className="grid md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <p className="text-sm text-neutral-500">Período</p>
              <p className="font-semibold">
                {new Date(report.summary.from).toLocaleDateString("es")} –{" "}
                {new Date(report.summary.to).toLocaleDateString("es")}
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-neutral-500">Pedidos</p>
              <p className="text-2xl font-bold">{report.summary.totalOrders}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-neutral-500">Ingresos</p>
              <p className="text-2xl font-bold">
                ${report.summary.totalRevenue.toFixed(2)}
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-semibold mb-2">Ventas por mes</h2>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="text-left p-2">Mes</th>
                    <th className="text-right p-2">Pedidos</th>
                    <th className="text-right p-2">Ingresos</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(report.byMonth).map(([month, row]) => (
                    <tr key={month} className="border-t">
                      <td className="p-2">{month}</td>
                      <td className="p-2 text-right">{row.orders}</td>
                      <td className="p-2 text-right">${row.revenue.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid md:grid-cols-2 gap-6">
            <div>
              <h2 className="font-semibold mb-2">Top productos (por cantidad)</h2>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="text-left p-2">Producto</th>
                      <th className="text-right p-2">Cantidad</th>
                      <th className="text-right p-2">Ingresos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byProduct.map((p) => (
                      <tr key={p.productId} className="border-t">
                        <td className="p-2 font-mono text-xs">{p.productId}</td>
                        <td className="p-2 text-right">{p.quantity}</td>
                        <td className="p-2 text-right">${p.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h2 className="font-semibold mb-2">Top clientes (por ingresos)</h2>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="text-left p-2">Cliente</th>
                      <th className="text-right p-2">Pedidos</th>
                      <th className="text-right p-2">Ingresos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byCustomer.map((c) => (
                      <tr key={c.userId} className="border-t">
                        <td className="p-2">
                          <div className="font-medium">
                            {c.name || c.lastName
                              ? `${c.name ?? ""} ${c.lastName ?? ""}`.trim()
                              : c.email}
                          </div>
                          <div className="text-xs text-neutral-500">{c.email}</div>
                        </td>
                        <td className="p-2 text-right">{c.orders}</td>
                        <td className="p-2 text-right">${c.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

