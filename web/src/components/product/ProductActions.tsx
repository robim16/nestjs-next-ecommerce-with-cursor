"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { useAddToCartMutation } from "@/lib/apiSlice";

type Product = {
  id: string;
  name: string;
  slug: string;
  variants?: { id: string; color: string | null }[];
};

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const [addToCart, { isLoading }] = useAddToCartMutation();
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0]?.id
  );

  async function handleBuyNow() {
    try {
      await addToCart({ productId: product.id, quantity: 1, variantId: selectedVariant }).unwrap();
      router.push("/checkout");
    } catch {
      // Could add toast
    }
  }

  return (
    <div className="mb-4">
      {product.variants && product.variants.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium mb-2">Color:</p>
          <div className="flex gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(v.id)}
                className={`w-8 h-8 rounded-full border-2 ${
                  selectedVariant === v.id ? "border-primary" : "border-neutral-300"
                } hover:border-primary`}
                title={v.color || "Default"}
              />
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-4">
      <Button size="lg" onClick={handleBuyNow} disabled={isLoading}>
        Comprar ahora
      </Button>
      <AddToCartButton
        productId={product.id}
        variantId={selectedVariant}
        quantity={1}
        variant="outline"
        className="flex-1"
      >
        Añadir al carrito
      </AddToCartButton>
      </div>
    </div>
  );
}
