"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  useGetOrderQuery,
  useAdminUpdateOrderStatusMutation,
  useAdminCreateShipmentMutation,
} from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  createdAt: string;
  items: { id: string; quantity: number; price: string | number; product?: { name: string } }[];
  shipment?: { id: string; trackingNumber?: string; carrier?: string; status: string } | null;
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: order, isLoading } = useGetOrderQuery(params.id as string);
  const [updateStatus] = useAdminUpdateOrderStatusMutation();
  const [createShipment, { isLoading: creatingShipment }] = useAdminCreateShipmentMutation();
  const [shipForm, setShipForm] = useState({ carrier: "", trackingNumber: "" });

  async function handleStatusChange(status: string) {
    if (!order) return;
    await updateStatus({ orderId: (order as Order).id, status }).unwrap();
  }

  async function handleCreateShipment(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    await createShipment({
      orderId: (order as Order).id,
      carrier: shipForm.carrier,
      trackingNumber: shipForm.trackingNumber,
    }).unwrap();
    router.refresh();
    setShipForm({ carrier: "", trackingNumber: "" });
  }

  if (isLoading) return <div className="py-8">Cargando...</div>;
  if (!order) return <div className="py-8 text-red-600">Pedido no encontrado</div>;

  const orderData = order as Order;
  const total = typeof orderData.total === "string" ? parseFloat(orderData.total) : orderData.total;

  return (
    <div>
      <Link href="/admin/orders" className="text-primary hover:underline text-sm mb-4 inline-block">
        ← Volver a pedidos
      </Link>
      <h1 className="text-2xl font-bold mb-6">Pedido {orderData.orderNumber}</h1>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-1">Estado</label>
          <select
            value={orderData.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="PENDING">Pendiente</option>
            <option value="CONFIRMED">Confirmado</option>
            <option value="PROCESSING">Procesando</option>
            <option value="SHIPPED">Enviado</option>
            <option value="DELIVERED">Entregado</option>
            <option value="CANCELLED">Cancelado</option>
          </select>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Productos</h2>
          <ul className="border rounded-lg divide-y">
            {orderData.items.map((item) => {
              const p = typeof item.price === "string" ? parseFloat(item.price) : item.price;
              return (
                <li key={item.id} className="p-3 flex justify-between">
                  <span>{item.product?.name} × {item.quantity}</span>
                  <span>${(p * item.quantity).toFixed(2)}</span>
                </li>
              );
            })}
          </ul>
          <p className="font-bold mt-2">Total: ${total.toFixed(2)}</p>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Envío</h2>
          {orderData.shipment ? (
            <p className="text-neutral-600">
              {orderData.shipment.carrier} — {orderData.shipment.trackingNumber}
            </p>
          ) : (
            <form onSubmit={handleCreateShipment} className="flex gap-2 max-w-md">
              <Input
                placeholder="Transportista"
                value={shipForm.carrier}
                onChange={(e) => setShipForm((f) => ({ ...f, carrier: e.target.value }))}
              />
              <Input
                placeholder="Nº seguimiento"
                value={shipForm.trackingNumber}
                onChange={(e) => setShipForm((f) => ({ ...f, trackingNumber: e.target.value }))}
              />
              <Button type="submit" disabled={creatingShipment || !order}>
                Crear envío
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
