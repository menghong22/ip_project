import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { LoanStatusDto } from './create-loan.dto.js';

export class UpdateLoanDto {
  @IsOptional()
  @IsDateString()
  borrowDate?: string;

  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @IsOptional()
  @IsEnum(LoanStatusDto)
  status?: LoanStatusDto;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}