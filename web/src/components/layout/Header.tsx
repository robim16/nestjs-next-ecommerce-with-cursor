"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, User, ShoppingCart, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetProfileQuery } from "@/lib/apiSlice";

export function Header() {
  const router = useRouter();
  const { data: user } = useGetProfileQuery(undefined, {
    skip: typeof window === "undefined",
  });

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl">
            <ShoppingCart className="h-6 w-6" />
            Tech Nova
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/categories" className="text-neutral-600 hover:text-primary transition-colors">
              Categorías
            </Link>
            <Link
              href="/products?sortBy=price&sortOrder=asc"
              className="text-neutral-600 hover:text-primary transition-colors"
            >
              Ofertas
            </Link>
            <Link
              href="/products?sortBy=createdAt&sortOrder=desc"
              className="text-neutral-600 hover:text-primary transition-colors"
            >
              Nuevos
            </Link>
            <Link href="/shipping" className="text-neutral-600 hover:text-primary transition-colors">
              Envío
            </Link>
          </nav>
          <div className="flex-1 max-w-xl mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input
                placeholder="Buscar productos..."
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button variant="ghost" size="icon" asChild>
                <Link href="/admin" title="Admin">
                  <Shield className="h-5 w-5" />
                </Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" asChild>
              <Link href="/account">
                <User className="h-5 w-5" />
              </Link>
            </Button>
            {user && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("token");
                  }
                  router.push("/login");
                  router.refresh();
                }}
              >
                Cerrar sesión
              </Button>
            )}
            <Button variant="ghost" size="icon" asChild>
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
