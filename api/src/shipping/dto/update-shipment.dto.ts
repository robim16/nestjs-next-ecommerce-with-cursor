import { IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { ShippingStatus } from '@prisma/client';

export class UpdateShipmentDto {
  @IsOptional()
  @IsEnum(ShippingStatus)
  status?: ShippingStatus;

  @IsOptional()
  @IsString()
  carrier?: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @IsOptional()
  @IsDateString()
  estimatedDelivery?: string;
}
