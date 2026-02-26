"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number | string;
  images: string[];
  category?: { name: string };
  _count?: { reviews: number };
};

export function ProductCard({ product }: { product: Product }) {
  const price = typeof product.price === "string" ? parseFloat(product.price) : product.price;
  const imageUrl = product.images?.[0]?.startsWith("http")
    ? product.images[0]
    : "/placeholder-product.svg";

  return (
    <Card className="group overflow-hidden">
      <Link href={`/products/${product.slug}`}>
        <div className="aspect-square bg-neutral-100 relative">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <button
            className="absolute top-2 right-2 p-2 rounded-full bg-white/90 hover:bg-white shadow"
            onClick={(e) => e.preventDefault()}
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold hover:text-primary">{product.name}</h3>
        </Link>
        {product.description && (
          <p className="text-sm text-neutral-500 truncate mt-1">
            {product.description}
          </p>
        )}
        <div className="flex items-center gap-1 mt-2 text-amber-500 text-sm">
          ★★★★★ ({product._count?.reviews ?? 0})
        </div>
        <p className="font-bold text-lg mt-2">${price.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <AddToCartButton productId={product.id} className="w-full" variant="outline">
          Añadir al carrito
        </AddToCartButton>
      </CardFooter>
    </Card>
  );
}
