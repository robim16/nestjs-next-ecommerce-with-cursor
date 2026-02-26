"use client";

import Link from "next/link";
import { Monitor, Keyboard, Mouse, Laptop } from "lucide-react";
import { useGetCategoriesQuery } from "@/lib/apiSlice";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  pcs: Laptop,
  teclados: Keyboard,
  mouse: Mouse,
  monitores: Monitor,
};

export function CategoriesListContent() {
  const { data: categories, isLoading } = useGetCategoriesQuery();

  if (isLoading) return <div className="py-12 text-center text-neutral-500">Cargando...</div>;

  const list = (categories ?? []) as { id: string; name: string; slug: string; _count?: { products: number } }[];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Categorías</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {list.map((cat) => {
          const Icon = icons[cat.slug] || Monitor;
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="border rounded-lg p-8 hover:border-primary hover:bg-primary/5 transition-colors text-center"
            >
              <Icon className="h-16 w-16 mx-auto mb-4 text-primary" />
              <p className="font-semibold text-lg">{cat.name}</p>
              <p className="text-sm text-neutral-500 mt-1">
                {cat._count?.products ?? 0} productos
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
