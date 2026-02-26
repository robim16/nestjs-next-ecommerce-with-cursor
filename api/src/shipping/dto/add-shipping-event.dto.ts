import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ShippingStatus } from '@prisma/client';

export class AddShippingEventDto {
  @IsEnum(ShippingStatus)
  status: ShippingStatus;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
