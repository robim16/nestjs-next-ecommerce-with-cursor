import Link from "next/link";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="md:w-56 shrink-0">
          <nav className="space-y-1">
            <Link href="/account" className="block py-2 text-neutral-600 hover:text-primary">
              Mi perfil
            </Link>
            <Link href="/account/orders" className="block py-2 text-neutral-600 hover:text-primary">
              Mis pedidos
            </Link>
            <Link href="/account/addresses" className="block py-2 text-neutral-600 hover:text-primary">
              Direcciones
            </Link>
          </nav>
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
