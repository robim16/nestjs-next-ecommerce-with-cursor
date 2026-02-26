"use client";

import Image from "next/image";
import Link from "next/link";
import { useGetCartQuery } from "@/lib/apiSlice";

type CartItemType = {
  id: string;
  productId: string;
  quantity: number;
  product: {
    name: string;
    slug: string;
    price: string | number;
    images: string[];
  };
};

export function CheckoutSummary() {
  const { data: cart } = useGetCartQuery();
  const items = (cart?.items ?? []) as CartItemType[];
  const subtotal = items.reduce((acc, i) => {
    const p = typeof i.product.price === "string" ? parseFloat(i.product.price) : i.product.price;
    return acc + p * i.quantity;
  }, 0);
  const shipping = subtotal >= 99 ? 0 : 9.99;
  const total = subtotal + shipping;

  const imageUrl = (img: string) =>
    img?.startsWith("http") ? img : "/placeholder-product.svg";

  return (
    <div className="bg-neutral-50 rounded-lg p-6 h-fit">
      <h2 className="font-semibold text-lg mb-4">Resumen del pedido</h2>
      <div className="space-y-4 mb-6">
        {items.map((item) => {
          const p = typeof item.product.price === "string" ? parseFloat(item.product.price) : item.product.price;
          return (
            <div key={item.id} className="flex gap-3">
              <div className="w-16 h-16 bg-white rounded relative shrink-0">
                <Image
                  src={imageUrl(item.product.images?.[0])}
                  alt={item.product.name}
                  fill
                  className="object-cover rounded"
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.product.slug}`} className="font-medium hover:text-primary text-sm">
                  {item.product.name}
                </Link>
                <p className="text-sm text-neutral-500">
                  {item.quantity} × ${p.toFixed(2)}
                </p>
              </div>
              <p className="font-medium">${(p * item.quantity).toFixed(2)}</p>
            </div>
          );
        })}
      </div>
      <div className="space-y-2 text-sm border-t pt-4">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Envío</span>
          <span>{shipping === 0 ? "Gratis" : `$${shipping.toFixed(2)}`}</span>
        </div>
        <div className="flex justify-between font-bold text-base pt-2">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
