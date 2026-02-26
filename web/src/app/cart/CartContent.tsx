"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { useGetCartQuery } from "@/lib/apiSlice";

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

export function CartContent() {
  const { data: cart, isLoading } = useGetCartQuery();

  if (isLoading) {
    return <div className="py-12 text-center text-neutral-500">Cargando carrito...</div>;
  }

  const items = (cart?.items ?? []) as CartItemType[];
  const subtotal = items.reduce((acc: number, i: CartItemType) => {
    const p = typeof i.product.price === "string" ? parseFloat(i.product.price) : i.product.price;
    return acc + p * i.quantity;
  }, 0);
  const shipping = subtotal >= 99 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="bg-neutral-50 rounded-lg p-8 text-center">
        <p className="text-neutral-600 mb-4">Tu carrito está vacío</p>
        <Link href="/products">
          <Button>Continuar comprando</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white border rounded-lg p-4 divide-y">
          {items.map((item: CartItemType) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>
      </div>
      <div>
        <CartSummary subtotal={subtotal} shipping={shipping} total={total} />
        <Link href="/checkout" className="block mt-4">
          <Button className="w-full" size="lg">
            Proceder al pago
          </Button>
        </Link>
      </div>
    </div>
  );
}
