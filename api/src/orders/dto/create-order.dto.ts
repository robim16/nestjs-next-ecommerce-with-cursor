import { Type } from 'class-transformer';
import { IsArray, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';

class OrderItemDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  variantId?: string;

  @IsOptional()
  quantity?: number;
}

export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsObject()
  shipping: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    phone?: string;
    email?: string;
  };

  @IsOptional()
  @IsObject()
  payment?: {
    method: string;
    [key: string]: unknown;
  };
}
