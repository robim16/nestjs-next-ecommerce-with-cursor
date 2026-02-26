import Link from "next/link";
import { Monitor, Keyboard, Mouse, Laptop } from "lucide-react";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  pcs: Laptop,
  teclados: Keyboard,
  mouse: Mouse,
  monitores: Monitor,
};

type Category = {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
};

export function PopularCategories({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  return (
    <section className="container mx-auto px-4 py-12">
      <h2 className="text-2xl font-bold mb-6">Categorías populares</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {categories.map((cat) => {
          const Icon = icons[cat.slug] || Monitor;
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="border rounded-lg p-6 hover:border-primary hover:bg-primary/5 transition-colors text-center"
            >
              <Icon className="h-12 w-12 mx-auto mb-2 text-primary" />
              <p className="font-medium">{cat.name}</p>
              <p className="text-sm text-neutral-500">
                {cat._count?.products ?? 0} productos
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
