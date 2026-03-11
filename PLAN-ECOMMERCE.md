# Plan E-commerce Tech Nova — Productos de Computación

**Stack:** NestJS | PostgreSQL | Prisma | Shadcn UI  
**Productos:** PCs, teclados, mouse, monitores, etc.

---

## Fase 1: Diseño UI/UX (Inicio)

Según la referencia visual, se estructura la UI en estas pantallas y componentes:

### 1.1 Componentes globales

| Componente | Descripción | Shadcn |
|------------|-------------|--------|
| **Top Bar** | Contacto (+001234567890), promo (ej. "50% Off"), selector de idioma, ubicación | `Badge`, `Select` |
| **Header** | Logo "Tech Nova", nav (Categorías, Ofertas, Nuevos, Envío), búsqueda, cuenta, carrito | `Input`, `Button`, `DropdownMenu` |
| **Footer** | Links, redes, copyright | `Separator`, links |

### 1.2 Páginas y layouts

#### A. Homepage
- **Hero**
  - Título tipo "Hasta 50% Off en productos seleccionados"
  - CTA "Comprar ahora" (verde)
  - Imagen de producto destacado
- **Filtros**
  - Tipo de producto, Precio, Valoración, Color, Material, Ofertas
  - Botón "Todos los filtros" + "Ordenar por"
- **Grid de productos**
  - Título "Productos de computación para ti"
  - Cards: imagen, favoritos, nombre, descripción, rating, precio, "Añadir al carrito"

#### B. Página de categoría
- Breadcrumbs: Inicio > Categoría > Subcategoría
- Mismos filtros y grid que Homepage
- Ejemplo: PCs, Teclados, Mouse, Monitores

#### C. Detalle de producto
- Breadcrumbs
- Galería (imagen principal + miniaturas)
- Nombre, rating, precio
- Selector de color/variante
- Cantidad
- Botones "Comprar ahora" y "Añadir al carrito"
- Info de envío (ej. "Envío gratis")

#### D. Carrito
- Lista de productos con imagen, nombre, cantidad, precio
- Subtotal, envío, descuentos, total

#### E. Checkout
- **Revisar productos y envío**
  - Items con imagen, nombre, cantidad, precio
  - Formulario: Nombre, Dirección, Ciudad, Estado, ZIP, Teléfono, Email
- **Resumen del pedido**
  - Subtotal, Envío, Descuento, Total
- **Métodos de pago**
  - Contrarrembolso, Tarjeta, PayPal, etc.
  - Campos: titular, número, vencimiento, CVV
- Botón "Confirmar pedido"

#### F. Categorías populares
- Grid de categorías (icono + nombre + “X productos disponibles”)

#### G. Login
- Formulario: Email, Contraseña
- Enlace "¿Olvidaste tu contraseña?"
- Enlace "Crear cuenta" (registro)
- Opción "Recordarme"

#### H. Registro
- Formulario: Nombre, Email, Contraseña, Confirmar contraseña
- Validación en tiempo real
- Enlace "Ya tengo cuenta" (login)

#### I. Área del cliente (Mi cuenta)
- **Perfil / Configuración**
  - Editar datos personales: nombre, email, teléfono
  - Cambiar contraseña
  - Direcciones de envío (añadir, editar, eliminar)
- **Mis pedidos**
  - Lista de pedidos con: número, fecha, estado, total
  - Ver detalle de cada pedido
  - **Tracking de envío:** estado actual, historial, número de seguimiento
- **Wishlist** (opcional)
- **Configuración de cuenta**
  - Preferencias: idioma, notificaciones, newsletter

#### J. Área de administrador (Panel admin)
- **Dashboard:** resumen ventas, pedidos recientes, stock bajo
- **Productos:** listar, crear, editar, eliminar, variantes y stock
- **Categorías:** CRUD de categorías
- **Pedidos:** listar, filtrar por estado, detalle, cambiar estado, tracking
- **Usuarios/Clientes:** listar, ver pedidos por cliente
- **Envíos y tracking:** asignar número de seguimiento, actualizar estados
- **Configuración general:** datos de tienda, métodos de pago, costos de envío
- **Reportes:** ventas por período, productos más vendidos

### 1.3 Paleta de colores (referencia)

- **Primario:** Verde (#22c55e o similar)
- **Fondo:** Blanco (#ffffff)
- **Texto:** Negro / Gris oscuro
- **Top Bar:** Verde oscuro

### 1.4 Estructura de carpetas UI (frontend)

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # Homepage
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── categories/
│   │   └── [slug]/page.tsx
│   ├── products/
│   │   └── [slug]/page.tsx
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── account/
│   │   ├── page.tsx             # Dashboard / Perfil
│   │   ├── settings/page.tsx    # Configuración
│   │   ├── orders/page.tsx      # Mis pedidos
│   │   ├── orders/[id]/page.tsx # Detalle + tracking
│   │   └── addresses/page.tsx   # Direcciones
│   └── admin/
│       ├── layout.tsx           # Layout con sidebar
│       ├── page.tsx             # Dashboard
│       ├── products/page.tsx
│       ├── categories/page.tsx
│       ├── orders/page.tsx
│       ├── users/page.tsx
│       ├── shipping/page.tsx    # Envíos y tracking
│       ├── settings/page.tsx
│       └── reports/page.tsx
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── TopBar.tsx
│   │   ├── Footer.tsx
│   │   └── Navbar.tsx
│   ├── home/
│   │   ├── Hero.tsx
│   │   ├── ProductFilters.tsx
│   │   ├── ProductGrid.tsx
│   │   └── PopularCategories.tsx
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGallery.tsx
│   │   ├── ProductInfo.tsx
│   │   └── RelatedProducts.tsx
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   └── checkout/
│       ├── DeliveryForm.tsx
│       ├── OrderSummary.tsx
│       └── PaymentForm.tsx
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── account/
│   │   ├── ProfileForm.tsx
│   │   ├── PasswordForm.tsx
│   │   ├── OrderList.tsx
│   │   ├── OrderDetail.tsx
│   │   └── ShippingTracking.tsx
│   └── admin/
│       ├── Sidebar.tsx
│       ├── StatsCards.tsx
│       └── ...
└── lib/
    └── utils.ts
```

---

## Fase 2: Esquema de base de datos (Prisma)

```prisma
// Enums
enum Role {
  CUSTOMER
  ADMIN
  SUPER_ADMIN
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
}

enum ShippingStatus {
  PENDING
  PICKED_UP
  IN_TRANSIT
  OUT_FOR_DELIVERY
  DELIVERED
}

// Modelos principales

model Category {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  image       String?
  parentId    String?
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    Product[]
}

model Product {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?
  price       Decimal
  images      String[]
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id])
  variants    ProductVariant[]
  reviews     Review[]
}

model ProductVariant {
  id        String  @id @default(cuid())
  productId String
  product   Product @relation(fields: [productId], references: [id])
  color     String?
  sku       String  @unique
  stock     Int     @default(0)
}

model Review {
  id        String  @id @default(cuid())
  productId String
  product   Product @relation(fields: [productId], references: [id])
  userId    String?
  rating    Int
  comment   String?
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  phone     String?
  password  String
  role      Role     @default(CUSTOMER)
  avatar    String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  orders    Order[]
  addresses Address[]
}

model Address {
  id        String  @id @default(cuid())
  userId    String
  user      User    @relation(fields: [userId], references: [id])
  label     String? // Casa, Trabajo, etc.
  street    String
  city      String
  state     String
  zip       String
  country   String  @default("MX")
  phone     String?
  isDefault Boolean @default(false)
}

model Order {
  id          String        @id @default(cuid())
  orderNumber String        @unique // Ej: ORD-20240220-001
  userId      String?
  user        User?         @relation(fields: [userId], references: [id])
  items       OrderItem[]
  status      OrderStatus
  total       Decimal
  shipping    Json?         // Dirección de envío
  payment     Json?         // Info de pago (sin datos sensibles)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  shipment    Shipment?
}

model Shipment {
  id            String        @id @default(cuid())
  orderId       String        @unique
  order         Order         @relation(fields: [orderId], references: [id])
  carrier       String?       // DHL, FedEx, Correos, etc.
  trackingNumber String?
  status        ShippingStatus @default(PENDING)
  events        ShippingEvent[]
  estimatedDelivery DateTime?
}

model ShippingEvent {
  id          String        @id @default(cuid())
  shipmentId  String
  shipment    Shipment      @relation(fields: [shipmentId], references: [id])
  status      ShippingStatus
  location    String?
  description String?
  createdAt   DateTime      @default(now())
}

model StoreConfig {
  id    String @id @default(cuid())
  key   String @unique   // shipping_cost, contact_phone, etc.
  value Json
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  order     Order   @relation(fields: [orderId], references: [id])
  productId String
  variantId String?
  quantity  Int
  price     Decimal
}
```

---

## Fase 3: Backend (NestJS)

### Módulos sugeridos

- `ProductsModule` — CRUD, filtros, búsqueda (público + admin)
- `CategoriesModule` — Listado, árbol de categorías
- `CartModule` — Carrito (session/Redis o DB)
- `OrdersModule` — Crear y gestionar pedidos
- `AuthModule` — Login, registro, JWT, refresh token
- `UsersModule` — Perfil, configuración, direcciones (cliente)
- `AdminModule` — Dashboard, productos, categorías, pedidos, usuarios, reportes
- `ShippingModule` — Tracking, actualizar estados de envío
- `ReviewsModule` — Valoraciones de productos

### Roles y autorización (Guards)

- `JwtAuthGuard` — Requiere token válido
- `RolesGuard` — Verifica rol (CUSTOMER, ADMIN, SUPER_ADMIN)
- Rutas `/admin/*` — Solo ADMIN y SUPER_ADMIN
- Rutas `/account/*` — Usuario autenticado ( propio perfil )
- Consultar pedidos: cliente solo ve sus pedidos; admin ve todos

### Endpoints principales

#### Públicos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /products | Listar con filtros y paginación |
| GET | /products/:slug | Detalle de producto |
| GET | /categories | Categorías (popular, todas) |
| POST | /auth/register | Registro |
| POST | /auth/login | Login |
| POST | /auth/forgot-password | Recuperar contraseña |

#### Autenticados (cliente)
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /cart | Añadir al carrito |
| GET | /cart | Ver carrito |
| POST | /orders | Crear pedido |
| GET | /orders | Mis pedidos (lista) |
| GET | /orders/:id | Detalle pedido + tracking |
| GET | /users/me | Mi perfil |
| PATCH | /users/me | Editar perfil |
| PATCH | /users/me/password | Cambiar contraseña |
| GET | /users/me/addresses | Mis direcciones |
| POST | /users/me/addresses | Crear dirección |
| PATCH | /users/me/addresses/:id | Editar dirección |
| DELETE | /users/me/addresses/:id | Eliminar dirección |

#### Admin
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /admin/dashboard | Resumen ventas, pedidos, stock bajo |
| GET | /admin/products | Listar productos (CRUD) |
| POST | /admin/products | Crear producto |
| PATCH | /admin/products/:id | Editar producto |
| DELETE | /admin/products/:id | Eliminar producto |
| GET | /admin/categories | CRUD categorías |
| GET | /admin/orders | Todos los pedidos (filtrar por estado) |
| PATCH | /admin/orders/:id | Cambiar estado del pedido |
| GET | /admin/orders/:id | Detalle pedido |
| GET | /admin/users | Listar clientes |
| GET | /admin/users/:id/orders | Pedidos de un cliente |
| POST | /admin/shipping/:orderId | Crear envío / asignar tracking |
| PATCH | /admin/shipping/:id | Actualizar estado de envío |
| GET | /admin/config | Configuración de tienda |
| PATCH | /admin/config | Actualizar configuración (envío, contacto, etc.) |
| GET | /admin/reports/sales | Reportes de ventas |

---

### Flujo de envío y tracking

1. **Cliente:** realiza pedido → ve estado "Pendiente" en Mis pedidos
2. **Admin:** confirma pedido → crea Shipment, asigna carrier y número de seguimiento
3. **Admin:** actualiza estados (En tránsito, En reparto, Entregado)
4. **Cliente:** en "Mis pedidos" > detalle ve timeline de eventos del envío
5. **Consulta por número de pedido:** opcional — permitir buscar pedido con email + número (para usuarios sin cuenta)

---

## Fase 4: Integración frontend–backend

- API cliente: `fetch` o axios
- Gestión de estado: Zustand o React Query para carrito y productos
- Variables de entorno para `NEXT_PUBLIC_API_URL` (si usas Next.js) o equivalente

---

## Orden de implementación sugerido

1. **UI estática (Shadcn + React/Next.js)**  
   - Montar layout, Header, Footer, TopBar  
   - Páginas: Home, Categoría, Producto, Carrito, Checkout con datos mock  
   - Login y Registro (formularios)  
   - Área cliente: Perfil, Configuración, Mis pedidos, Tracking  
   - Panel admin: layout con sidebar, Dashboard, CRUD productos/categorías, pedidos, envíos  
   - Componentes: ProductCard, filtros, formularios

2. **Prisma + PostgreSQL**  
   - Esquema completo (incl. Roles, Address, Shipment, ShippingEvent)  
   - Migraciones  
   - Seed: categorías, productos, usuario admin

3. **NestJS**  
   - AuthModule: registro, login, JWT, guards  
   - RolesGuard y RBAC  
   - Módulos: Products, Categories, Cart, Orders, Users, Admin, Shipping  
   - Validación con class-validator  
   - Endpoints de perfil, configuración, direcciones  
   - Consulta de pedidos del cliente  
   - Admin: pedidos, usuarios, envíos, tracking

4. **Integración**  
   - Conectar frontend a la API  
   - Rutas protegidas (cliente / admin)  
   - Carrito persistente  
   - Flujo de checkout completo  
   - Tracking de envíos visible para cliente y admin

---

## Próximos pasos

1. Crear proyecto Next.js con App Router
2. Instalar y configurar Shadcn UI
3. Implementar layout base (TopBar, Header, Footer)
4. Crear páginas Login y Registro
5. Crear página Home con Hero, filtros y grid de productos (mock)
6. Crear página de detalle de producto
7. Crear páginas Carrito y Checkout
8. Crear área de cuenta: perfil, configuración, pedidos, tracking
9. Crear panel admin con sidebar y secciones
10. Implementar backend NestJS con auth, roles y módulos

Si quieres, el siguiente paso puede ser generar los archivos de UI (layout + Home + ProductCard + Login/Register) con código listo para copiar y pegar.



## Usuario admin (seed)

- **Email:** admin@technova.com  
- **Password:** admin123


## fixes
1. El controlador de producto (api) no expone los endpoints para todos los metodos del product service (por ejemplo el create)

2. En el componente new product page el formulario no tiene el input field para cargar las imágenes y se debe revisar el useEffect y el useState que al parecer son innecesarios

3. Faltan los informes de productos, inventarios, ventas por mes o por periodo seleccionado (cantidad y valor, por clientes), clientes, pedidos por periodo o cliente

4. En la seccion de pedidos hace falta la info del cliente y la opcion para ver los productos del pedido. Falta poder filtrar por cliente

5. Falta el logout

6. Faltan filtros para los productos por precio, ordenar por precio, popularidad en el home y donde se requiera

7. Las opciones del navbar ofertas, nuevos y envio no funcionan

8. Falta el lastname del usuario

9. Falta la opcion para que el admin ingrese inventarios de productos

10. El botón cerrar sesión debe ser un ícono, como los demás(admin, carrito) y no debe mostrarse cuando el usuario no está autenticado

11. Se mostrar los mensajes de validación en los campos de los formularios

12. Poner un ícono en el logout en vez del texto "cerrar sesión" 

13. Usar zod para validaciones de formularios en el frontend

14. En el login y registro se debe poder mostrar el password

15. Por cada informe debe crearse una pagina y un directorio. Ejemplo: reports/ventas, report/stocks etc, debe tener filtros y debe poderse exportar al menos en excel; se sugiere usar TanStack Table o datatables

16. Debe haber un informe de inventarios

17. Debe haber una página para manejar los stocks sin editar los demas campos del producto

18. Se debe mostrar las imagenes del producto al editar y al seleccionar imágenes para cargarlas

