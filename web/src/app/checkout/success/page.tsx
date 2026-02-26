"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order");

  return (
    <div className="container mx-auto px-4 py-16 text-center max-w-md">
      <CheckCircle className="h-20 w-20 text-primary mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-2">¡Pedido realizado!</h1>
      {orderNumber && (
        <p className="text-neutral-600 mb-6">
          Número de pedido: <strong>{orderNumber}</strong>
        </p>
      )}
      <p className="text-neutral-600 mb-8">
        Recibirás un correo de confirmación con los detalles de tu pedido.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/products">
          <Button>Seguir comprando</Button>
        </Link>
        <Link href="/">
          <Button variant="outline">Volver al inicio</Button>
        </Link>
      </div>
    </div>
  );
}
