import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@helper24/shared-types';

export class RegisterDto {
  @ApiProperty({ example: 'joao@helper24.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'senha123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'João' })
  @IsString()
  @MinLength(2)
  firstName: string;

  @ApiProperty({ example: 'Silva' })
  @IsString()
  @MinLength(2)
  lastName: string;

  @ApiPropertyOptional({ example: '+5511999999999' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.PROPERTY_MANAGER })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
