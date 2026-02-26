"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/home/ProductGrid";
import { useGetProductsQuery } from "@/lib/apiSlice";
import { Input } from "@/components/ui/input";

export function ProductsPageContent() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [sort, setSort] = useState<string>(
    `${searchParams.get("sortBy") ?? "createdAt"}-${searchParams.get("sortOrder") ?? "desc"}`,
  );

  const { sortBy, sortOrder } = useMemo(() => {
    const [field, order] = sort.split("-");
    return {
      sortBy: field || "createdAt",
      sortOrder: (order === "asc" || order === "desc" ? order : "desc") as "asc" | "desc",
    };
  }, [sort]);

  const { data, isLoading } = useGetProductsQuery({
    limit: 24,
    search: search || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy,
    sortOrder,
  });

  const products = (data?.data ?? []) as Parameters<typeof ProductGrid>[0]["products"];

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Todos los productos</h1>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Buscar</label>
          <Input
            placeholder="Nombre o descripción"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 max-w-full"
          />
        </div>
        <div className="flex gap-2 items-center">
          <div>
            <label className="block text-sm font-medium mb-1">Precio mín.</label>
            <Input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-28"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Precio máx.</label>
            <Input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-28"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ordenar por</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border rounded-md px-2 py-1 text-sm"
          >
            <option value="createdAt-desc">Nuevos</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="reviews-desc">Más populares</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-neutral-500">Cargando productos...</div>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
