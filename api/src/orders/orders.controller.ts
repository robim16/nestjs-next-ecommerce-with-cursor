import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user?: { id: string; role: string },
  ) {
    return this.ordersService.create(user?.id ?? null, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.ordersService.findAll(user.id, user.role as import('@prisma/client').Role);
  }

  @Get('track')
  findByOrderNumber(
    @Query('orderNumber') orderNumber: string,
    @Query('email') email?: string,
  ) {
    return this.ordersService.findByOrderNumber(orderNumber, email);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.ordersService.findOne(id, user.id, user.role as import('@prisma/client').Role);
  }
}
