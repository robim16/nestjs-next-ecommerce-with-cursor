"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetCartQuery, useCreateOrderMutation } from "@/lib/apiSlice";

type CartItemType = {
  id: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
};

export function CheckoutForm() {
  const router = useRouter();
  const { data: cart } = useGetCartQuery();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
    email: "",
  });

  const items = cart?.items ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const order = await createOrder({
        items: (items as CartItemType[]).map((i) => ({
          productId: i.productId,
          variantId: i.variantId ?? undefined,
          quantity: i.quantity,
        })),
        shipping: {
          name: form.name,
          street: form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          phone: form.phone || undefined,
          email: form.email || undefined,
        },
        payment: { method: "cash" },
      }).unwrap();
      router.push(`/checkout/success?order=${order.orderNumber}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al crear el pedido");
    }
  }

  if (items.length === 0 && cart !== null) {
    return (
      <div className="bg-neutral-50 rounded-lg p-8 text-center">
        <p className="text-neutral-600 mb-4">Tu carrito está vacío</p>
        <Button onClick={() => router.push("/products")}>Ir a productos</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="font-semibold text-lg">Información de envío</h2>
      {error && (
        <div className="bg-red-50 text-red-700 text-sm p-3 rounded">{error}</div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">Nombre completo *</label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          placeholder="Tu nombre"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Dirección *</label>
        <Input
          value={form.street}
          onChange={(e) => setForm({ ...form, street: e.target.value })}
          required
          placeholder="Calle, número, colonia"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Ciudad *</label>
          <Input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Estado *</label>
          <Input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Código postal *</label>
        <Input
          value={form.zip}
          onChange={(e) => setForm({ ...form, zip: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Teléfono</label>
        <Input
          type="tel"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <Input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>
      <div className="pt-4">
        <p className="text-sm text-neutral-500 mb-2">Método de pago: Contrarrembolso</p>
        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? "Procesando..." : "Confirmar pedido"}
        </Button>
      </div>
    </form>
  );
}
