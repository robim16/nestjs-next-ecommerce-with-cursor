import { Controller, Get, Post, Delete, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  getCart(
    @CurrentUser() user?: { id: string },
    @Query('sessionId') sessionId?: string,
  ) {
    return this.cartService.getCart(user?.id, sessionId);
  }

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  addItem(
    @Body() dto: AddToCartDto,
    @CurrentUser() user?: { id: string },
    @Query('sessionId') sessionId?: string,
  ) {
    return this.cartService.addItem(user?.id, sessionId, dto);
  }

  @Delete('items/:id')
  @UseGuards(OptionalJwtAuthGuard)
  removeItem(
    @Param('id') itemId: string,
    @CurrentUser() user?: { id: string },
    @Query('sessionId') sessionId?: string,
  ) {
    return this.cartService.removeItem(user?.id, sessionId, itemId);
  }

  @Patch('items/:id')
  @UseGuards(OptionalJwtAuthGuard)
  updateQuantity(
    @Param('id') itemId: string,
    @Body('quantity') quantity: number,
    @CurrentUser() user?: { id: string },
    @Query('sessionId') sessionId?: string,
  ) {
    return this.cartService.updateQuantity(user?.id, sessionId, itemId, quantity);
  }
}
