import { IsDateString, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

export enum LoanStatusDto {
  pending = 'pending',
  active = 'active',
  rejected = 'rejected',
  returned = 'returned',
  overdue = 'overdue',
}

export class CreateLoanDto {
  @IsInt()
  userId!: number;

  @IsInt()
  equipmentId!: number;

  @IsDateString()
  borrowDate!: string;

  @IsDateString()
  returnDate!: string;

  @IsOptional()
  @IsEnum(LoanStatusDto)
  status?: LoanStatusDto;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}