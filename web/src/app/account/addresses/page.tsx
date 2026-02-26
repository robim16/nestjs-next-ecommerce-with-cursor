"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function AddressesPage() {
  const router = useRouter();
  const { data: addressesData, isLoading, isError } = useGetAddressesQuery();
  const [createAddress] = useCreateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
  });

  useEffect(() => {
    if (isError) router.push("/login");
  }, [isError, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createAddress(form).unwrap();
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
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md border rounded-lg p-4">
          <Input
            placeholder="Etiqueta (Casa, Trabajo...)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
          <Input
            placeholder="Calle *"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="Ciudad *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
            <Input
              placeholder="Estado *"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              required
            />
          </div>
          <Input
            placeholder="Código postal *"
            value={form.zip}
            onChange={(e) => setForm({ ...form, zip: e.target.value })}
            required
          />
          <Input
            placeholder="Teléfono"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <div className="flex gap-2">
            <Button type="submit">Guardar</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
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
