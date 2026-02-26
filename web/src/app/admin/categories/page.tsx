"use client";

import { useState } from "react";
import {
  useAdminGetCategoriesQuery,
  useAdminCreateCategoryMutation,
  useAdminDeleteCategoryMutation,
} from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Category = {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
};

export default function AdminCategoriesPage() {
  const { data: categoriesData, isLoading } = useAdminGetCategoriesQuery();
  const [createCategory] = useAdminCreateCategoryMutation();
  const [deleteCategory] = useAdminDeleteCategoryMutation();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "" });

  const categories = (categoriesData ?? []) as Category[];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createCategory({ name: form.name, slug: form.slug }).unwrap();
    setForm({ name: "", slug: "" });
    setShowForm(false);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar "${name}"?`)) return;
    await deleteCategory(id).unwrap();
  }

  function slugify(s: string) {
    return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }

  if (isLoading) return <div className="py-8">Cargando...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Categorías</h1>
        <Button onClick={() => setShowForm(true)}>Nueva categoría</Button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg max-w-md space-y-4">
          <Input
            placeholder="Nombre"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
            required
          />
          <Input
            placeholder="Slug"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            required
          />
          <div className="flex gap-2">
            <Button type="submit">Crear</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-3">Nombre</th>
              <th className="text-left p-3">Slug</th>
              <th className="text-right p-3">Productos</th>
              <th className="text-right p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.slug}</td>
                <td className="p-3 text-right">{c._count?.products ?? 0}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleDelete(c.id, c.name)}
                    className="text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
