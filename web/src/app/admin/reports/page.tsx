"use client";

import { useState } from "react";
import { useAdminGetSalesReportQuery } from "@/lib/apiSlice";

type SalesReport = {
  summary: { from: string; to: string; totalOrders: number; totalRevenue: number };
  byMonth: Record<string, { orders: number; revenue: number }>;
  byProduct: { productId: string; productName?: string; quantity: number; revenue: number }[];
  byCustomer: {
    userId: string;
    email: string;
    name: string | null;
    lastName: string | null;
    orders: number;
    revenue: number;
  }[];
};

function exportToCsv(filename: string, rows: (string | number)[][]) {
  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          if (s.includes(";") || s.includes('"')) {
            return `"${s.replace(/"/g, '""')}"`;
          }
          return s;
        })
        .join(";")
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminReportsPage() {
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const { data } = useAdminGetSalesReportQuery(
    from || to ? { from: from || undefined, to: to || undefined } : undefined
  );

  const report = data as SalesReport | undefined;

  const handleExportSales = () => {
    if (!report) return;
    const rows: (string | number)[][] = [
      ["Mes", "Pedidos", "Ingresos"],
      ...Object.entries(report.byMonth).map(([month, row]) => [
        month,
        row.orders,
        row.revenue,
      ]),
    ];
    exportToCsv("reporte-ventas.csv", rows);
  };

  const handleExportProducts = () => {
    if (!report) return;
    const rows: (string | number)[][] = [
      ["Producto", "Cantidad", "Ingresos"],
      ...report.byProduct.map((p) => [
        p.productName || p.productId,
        p.quantity,
        p.revenue,
      ]),
    ];
    exportToCsv("reporte-productos.csv", rows);
  };

  const handleExportCustomers = () => {
    if (!report) return;
    const rows: (string | number)[][] = [
      ["Cliente", "Email", "Pedidos", "Ingresos"],
      ...report.byCustomer.map((c) => [
        c.name || c.lastName
          ? `${c.name ?? ""} ${c.lastName ?? ""}`.trim()
          : c.email,
        c.email,
        c.orders,
        c.revenue,
      ]),
    ];
    exportToCsv("reporte-clientes.csv", rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reportes de ventas</h1>
          <p className="text-sm text-neutral-500">
            Filtra por rango de fechas y exporta los datos a Excel (CSV).
          </p>
        </div>
        <form className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col">
            <label className="text-xs font-medium text-neutral-600 mb-1">
              Desde
            </label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="border rounded-md px-2 py-1 text-sm"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-medium text-neutral-600 mb-1">
              Hasta
            </label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="border rounded-md px-2 py-1 text-sm"
            />
          </div>
        </form>
      </div>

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
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold">Ventas por mes</h2>
              <button
                type="button"
                onClick={handleExportSales}
                className="text-xs px-3 py-1 border rounded-md hover:bg-neutral-50"
              >
                Exportar CSV
              </button>
            </div>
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
                      <td className="p-2 text-right">
                        ${row.revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Top productos (por cantidad)</h2>
                <button
                  type="button"
                  onClick={handleExportProducts}
                  className="text-xs px-3 py-1 border rounded-md hover:bg-neutral-50"
                >
                  Exportar CSV
                </button>
              </div>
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
                        <td className="p-2">
                          <div className="font-medium text-xs">
                            {p.productName || p.productId}
                          </div>
                          {!p.productName && (
                            <div className="text-[10px] text-neutral-500">
                              ID: {p.productId}
                            </div>
                          )}
                        </td>
                        <td className="p-2 text-right">{p.quantity}</td>
                        <td className="p-2 text-right">
                          ${p.revenue.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Top clientes (por ingresos)</h2>
                <button
                  type="button"
                  onClick={handleExportCustomers}
                  className="text-xs px-3 py-1 border rounded-md hover:bg-neutral-50"
                >
                  Exportar CSV
                </button>
              </div>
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
                          <div className="text-xs text-neutral-500">
                            {c.email}
                          </div>
                        </td>
                        <td className="p-2 text-right">{c.orders}</td>
                        <td className="p-2 text-right">
                          ${c.revenue.toFixed(2)}
                        </td>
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