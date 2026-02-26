"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/home/ProductGrid";
import { useGetCategoryQuery, useGetProductsQuery } from "@/lib/apiSlice";

export function CategoryPageContent({ slug }: { slug: string }) {
  const { data: category, isLoading: loadingCat, isError: errorCat } = useGetCategoryQuery(slug);
  const { data: productsData, isLoading: loadingProducts } = useGetProductsQuery({
    category: slug,
  });

  if (errorCat || (!loadingCat && !category)) notFound();
  if (!category) return <div className="py-12 text-center">Cargando...</div>;

  const cat = category as { name: string };
  const products = productsData?.data ?? [];

  return (
    <div className="container mx-auto px-4 py-8">
      <nav className="text-sm text-neutral-500 mb-4">
        <Link href="/" className="hover:text-primary">Inicio</Link>
        <span className="mx-2">/</span>
        <span>{cat.name}</span>
      </nav>
      <h1 className="text-3xl font-bold mb-6">{cat.name}</h1>
      {loadingProducts ? (
        <div className="py-12 text-center text-neutral-500">Cargando productos...</div>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
