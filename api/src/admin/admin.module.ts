import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminProductsController } from './admin-products.controller';
import { AdminCategoriesController } from './admin-categories.controller';
import { AdminUploadsController } from './admin-uploads.controller';
import { ProductsModule } from '../products/products.module';
import { CategoriesModule } from '../categories/categories.module';
import { OrdersModule } from '../orders/orders.module';
import { ShippingModule } from '../shipping/shipping.module';

@Module({
  imports: [ProductsModule, CategoriesModule, OrdersModule, ShippingModule],
  controllers: [
    AdminController,
    AdminProductsController,
    AdminCategoriesController,
    AdminUploadsController,
  ],
  providers: [AdminService],
})
export class AdminModule {}
