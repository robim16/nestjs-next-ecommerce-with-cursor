"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetCartQuery, useCreateOrderMutation } from "@/lib/apiSlice";

type CartItemType = {
  id: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
};

const checkoutSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres"),
  street: z
    .string()
    .min(5, "La dirección debe tener al menos 5 caracteres"),
  city: z
    .string()
    .min(2, "La ciudad debe tener al menos 2 caracteres"),
  state: z
    .string()
    .min(2, "El estado debe tener al menos 2 caracteres"),
  zip: z
    .string()
    .min(3, "El código postal debe tener al menos 3 caracteres"),
  phone: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || val.length >= 7,
      "El teléfono debe tener al menos 7 dígitos"
    ),
  email: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || /\S+@\S+\.\S+/.test(val),
      "Ingresa un email válido"
    ),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const { data: cart } = useGetCartQuery();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [error, setError] = useState("");
  const [form, setForm] = useState<CheckoutFormValues>({
    name: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
    email: "",
  });
  const [fieldErrors, setFieldErrors] = useState
    Partial<Record<keyof CheckoutFormValues, string>>
  >({});

  const items = cart?.items ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      const errors: Partial<Record<keyof CheckoutFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path[0] as keyof CheckoutFormValues | undefined;
        if (path && !errors[path]) {
          errors[path] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    try {
      const order = await createOrder({
        items: (items as CartItemType[]).map((i) => ({
          productId: i.productId,
          variantId: i.variantId ?? undefined,
          quantity: i.quantity,
        })),
        shipping: {
          name: parsed.data.name,
          street: parsed.data.street,
          city: parsed.data.city,
          state: parsed.data.state,
          zip: parsed.data.zip,
          phone: parsed.data.phone || undefined,
          email: parsed.data.email || undefined,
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
          placeholder="Tu nombre"
        />
        {fieldErrors.name && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Dirección *</label>
        <Input
          value={form.street}
          onChange={(e) => setForm({ ...form, street: e.target.value })}
          placeholder="Calle, número, colonia"
        />
        {fieldErrors.street && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.street}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Ciudad *</label>
          <Input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          {fieldErrors.city && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.city}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Estado *</label>
          <Input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
          {fieldErrors.state && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.state}</p>
          )}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Código postal *</label>
        <Input
          value={form.zip}
          onChange={(e) => setForm({ ...form, zip: e.target.value })}
        />
        {fieldErrors.zip && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.zip}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Teléfono</label>
        <Input
          type="tel"
          value={form.phone ?? ""}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        {fieldErrors.phone && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <Input
          type="email"
          value={form.email ?? ""}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        {fieldErrors.email && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
        )}
      </div>
      <div className="pt-4">
        <p className="text-sm text-neutral-500 mb-2">
          Método de pago: Contrarrembolso
        </p>
        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? "Procesando..." : "Confirmar pedido"}
        </Button>
      </div>
    </form>
  );
}