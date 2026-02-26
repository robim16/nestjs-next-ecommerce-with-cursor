import { ProductCard } from "@/components/product/ProductCard";

type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number | string;
  images: string[];
  category?: { name: string };
  _count?: { reviews: number };
};

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <div className="text-center py-12 text-neutral-500">
        No hay productos disponibles. Asegúrate de que la API esté ejecutándose.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
