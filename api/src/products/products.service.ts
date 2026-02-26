import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  private getDefaultImageUrl(): string {
    const url = process.env.CLOUDINARY_URL;
    const match = url?.match(/^cloudinary:\/\/[^:]+:[^@]+@([^/]+)$/);
    const cloudName = match?.[1] ?? 'demo';
    // Usa la imagen de ejemplo por defecto de Cloudinary para este cloud
    return `https://res.cloudinary.com/${cloudName}/image/upload/sample`;
  }

  private normalizeImages(images?: string[] | null): string[] {
    const defaultImage = this.getDefaultImageUrl();
    if (!images || images.length === 0) {
      return [defaultImage];
    }
    const valid = images.filter(
      (img) => typeof img === 'string' && img.startsWith('http'),
    );
    return valid.length > 0 ? valid : [defaultImage];
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    const where: Prisma.ProductWhereInput = {};

    if (category) {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minPrice != null || maxPrice != null) {
      where.price = {};
      if (minPrice != null) (where.price as Prisma.DecimalFilter).gte = minPrice;
      if (maxPrice != null) (where.price as Prisma.DecimalFilter).lte = maxPrice;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: sortOrder };

    if (sortBy === 'price') {
      orderBy = { price: sortOrder };
    } else if (sortBy === 'createdAt') {
      orderBy = { createdAt: sortOrder };
    } else if (sortBy === 'reviews') {
      // Popularidad por número de reseñas
      orderBy = { reviews: { _count: sortOrder } };
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
          _count: { select: { reviews: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    const data = products.map((p) => ({
      ...p,
      images: this.normalizeImages(p.images),
    }));

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
      },
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return {
      ...product,
      images: this.normalizeImages(product.images),
    };
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: true,
        reviews: {
          take: 10,
          orderBy: { id: 'desc' },
        },
        _count: { select: { reviews: true } },
      },
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return {
      ...product,
      images: this.normalizeImages(product.images),
    };
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
    price: number;
    images?: string[];
    categoryId: string;
    stock?: number;
  }) {
    const { stock, ...productData } = data;

    const product = await this.prisma.product.create({
      data: {
        ...productData,
        images: this.normalizeImages(productData.images),
      },
      include: { category: true, variants: true },
    });

    if (stock != null) {
      const sku = `${product.slug}-${Date.now()}`.toUpperCase();
      await this.prisma.productVariant.create({
        data: {
          productId: product.id,
          sku,
          stock,
        },
      });
    }

    return this.prisma.product.findUnique({
      where: { id: product.id },
      include: { category: true, variants: true },
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      slug: string;
      description: string;
      price: number;
      images: string[];
      categoryId: string;
      stock: number;
    }>,
  ) {
    const { stock, ...productData } = data;

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        ...(productData.images && {
          images: this.normalizeImages(productData.images),
        }),
      },
      include: { category: true, variants: true },
    });

    if (stock != null) {
      const existingVariant = updated.variants[0];
      if (existingVariant) {
        await this.prisma.productVariant.update({
          where: { id: existingVariant.id },
          data: { stock },
        });
      } else {
        const sku = `${updated.slug}-${Date.now()}`.toUpperCase();
        await this.prisma.productVariant.create({
          data: {
            productId: updated.id,
            sku,
            stock,
          },
        });
      }
    }

    return this.prisma.product.findUnique({
      where: { id },
      include: { category: true, variants: true },
    });
  }

  async delete(id: string) {
    await this.prisma.product.delete({ where: { id } });
    return { message: 'Producto eliminado' };
  }
}
