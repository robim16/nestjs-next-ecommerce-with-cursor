import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus, Role } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  private generateOrderNumber(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `ORD-${date}-${random}`;
  }

  async create(userId: string | null, dto: CreateOrderDto) {
    if (!dto.items?.length) {
      throw new BadRequestException('El pedido debe tener al menos un producto');
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { variants: true },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Algunos productos no existen');
    }

    const orderItems: { productId: string; variantId: string | null; quantity: number; price: Decimal }[] = [];
    let total = new Decimal(0);

    for (const item of dto.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : product.variants[0] ?? null;

      const price = product.price;
      const qty = Math.max(1, item.quantity ?? 1);

      if (variant && variant.stock < qty) {
        throw new BadRequestException(`Stock insuficiente para ${product.name}`);
      }

      orderItems.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        quantity: qty,
        price,
      });
      total = total.add(price.mul(qty));
    }

    const order = await this.prisma.order.create({
      data: {
        orderNumber: this.generateOrderNumber(),
        userId: userId ?? undefined,
        status: OrderStatus.PENDING,
        total,
        shipping: dto.shipping as object,
        payment: dto.payment as object,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: { order: false },
        },
      },
    });

    return order;
  }

  async findAll(userId: string | null, role: Role) {
    // GET /orders siempre devuelve solo los pedidos del usuario autenticado
    const where = userId ? { userId } : {};

    return this.prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, images: true },
            },
          },
        },
        shipment: {
          include: { events: { orderBy: { createdAt: 'asc' } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string | null, role: Role) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, images: true },
            },
          },
        },
        shipment: {
          include: { events: { orderBy: { createdAt: 'asc' } } },
        },
      },
    });

    if (!order) throw new NotFoundException('Pedido no encontrado');

    if (role === Role.CUSTOMER && order.userId !== userId) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return order;
  }

  async findByOrderNumber(orderNumber: string, email?: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        shipment: {
          include: { events: { orderBy: { createdAt: 'asc' } } },
        },
        user: true,
      },
    });

    if (!order) throw new NotFoundException('Pedido no encontrado');

    if (order.userId && order.user && email) {
      if (order.user.email.toLowerCase() !== email.toLowerCase()) {
        throw new NotFoundException('Pedido no encontrado');
      }
    }

    return order;
  }
}
