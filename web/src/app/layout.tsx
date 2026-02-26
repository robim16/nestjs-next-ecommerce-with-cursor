import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Tech Nova - Productos de Computación",
  description: "PCs, teclados, mouse, monitores y más",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-white">
        <StoreProvider>
        <TopBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
