import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="bg-primary/10">
      <div className="container mx-auto px-4 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-xl">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-4">
            Hasta 50% Off en productos seleccionados
          </h1>
          <p className="text-neutral-600 mb-6">
            Encuentra los mejores PCs, teclados, mouse y monitores para tu setup.
          </p>
          <Button size="lg" asChild>
            <Link href="/products">Comprar ahora</Link>
          </Button>
        </div>
        <div className="w-full md:w-1/2 max-w-md aspect-square bg-neutral-200 rounded-lg flex items-center justify-center">
          <span className="text-6xl">💻</span>
        </div>
      </div>
    </section>
  );
}
