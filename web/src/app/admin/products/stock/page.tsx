"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdminGetProductsQuery, useAdminUpdateProductMutation } from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Product = {
  id: string;
  name: string;
  category?: { name: string };
  variants?: { id: string; stock: number }[];
};

export default function AdminStockPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useAdminGetProductsQuery({ search: search || undefined });
  const [updateProduct, { isLoading: isSaving }] = useAdminUpdateProductMutation();

  const products = (data?.data ?? []) as Product[];

  async function handleStockChange(id: string, currentStock: number, value: string) {
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed) || parsed < 0) return;
    if (parsed === currentStock) return;
    await updateProduct({ id, data: { stock: parsed } }).unwrap();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Inventario</h1>
          <p className="text-sm text-neutral-500">
            Ajusta únicamente el stock de los productos sin modificar otros campos.
          </p>
        </div>
        <Link href="/admin/products" className="text-primary hover:underline text-sm">
          ← Volver a productos
        </Link>
      </div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Input
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        {isSaving && (
          <span className="text-xs text-neutral-500">Guardando cambios...</span>
        )}
      </div>
      {isLoading ? (
        <div className="py-8">Cargando inventario...</div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left p-3">Producto</th>
                <th className="text-left p-3">Categoría</th>
                <th className="text-right p-3">Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stock = p.variants?.[0]?.stock ?? 0;
                return (
                  <tr key={p.id} className="border-t">
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3">{p.category?.name}</td>
                    <td className="p-3 text-right">
                      <Input
                        type="number"
                        min={0}
                        defaultValue={stock}
                        onBlur={(e) => handleStockChange(p.id, stock, e.target.value)}
                        className="w-24 ml-auto text-right"
                      />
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
