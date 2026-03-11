import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) { }

  private async getOrCreateCart(userId?: string, sessionId?: string) {
    if (userId) {
      let cart = await this.prisma.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, price: true, images: true },
              },
            },
          },
        },
      });
      if (!cart) {
        cart = await this.prisma.cart.create({
          data: { userId },
          include: {
            items: {
              include: {
                product: {
                  select: { id: true, name: true, slug: true, price: true, images: true },
                },
              },
            },
          },
        });
      }
      return cart;
    }
    if (sessionId) {
      let cart = await this.prisma.cart.findUnique({
        where: { sessionId },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, price: true, images: true },
              },
            },
          },
        },
      });
      if (!cart) {
        cart = await this.prisma.cart.create({
          data: { sessionId },
          include: {
            items: {
              include: {
                product: {
                  select: { id: true, name: true, slug: true, price: true, images: true },
                },
              },
            },
          },
        });
      }
      return cart;
    }
    throw new NotFoundException('Se requiere userId o sessionId');
  }

  async getCart(userId?: string, sessionId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);
    return this.prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, price: true, images: true },
            },
          },
        },
      },
    });
  }

  async addItem(userId: string | undefined, sessionId: string | undefined, dto: AddToCartDto) {
    const cart = await this.getOrCreateCart(userId, sessionId);

    const existing = await this.prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: dto.productId,
        variantId: dto.variantId ?? null,
      },
    });

    if (existing) {
      await this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (dto.quantity || 1) },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: dto.productId,
          variantId: dto.variantId,
          quantity: dto.quantity || 1,
        },
      });
    }

    return this.getCart(userId, sessionId);
  }

  async removeItem(userId: string | undefined, sessionId: string | undefined, itemId: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);
    await this.prisma.cartItem.deleteMany({
      where: { id: itemId, cartId: cart.id },
    });
    return this.getCart(userId, sessionId);
  }

  async updateQuantity(
    userId: string | undefined,
    sessionId: string | undefined,
    itemId: string,
    quantity: number,
  ) {
    const cart = await this.getOrCreateCart(userId, sessionId);
    await this.prisma.cartItem.updateMany({
      where: { id: itemId, cartId: cart.id },
      data: { quantity: Math.max(0, quantity) },
    });
    const item = await this.prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
    });
    if (item && quantity <= 0) {
      await this.prisma.cartItem.delete({ where: { id: itemId } });
    }
    return this.getCart(userId, sessionId);
  }
}
