import { IsOptional, IsString, Min } from 'class-validator';

export class AddToCartDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  variantId?: string;

  @Min(1)
  quantity: number = 1;
}
