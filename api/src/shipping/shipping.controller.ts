import { Controller, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ShippingService } from './shipping.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { AddShippingEventDto } from './dto/add-shipping-event.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('admin/shipping')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class ShippingController {
  constructor(private shippingService: ShippingService) {}

  @Post(':orderId')
  create(@Param('orderId') orderId: string, @Body() dto: CreateShipmentDto) {
    return this.shippingService.create(orderId, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateShipmentDto) {
    return this.shippingService.update(id, dto);
  }

  @Post(':id/events')
  addEvent(@Param('id') id: string, @Body() dto: AddShippingEventDto) {
    return this.shippingService.addEvent(id, dto);
  }
}
