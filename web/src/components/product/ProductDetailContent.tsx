"use client";

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductActions } from "@/components/product/ProductActions";
import { useGetProductQuery } from "@/lib/apiSlice";

type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number | string;
  images: string[];
  category?: { name: string; slug: string };
  _count?: { reviews: number };
  variants?: { id: string; color: string | null }[];
};

export function ProductDetailContent({ slug }: { slug: string }) {
  const { data: product, isLoading, isError } = useGetProductQuery(slug);

  if (isError || (!isLoading && !product)) notFound();
  if (!product) return <div className="py-12 text-center">Cargando...</div>;

  const p = product as Product;
  const price = typeof p.price === "string" ? parseFloat(p.price) : p.price;
  const imageUrl = p.images?.[0]?.startsWith("http")
    ? p.images[0]
    : "/placeholder-product.svg";

  return (
    <div className="container mx-auto px-4 py-8">
      <nav className="text-sm text-neutral-500 mb-6">
        <Link href="/" className="hover:text-primary">Inicio</Link>
        <span className="mx-2">/</span>
        <Link href={`/categories/${p.category?.slug}`} className="hover:text-primary">
          {p.category?.name}
        </Link>
        <span className="mx-2">/</span>
        <span>{p.name}</span>
      </nav>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-neutral-100 rounded-lg overflow-hidden relative">
          <Image
            src={imageUrl}
            alt={p.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-2">{p.name}</h1>
          <div className="flex items-center gap-1 text-amber-500 mb-4">
            ★★★★★ ({p._count?.reviews ?? 0} reseñas)
          </div>
          <p className="text-2xl font-bold text-primary mb-4">${price.toFixed(2)}</p>
          <ProductActions product={p} />
          <p className="text-neutral-600 text-sm">Envío gratis en pedidos +$99</p>
        </div>
      </div>
    </div>
  );
}
