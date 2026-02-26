import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@technova.com' },
    update: {},
    create: {
      email: 'admin@technova.com',
      name: 'Admin',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  console.log('Admin creado:', admin.email);

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'pcs' },
      update: {},
      create: { name: 'PCs', slug: 'pcs', description: 'Computadoras de escritorio y laptops' },
    }),
    prisma.category.upsert({
      where: { slug: 'teclados' },
      update: {},
      create: { name: 'Teclados', slug: 'teclados', description: 'Teclados mecánicos e inalámbricos' },
    }),
    prisma.category.upsert({
      where: { slug: 'mouse' },
      update: {},
      create: { name: 'Mouse', slug: 'mouse', description: 'Ratones y mouse pads' },
    }),
    prisma.category.upsert({
      where: { slug: 'monitores' },
      update: {},
      create: { name: 'Monitores', slug: 'monitores', description: 'Monitores y pantallas' },
    }),
  ]);

  console.log('Categorías creadas:', categories.length);

  const pcCategory = categories[0];
  const tecladoCategory = categories[1];

  await prisma.product.upsert({
    where: { slug: 'teclado-mecanico-rgb' },
    update: {},
    create: {
      name: 'Teclado Mecánico RGB',
      slug: 'teclado-mecanico-rgb',
      description: 'Teclado mecánico con switches Cherry MX, retroiluminación RGB',
      price: 89.99,
      images: ['/products/teclado-1.jpg'],
      categoryId: tecladoCategory.id,
      variants: {
        create: [
          { color: 'Negro', sku: 'TEC-NEG-001', stock: 25 },
          { color: 'Blanco', sku: 'TEC-BLA-001', stock: 15 },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: 'mouse-inalambrico' },
    update: {},
    create: {
      name: 'Mouse Inalámbrico Ergonómico',
      slug: 'mouse-inalambrico',
      description: 'Mouse ergonómico inalámbrico, 16000 DPI',
      price: 45.99,
      images: ['/products/mouse-1.jpg'],
      categoryId: categories[2].id,
      variants: {
        create: [
          { color: 'Negro', sku: 'MOU-NEG-001', stock: 50 },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: 'monitor-27-pulgadas' },
    update: {},
    create: {
      name: 'Monitor 27" 144Hz',
      slug: 'monitor-27-pulgadas',
      description: 'Monitor gaming 27 pulgadas, 144Hz, 1ms',
      price: 299.99,
      images: ['/products/monitor-1.jpg'],
      categoryId: categories[3].id,
      variants: {
        create: [
          { color: 'Negro', sku: 'MON-NEG-001', stock: 10 },
        ],
      },
    },
  });

  await prisma.storeConfig.upsert({
    where: { key: 'contact_phone' },
    update: {},
    create: { key: 'contact_phone', value: '+001234567890' },
  });

  await prisma.storeConfig.upsert({
    where: { key: 'shipping_cost' },
    update: {},
    create: { key: 'shipping_cost', value: 9.99 },
  });

  console.log('Seed completado');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
