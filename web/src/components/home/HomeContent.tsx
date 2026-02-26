"use client";

import { useState } from "react";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { PopularCategories } from "@/components/home/PopularCategories";
import { ProductGrid } from "@/components/home/ProductGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetProductsQuery, useGetCategoriesQuery } from "@/lib/apiSlice";

export function HomeContent() {
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"createdAt-desc" | "price-asc" | "price-desc" | "reviews-desc">("createdAt-desc");

  const [sortBy, sortOrder] = (() => {
    if (sort === "price-asc") return ["price", "asc"] as const;
    if (sort === "price-desc") return ["price", "desc"] as const;
    if (sort === "reviews-desc") return ["reviews", "desc"] as const;
    return ["createdAt", "desc"] as const;
  })();

  const { data: productsData } = useGetProductsQuery({
    limit: 8,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy,
    sortOrder,
  });
  const { data: categories } = useGetCategoriesQuery();

  const products = (productsData?.data ?? []) as Parameters<typeof ProductGrid>[0]["products"];
  const categoriesList = (categories ?? []) as {
    id: string;
    name: string;
    slug: string;
    _count?: { products: number };
  }[];

  return (
    <div>
      <Hero />
      <PopularCategories categories={categoriesList} />
      <section className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-4 gap-4 flex-wrap">
          <h2 className="text-2xl font-bold">Productos de computación para ti</h2>
          <div className="flex items-center gap-3 flex-wrap text-sm">
            <div className="flex items-center gap-1">
              <span className="text-neutral-600">Precio:</span>
              <Input
                type="number"
                placeholder="Mín"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-20"
              />
              <span className="mx-1">-</span>
              <Input
                type="number"
                placeholder="Máx"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-20"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-neutral-600">Ordenar por:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="border rounded-md px-2 py-1 text-sm"
              >
                <option value="createdAt-desc">Nuevos</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="reviews-desc">Más populares</option>
              </select>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products">Ver todos</Link>
            </Button>
          </div>
        </div>
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
