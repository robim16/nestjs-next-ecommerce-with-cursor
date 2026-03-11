"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGetAddressesQuery,
  useCreateAddressMutation,
  useDeleteAddressMutation,
} from "@/lib/apiSlice";

type Address = {
  id: string;
  label?: string | null;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone?: string | null;
  isDefault: boolean;
};

const addressSchema = z.object({
  label: z.string().optional(),
  street: z
    .string()
    .min(3, "La calle debe tener al menos 3 caracteres"),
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
});

type AddressForm = z.infer<typeof addressSchema>;

export default function AddressesPage() {
  const router = useRouter();
  const { data: addressesData, isLoading, isError } = useGetAddressesQuery();
  const [createAddress] = useCreateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddressForm>({
    label: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof AddressForm, string>>>(
    {}
  );

  useEffect(() => {
    if (isError) router.push("/login");
  }, [isError, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const parsed = addressSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof AddressForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path[0] as keyof AddressForm | undefined;
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    await createAddress(parsed.data).unwrap();
    setForm({ label: "", street: "", city: "", state: "", zip: "", phone: "" });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (confirm("¿Eliminar esta dirección?")) {
      await deleteAddress(id).unwrap();
    }
  }

  const addresses = (addressesData ?? []) as Address[];

  if (isLoading) return <div className="py-8">Cargando...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mis direcciones</h1>
      <div className="space-y-4 mb-6">
        {addressesData && (addressesData as Address[]).map((addr) => (
          <div key={addr.id} className="border rounded-lg p-4 flex justify-between">
            <div>
              {addr.label && <p className="font-medium">{addr.label}</p>}
              <p>{addr.street}</p>
              <p>
                {addr.city}, {addr.state} {addr.zip}
              </p>
              {addr.phone && <p className="text-sm text-neutral-500">{addr.phone}</p>}
              {addr.isDefault && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded mt-2 inline-block">
                  Predeterminada
                </span>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleDelete(addr.id)}>
              Eliminar
            </Button>
          </div>
        ))}
      </div>
      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 max-w-md border rounded-lg p-4"
        >
          <div>
            <Input
              placeholder="Etiqueta (Casa, Trabajo...)"
              value={form.label ?? ""}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
            {errors.label && (
              <p className="mt-1 text-xs text-red-600">{errors.label}</p>
            )}
          </div>
          <div>
            <Input
              placeholder="Calle *"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
            />
            {errors.street && (
              <p className="mt-1 text-xs text-red-600">{errors.street}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                placeholder="Ciudad *"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city}</p>
              )}
            </div>
            <div>
              <Input
                placeholder="Estado *"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              {errors.state && (
                <p className="mt-1 text-xs text-red-600">{errors.state}</p>
              )}
            </div>
          </div>
          <div>
            <Input
              placeholder="Código postal *"
              value={form.zip}
              onChange={(e) => setForm({ ...form, zip: e.target.value })}
            />
            {errors.zip && (
              <p className="mt-1 text-xs text-red-600">{errors.zip}</p>
            )}
          </div>
          <div>
            <Input
              placeholder="Teléfono"
              value={form.phone ?? ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="submit">Guardar</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setErrors({});
              }}
            >
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => setShowForm(true)}>Añadir dirección</Button>
      )}
    </div>
  );
}