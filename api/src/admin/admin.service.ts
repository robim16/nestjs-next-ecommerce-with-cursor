import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const [totalOrders, pendingOrders, totalProducts, lowStock, totalUsers] =
      await Promise.all([
        this.prisma.order.count(),
        this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
        this.prisma.product.count(),
        this.prisma.productVariant.count({ where: { stock: { lt: 5 } } }),
        this.prisma.user.count(),
      ]);

    const recentOrders = await this.prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    return {
      stats: {
        totalOrders,
        pendingOrders,
        totalProducts,
        lowStock,
        totalUsers,
      },
      recentOrders,
    };
  }

  async getUsers(page = 1, limit = 20) {
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { role: 'CUSTOMER' },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
    ]);

    return {
      data: users,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true, shipment: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrders(status?: OrderStatus, page = 1, limit = 20) {
    const where = status ? { status } : {};
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: true,
          shipment: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);
    return {
      data: orders,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateOrderStatus(orderId: string, status: OrderStatus) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
  }

  async getSalesReport(from?: string, to?: string) {
    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

    const fromDate = from ? new Date(from) : defaultFrom;
    const toDate = to ? new Date(to) : now;

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: fromDate,
          lte: toDate,
        },
      },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const totalOrders = orders.length;
    let totalRevenue = 0;

    const byMonth: Record<string, { orders: number; revenue: number }> = {};
    const byProduct: Record<
      string,
      { productId: string; quantity: number; revenue: number }
    > = {};
    const byCustomer: Record<
      string,
      { userId: string; email: string; name: string | null; lastName: string | null; orders: number; revenue: number }
    > = {};

    for (const order of orders) {
      const orderTotal = Number(order.total);
      totalRevenue += orderTotal;

      const monthKey = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (!byMonth[monthKey]) {
        byMonth[monthKey] = { orders: 0, revenue: 0 };
      }
      byMonth[monthKey].orders += 1;//add 1 to the orders count for the month
      byMonth[monthKey].revenue += orderTotal;//add the order total to the revenue for the month

      for (const item of order.items) {
        const key = item.productId;
        const lineRevenue = Number(item.price) * item.quantity;
        if (!byProduct[key]) {
          byProduct[key] = {
            productId: item.productId,
            quantity: 0,
            revenue: 0,
          };
        }
        byProduct[key].quantity += item.quantity;//add the item quantity to the quantity for the product
        byProduct[key].revenue += lineRevenue;//add the line revenue to the revenue for the product
      }

      if (order.user) {
        const uid = order.user.id;
        if (!byCustomer[uid]) {
          byCustomer[uid] = {
            userId: uid,
            email: order.user.email,
            name: order.user.name ?? null,
            lastName: null,
            orders: 0,
            revenue: 0,
          };
        }
        byCustomer[uid].orders += 1;
        byCustomer[uid].revenue += orderTotal;
      }
    }

    return {
      summary: {
        from: fromDate,
        to: toDate,
        totalOrders,
        totalRevenue,
      },
      byMonth,
      byProduct: Object.values(byProduct),
      byCustomer: Object.values(byCustomer),
    };
  }

  async getConfig() {
    const configs = await this.prisma.storeConfig.findMany();
    return Object.fromEntries(configs.map((c) => [c.key, c.value]));
  }

  async updateConfig(key: string, value: unknown) {
    return this.prisma.storeConfig.upsert({
      where: { key },
      create: { key, value: value as object },
      update: { value: value as object },
    });
  }
}
