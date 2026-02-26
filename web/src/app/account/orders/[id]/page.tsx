"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useGetOrderQuery } from "@/lib/apiSlice";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    price: string | number;
    product?: { name: string; slug: string; images: string[] };
  }[];
  shipment?: {
    status: string;
    trackingNumber?: string;
    carrier?: string;
    events: { status: string; description?: string; createdAt: string }[];
  };
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: order, isLoading, isError } = useGetOrderQuery(params.id as string);

  useEffect(() => {
    if (isError) router.push("/login");
  }, [isError, router]);

  if (isLoading) return <div className="py-8">Cargando...</div>;
  if (!order) return null;

  const orderData = order as Order;
  const total = typeof orderData.total === "string" ? parseFloat(orderData.total) : orderData.total;
  const statusLabels: Record<string, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmado",
    PROCESSING: "Procesando",
    SHIPPED: "Enviado",
    DELIVERED: "Entregado",
    CANCELLED: "Cancelado",
  };
  const shippingLabels: Record<string, string> = {
    PENDING: "Pendiente de envío",
    PICKED_UP: "Recogido",
    IN_TRANSIT: "En tránsito",
    OUT_FOR_DELIVERY: "En reparto",
    DELIVERED: "Entregado",
  };

  return (
    <div>
      <Link href="/account/orders" className="text-primary hover:underline text-sm mb-4 inline-block">
        ← Volver a pedidos
      </Link>
      <h1 className="text-2xl font-bold mb-6">Pedido {orderData.orderNumber}</h1>
      <p className="text-neutral-600 mb-6">
        {new Date(orderData.createdAt).toLocaleDateString("es")} ·{" "}
        {statusLabels[orderData.status] ?? orderData.status}
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-semibold mb-4">Productos</h2>
          <div className="space-y-4">
            {orderData.items.map((item) => {
              const price = typeof item.price === "string" ? parseFloat(item.price) : item.price;
              const img = item.product?.images?.[0];
              return (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 bg-neutral-100 rounded relative shrink-0">
                    {img?.startsWith("http") ? (
                      <Image src={img} alt="" fill className="object-cover rounded" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <Link href={`/products/${item.product?.slug}`} className="font-medium hover:text-primary">
                      {item.product?.name ?? "Producto"}
                    </Link>
                    <p className="text-sm text-neutral-500">
                      {item.quantity} × ${price.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-medium">${(price * item.quantity).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
          <p className="font-bold text-lg mt-4">Total: ${total.toFixed(2)}</p>
        </div>

        {orderData.shipment && (
          <div>
            <h2 className="font-semibold mb-4">Seguimiento</h2>
            <div className="bg-neutral-50 rounded-lg p-4">
              <p className="text-sm text-neutral-600">
                {shippingLabels[orderData.shipment.status] ?? orderData.shipment.status}
              </p>
              {orderData.shipment.trackingNumber && (
                <p className="mt-2 font-mono text-sm">
                  {orderData.shipment.carrier && `${orderData.shipment.carrier}: `}
                  {orderData.shipment.trackingNumber}
                </p>
              )}
              {orderData.shipment.events?.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm">
                  {orderData.shipment.events.map((ev, i) => (
                    <li key={i}>
                      {new Date(ev.createdAt).toLocaleString("es")} — {ev.description ?? ev.status}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
