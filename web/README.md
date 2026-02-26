# Tech Nova — Frontend

Frontend del e-commerce de productos de computación. Next.js 15 + Tailwind + Shadcn UI.

## Requisitos

- Node.js 18+
- API backend ejecutándose en `http://localhost:3000`

## Configuración

Crea `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Ejecutar

```bash
npm install
npm run dev
```

La app estará en `http://localhost:3001` (puerto 3001 para no chocar con la API en 3000).

## Páginas

- `/` — Homepage con hero, categorías y productos
- `/products` — Listado de productos
- `/products/[slug]` — Detalle de producto
- `/categories` — Listado de categorías
- `/categories/[slug]` — Productos por categoría
- `/cart` — Carrito
- `/login` — Iniciar sesión
- `/register` — Registro
