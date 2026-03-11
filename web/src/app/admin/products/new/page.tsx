"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminCreateProductMutation, useAdminGetCategoriesQuery } from "@/lib/apiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminUploadImages } from "@/lib/api";

export default function NewProductPage() {
  const router = useRouter();
  const { data: categoriesData } = useAdminGetCategoriesQuery();
  const [createProduct, { isLoading }] = useAdminCreateProductMutation();
  const categories = (categoriesData ?? []) as { id: string; name: string }[];
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
  });
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  function slugify(s: string) {
    return s
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  }

  function handleNameChange(name: string) {
    setForm((f) => ({ ...f, name, slug: slugify(name) }));
  }

  function handleImagesChange(files: FileList | null) {
    setImageFiles(files);
    if (!files || files.length === 0) {
      setPreviewUrls([]);
      return;
    }
    const urls = Array.from(files).map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      let images: string[] | undefined;
      if (imageFiles && imageFiles.length > 0) {
        images = await adminUploadImages(imageFiles);
      }

      await createProduct({
        name: form.name,
        slug: form.slug,
        description: form.description || undefined,
        price: parseFloat(form.price),
        categoryId: form.categoryId,
        stock: form.stock ? parseInt(form.stock, 10) : undefined,
        images,
      }).unwrap();
      router.push("/admin/products");
    } catch {
      // Error handling
    }
  }

  return (
    <div>
      <Link href="/admin/products" className="text-primary hover:underline text-sm mb-4 inline-block">
        ← Volver a productos
      </Link>
      <h1 className="text-2xl font-bold mb-6">Nuevo producto</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre *</label>
            <Input
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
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
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full border rounded-md p-2 min-h-[80px]"
          />
        </div>
        <div className="grid md:grid-cols-[2fr,3fr] gap-6 items-start">
          <div>
            <label className="block text-sm font-medium mb-1">Imágenes</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleImagesChange(e.target.files)}
              className="block w-full text-sm text-neutral-700 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-neutral-100 file:text-neutral-700 hover:file:bg-neutral-200"
            />
            <p className="mt-1 text-xs text-neutral-500">
              Puedes seleccionar varias imágenes a la vez.
            </p>
          </div>
          {previewUrls.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Previsualización</p>
              <div className="grid grid-cols-3 gap-2">
                {previewUrls.map((url) => (
                  <div
                    key={url}
                    className="relative aspect-square rounded-md overflow-hidden bg-neutral-100"
                  >
                    <img
                      src={url}
                      alt="Imagen de producto"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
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
            <label className="block text-sm font-medium mb-1">Stock inicial</label>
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
            <option value="">Seleccionar...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Creando..." : "Crear"}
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
