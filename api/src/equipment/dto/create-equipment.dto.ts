import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum EquipmentStatusDto {
  available = 'available',
  checked_out = 'checked_out',
  maintenance = 'maintenance',
}

export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsString()
  @IsNotEmpty()
  serialNumber!: string;

  @IsString()
  @IsNotEmpty()
  specs!: string;

  @IsOptional()
  @IsEnum(EquipmentStatusDto)
  status?: EquipmentStatusDto;
}