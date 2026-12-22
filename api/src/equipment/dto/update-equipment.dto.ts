import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { EquipmentStatusDto } from './create-equipment.dto.js';

export class UpdateEquipmentDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  category?: string;

  @IsOptional()
  @IsEnum(EquipmentStatusDto)
  status?: EquipmentStatusDto;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  specs?: string;
}