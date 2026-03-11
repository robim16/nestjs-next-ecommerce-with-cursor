import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(popular?: boolean) {
    const where = popular
      ? {
          products: {
            some: {},
          },
        }
      : {};//si es popular, se filtran las categorias que tienen productos

    return this.prisma.category.findMany({
      where,
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        _count: { select: { products: true } },
        children: {
          include: { _count: { select: { products: true } } },
        },
      },
    });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    return category;
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
    image?: string;
    parentId?: string;
  }) {
    return this.prisma.category.create({
      data,
    });
  }

  async update(
    id: string,
    data: Partial<{ name: string; slug: string; description: string; image: string; parentId: string }>,
  ) {
    return this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    await this.prisma.category.delete({ where: { id } });
    return { message: 'Categoría eliminada' };
  }
}
