import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { AddShippingEventDto } from './dto/add-shipping-event.dto';
import { ShippingStatus } from '@prisma/client';

@Injectable()
export class ShippingService {
  constructor(private prisma: PrismaService) {}

  async create(orderId: string, dto: CreateShipmentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { shipment: true },
    });

    if (!order) throw new NotFoundException('Pedido no encontrado');
    if (order.shipment) throw new BadRequestException('El pedido ya tiene un envío');

    return this.prisma.shipment.create({
      data: {
        orderId,
        carrier: dto.carrier,
        trackingNumber: dto.trackingNumber,
        estimatedDelivery: dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : undefined,
      },
    });
  }

  async update(shipmentId: string, dto: UpdateShipmentDto) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) throw new NotFoundException('Envío no encontrado');

    if (dto.status && dto.status !== shipment.status) {
      await this.prisma.shippingEvent.create({
        data: {
          shipmentId,
          status: dto.status,
        },
      });
    }

    return this.prisma.shipment.update({
      where: { id: shipmentId },
      data: {
        status: dto.status,
        carrier: dto.carrier,
        trackingNumber: dto.trackingNumber,
        estimatedDelivery: dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : undefined,
      },
    });
  }

  async addEvent(shipmentId: string, dto: AddShippingEventDto) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) throw new NotFoundException('Envío no encontrado');

    await this.prisma.shippingEvent.create({
      data: {
        shipmentId,
        status: dto.status,
        location: dto.location,
        description: dto.description,
      },
    });

    return this.prisma.shipment.update({
      where: { id: shipmentId },
      data: { status: dto.status },
      include: { events: { orderBy: { createdAt: 'asc' } } },
    });
  }
}
