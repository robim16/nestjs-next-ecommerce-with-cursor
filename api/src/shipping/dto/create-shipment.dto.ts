import { IsOptional, IsString, IsDateString } from 'class-validator';

export class CreateShipmentDto {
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
