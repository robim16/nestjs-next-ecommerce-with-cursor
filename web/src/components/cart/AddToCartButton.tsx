"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAddToCartMutation } from "@/lib/apiSlice";

type Props = {
  productId: string;
  variantId?: string;
  quantity?: number;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  className?: string;
  children?: React.ReactNode;
};

export function AddToCartButton({
  productId,
  variantId,
  quantity = 1,
  variant,
  className,
  children,
}: Props) {
  const router = useRouter();
  const [addToCart, { isLoading }] = useAddToCartMutation();

  async function handleClick() {
    try {
      await addToCart({ productId, quantity, variantId }).unwrap();
      router.refresh();
    } catch {
      // Could add toast
    }
  }

  return (
    <Button onClick={handleClick} disabled={isLoading} variant={variant} className={className}>
      {isLoading ? "Añadiendo..." : children ?? "Añadir al carrito"}
    </Button>
  );
}
