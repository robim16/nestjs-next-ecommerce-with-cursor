import Link from "next/link";

export function TopBar() {
  return (
    <div className="bg-primary-dark text-white text-sm py-2">
      <div className="container mx-auto px-4 flex justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <span>📞 +001234567890</span>
          <Link href="/" className="hover:underline">
            Hasta 50% Off en productos seleccionados | Comprar ahora
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span>Español</span>
          <span>Ubicación</span>
        </div>
      </div>
    </div>
  );
}
