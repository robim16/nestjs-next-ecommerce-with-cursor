"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  useAdminGetProductQuery,
  useAdminGetCategoriesQuery,
  useAdminUpdateProductMutation,
} from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminUploadImages } from "@/lib/api";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { data: product } = useAdminGetProductQuery(id);
  const { data: categoriesData } = useAdminGetCategoriesQuery();
  const [updateProduct, { isLoading }] = useAdminUpdateProductMutation();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
  });
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);

  const categories = (categoriesData ?? []) as { id: string; name: string }[];

  useEffect(() => {
    if (product) {
      const p = product as {
        name: string;
        slug: string;
        description?: string;
        price: number | string;
        categoryId: string;
        variants?: { stock: number }[];
      };
      setForm({
        name: p.name,
        slug: p.slug,
        description: p.description ?? "",
        price: String(p.price),
        stock: p.variants?.[0]?.stock != null ? String(p.variants[0].stock) : "",
        categoryId: p.categoryId,
      });
    }
  }, [product]);

  function slugify(s: string) {
    return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      let images: string[] | undefined;
      if (imageFiles && imageFiles.length > 0) {
        images = await adminUploadImages(imageFiles);
      }

      await updateProduct({
        id,
        data: {
          name: form.name,
          slug: form.slug,
          description: form.description || undefined,
          price: parseFloat(form.price),
          categoryId: form.categoryId,
          stock: form.stock ? parseInt(form.stock, 10) : undefined,
          images,
        },
      }).unwrap();
      router.push("/admin/products");
    } catch {
      // Error handling
    }
  }

  if (!product) return <div className="py-8">Cargando...</div>;

  return (
    <div>
      <Link href="/admin/products" className="text-primary hover:underline text-sm mb-4 inline-block">
        ← Volver a productos
      </Link>
      <h1 className="text-2xl font-bold mb-6">Editar producto</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre *</label>
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Slug *</label>
          <Input
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full border rounded-md p-2 min-h-[80px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Imágenes</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImageFiles(e.target.files)}
            className="block w-full text-sm text-neutral-700 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-neutral-100 file:text-neutral-700 hover:file:bg-neutral-200"
          />
          <p className="mt-1 text-xs text-neutral-500">
            Las nuevas imágenes reemplazarán a las actuales cuando se integre la subida a Cloudinary.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Precio *</label>
            <Input
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock</label>
            <Input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            required
            className="w-full border rounded-md p-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Guardando..." : "Guardar"}
          </Button>
          <Link href="/admin/products">
            <Button type="button" variant="outline">
              Cancelar
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
