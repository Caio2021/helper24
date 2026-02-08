import { IsString, MinLength, IsOptional, IsInt, Min, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreatePropertyDto {
  @ApiProperty() @IsString() @MinLength(2) name: string;
  @ApiProperty() @IsString() @MinLength(5) address: string;
  @ApiProperty() @IsString() @MinLength(2) city: string;
  @ApiProperty() @IsString() @MinLength(2) state: string;
  @ApiProperty() @IsString() @MinLength(5) zipCode: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) bedroomCount?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) bathroomCount?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) maxGuests?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() propertyType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icalUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() airbnbListingId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() ownerId?: string;
}
