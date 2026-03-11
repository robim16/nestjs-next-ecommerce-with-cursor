"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdminGetProductsQuery, useAdminDeleteProductMutation } from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: string | number;
  category: { name: string };
  variants?: { stock: number }[];
};

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useAdminGetProductsQuery({ search: search || undefined });
  const [deleteProduct] = useAdminDeleteProductMutation();

  async function handleDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar "${name}"?`)) return;
    await deleteProduct(id).unwrap();
  }

  const products = (data?.data ?? []) as Product[];

  if (isLoading) {
    return <div className="py-8">Cargando productos...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <div className="flex gap-2">
          <Link href="/admin/products/stock">
            <Button variant="outline">Gestionar stock</Button>
          </Link>
          <Link href="/admin/products/new">
            <Button>Nuevo producto</Button>
          </Link>
        </div>
      </div>
      <div className="mb-4">
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-3">Producto</th>
              <th className="text-left p-3">Categoría</th>
              <th className="text-right p-3">Precio</th>
              <th className="text-right p-3">Stock</th>
              <th className="text-right p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const price = typeof p.price === "string" ? parseFloat(p.price) : p.price;
              const stock = p.variants?.[0]?.stock ?? 0;
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3 font-medium">{p.name}</td>
                  <td className="p-3">{p.category?.name}</td>
                  <td className="p-3 text-right">${price.toFixed(2)}</td>
                  <td className="p-3 text-right">
                    <span
                      className={
                        stock <= 0
                          ? "text-red-600"
                          : stock < 5
                          ? "text-amber-600"
                          : "text-neutral-800"
                      }
                    >
                      {stock}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <Link href={`/admin/products/${p.id}`} className="text-primary hover:underline">
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data?.meta?.total !== undefined && (
        <p className="mt-4 text-sm text-neutral-500">{data.meta.total} productos</p>
      )}
    </div>
  );
}
