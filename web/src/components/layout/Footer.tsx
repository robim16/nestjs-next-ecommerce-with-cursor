import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-neutral-50 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold text-lg mb-4">Tech Nova</h3>
            <p className="text-neutral-600 text-sm">
              Productos de computación: PCs, teclados, mouse, monitores y más.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Categorías</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li><Link href="/categories/pcs" className="hover:text-primary">PCs</Link></li>
              <li><Link href="/categories/teclados" className="hover:text-primary">Teclados</Link></li>
              <li><Link href="/categories/mouse" className="hover:text-primary">Mouse</Link></li>
              <li><Link href="/categories/monitores" className="hover:text-primary">Monitores</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Ayuda</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li><Link href="/" className="hover:text-primary">Envíos</Link></li>
              <li><Link href="/" className="hover:text-primary">Devoluciones</Link></li>
              <li><Link href="/account" className="hover:text-primary">Mi cuenta</Link></li>
            <li><Link href="/" className="hover:text-primary">Contacto</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Contacto</h3>
            <p className="text-sm text-neutral-600">+001234567890</p>
            <p className="text-sm text-neutral-600">info@technova.com</p>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center text-sm text-neutral-500">
          © {new Date().getFullYear()} Tech Nova. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
