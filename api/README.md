# Tech Nova API — E-commerce Backend

API REST para el e-commerce de productos de computación. Stack: **NestJS**, **PostgreSQL**, **Prisma**.

## Requisitos

- Node.js 18+
- PostgreSQL
- npm

## Configuración

1. Copia `.env.example` a `.env` y ajusta las variables:

```bash
cp .env.example .env
```

2. Configura la base de datos en `.env`:

```
DATABASE_URL="postgresql://usuario:password@localhost:5432/tech_nova?schema=public"
JWT_SECRET="tu-clave-secreta-jwt"
JWT_EXPIRES_IN="7d"
PORT=3000
```

3. Instala dependencias:

```bash
npm install --legacy-peer-deps
```

4. Genera el cliente Prisma y ejecuta migraciones:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Ejecuta el seed (datos iniciales y admin):

```bash
npm run prisma:seed
```

## Ejecutar

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

La API estará disponible en `http://localhost:3000`.

## Endpoints principales

### Públicos
- `POST /auth/register` — Registro
- `POST /auth/login` — Login (email, password)
- `GET /products` — Listar productos (filtros: category, search, minPrice, maxPrice)
- `GET /products/:slug` — Detalle de producto
- `GET /categories` — Listar categorías
- `GET /orders/track?orderNumber=ORD-xxx&email=xxx` — Consultar pedido (tracking)

### Autenticados (Header: `Authorization: Bearer <token>`)
- `GET /users/me` — Mi perfil
- `PATCH /users/me` — Actualizar perfil
- `PATCH /users/me/password` — Cambiar contraseña
- `GET /users/me/addresses` — Mis direcciones
- `POST /users/me/addresses` — Crear dirección
- `GET /orders` — Mis pedidos
- `GET /orders/:id` — Detalle de pedido + tracking
- `POST /orders` — Crear pedido
- `GET /cart` — Ver carrito
- `POST /cart` — Añadir al carrito

### Admin (rol ADMIN o SUPER_ADMIN)
- `GET /admin/dashboard` — Resumen
- `GET /admin/products` — CRUD productos
- `POST /admin/products`
- `PATCH /admin/products/:id`
- `DELETE /admin/products/:id`
- `GET /admin/categories` — CRUD categorías
- `GET /admin/orders` — Listar pedidos
- `PATCH /admin/orders/:id/status` — Cambiar estado
- `GET /admin/users` — Listar clientes
- `GET /admin/users/:id/orders` — Pedidos de un cliente
- `POST /admin/shipping/:orderId` — Crear envío
- `PATCH /admin/shipping/:id` — Actualizar envío
- `GET /admin/config` — Configuración
- `PATCH /admin/config/:key` — Actualizar config

## Usuario admin (seed)

- **Email:** admin@technova.com  
- **Password:** admin123
