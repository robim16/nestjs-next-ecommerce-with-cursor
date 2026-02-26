"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRemoveFromCartMutation, useUpdateCartQuantityMutation } from "@/lib/apiSlice";

type CartItemType = {
  id: string;
  productId: string;
  quantity: number;
  variantId?: string | null;
  product: {
    id: string;
    name: string;
    slug: string;
    price: string | number;
    images: string[];
  };
};

export function CartItem({ item }: { item: CartItemType }) {
  const [removeFromCart] = useRemoveFromCartMutation();
  const [updateQuantity] = useUpdateCartQuantityMutation();
  const price = typeof item.product.price === "string" ? parseFloat(item.product.price) : item.product.price;
  const imageUrl = item.product.images?.[0]?.startsWith("http")
    ? item.product.images[0]
    : "/placeholder-product.svg";

  async function handleRemove() {
    await removeFromCart(item.id).unwrap();
  }

  async function handleQuantityChange(newQty: number) {
    if (newQty < 1) return;
    await updateQuantity({ itemId: item.id, quantity: newQty }).unwrap();
  }

  return (
    <div className="flex gap-4 py-4 border-b last:border-0">
      <Link href={`/products/${item.product.slug}`} className="shrink-0">
        <div className="w-24 h-24 bg-neutral-100 rounded relative overflow-hidden">
          <Image
            src={imageUrl}
            alt={item.product.name}
            fill
            className="object-cover"
          />
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/products/${item.product.slug}`} className="font-medium hover:text-primary">
          {item.product.name}
        </Link>
        <p className="text-lg font-bold text-primary mt-1">${(price * item.quantity).toFixed(2)}</p>
        <p className="text-sm text-neutral-500">${price.toFixed(2)} c/u</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex border rounded">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100"
          >
            −
          </button>
          <span className="w-8 h-8 flex items-center justify-center text-sm">{item.quantity}</span>
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100"
          >
            +
          </button>
        </div>
        <Button variant="ghost" size="icon" onClick={handleRemove}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </div>
    </div>
  );
}
