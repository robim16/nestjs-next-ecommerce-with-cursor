"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/lib/apiSlice";

export default function AccountPage() {
  const router = useRouter();
  const { data: user, isLoading, isError } = useGetProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [form, setForm] = useState({ name: "", lastName: "", phone: "" });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        lastName: user.lastName ?? "",
        phone: user.phone ?? "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (isError) router.push("/login");
  }, [isError, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfile(form).unwrap();
    } catch {
      // Error handling
    }
  }

  if (isLoading) return <div className="py-8">Cargando...</div>;
  if (!user) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mi perfil</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <Input value={user.email} disabled className="bg-neutral-100" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Apellido</label>
            <Input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Teléfono</label>
          <Input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
      </form>
    </div>
  );
}
