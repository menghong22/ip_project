import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';

const LOAN_COLUMNS =
  'id, "userId", "equipmentId", "borrowDate", "returnDate", status, "rejectionReason", "createdAt"';

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLoanDto) {
    if (new Date(dto.returnDate) < new Date(dto.borrowDate)) {
      throw new BadRequestException('returnDate must be on or after borrowDate');
    }

    const userRes = await this.prisma.pool.query(
      `SELECT id FROM "User" WHERE id = $1`,
      [dto.userId],
    );
    if (!userRes.rows[0]) {
      throw new NotFoundException(`User #${dto.userId} not found`);
    }

    const eqRes = await this.prisma.pool.query(
      `SELECT id, status FROM "Equipment" WHERE id = $1`,
      [dto.equipmentId],
    );
    if (!eqRes.rows[0]) {
      throw new NotFoundException(`Equipment #${dto.equipmentId} not found`);
    }

    if (eqRes.rows[0].status !== 'available') {
      throw new BadRequestException(
        `Equipment #${dto.equipmentId} is currently ${eqRes.rows[0].status}`,
      );
    }

    const { rows } = await this.prisma.pool.query(
      `INSERT INTO "Loan" ("userId", "equipmentId", "borrowDate", "returnDate", status, "rejectionReason")
       VALUES ($1, $2, $3::timestamptz, $4::timestamptz, COALESCE($5, 'pending'), $6)
       RETURNING ${LOAN_COLUMNS}`,
      [
        dto.userId,
        dto.equipmentId,
        dto.borrowDate,
        dto.returnDate,
        dto.status ?? null,
        dto.rejectionReason ?? null,
      ],
    );

    if (dto.status === 'active') {
      await this.prisma.pool.query(
        `UPDATE "Equipment" SET status = 'checked_out' WHERE id = $1`,
        [dto.equipmentId],
      );
    }

    return rows[0];
  }

  async findAll() {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${LOAN_COLUMNS} FROM "Loan" ORDER BY id ASC`,
    );
    return rows;
  }

  async findOne(id: number) {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${LOAN_COLUMNS} FROM "Loan" WHERE id = $1`,
      [id],
    );
    if (!rows[0]) {
      throw new NotFoundException(`Loan #${id} not found`);
    }
    return rows[0];
  }

  async update(id: number, dto: UpdateLoanDto) {
    const existing = await this.findOne(id);

    const nextBorrow = dto.borrowDate ?? existing.borrowDate;
    const nextReturn = dto.returnDate ?? existing.returnDate;
    if (new Date(nextReturn) < new Date(nextBorrow)) {
      throw new BadRequestException('returnDate must be on or after borrowDate');
    }

    const { rows } = await this.prisma.pool.query(
      `UPDATE "Loan"
       SET "borrowDate" = COALESCE($1::timestamptz, "borrowDate"),
           "returnDate" = COALESCE($2::timestamptz, "returnDate"),
           status = COALESCE($3, status),
           "rejectionReason" = COALESCE($4, "rejectionReason")
       WHERE id = $5
       RETURNING ${LOAN_COLUMNS}`,
      [
        dto.borrowDate ?? null,
        dto.returnDate ?? null,
        dto.status ?? null,
        dto.rejectionReason ?? null,
        id,
      ],
    );

    if (dto.status === 'active') {
      await this.prisma.pool.query(
        `UPDATE "Equipment" SET status = 'checked_out' WHERE id = $1`,
        [existing.equipmentId],
      );
    } else if (dto.status === 'returned') {
      await this.prisma.pool.query(
        `UPDATE "Equipment" SET status = 'available' WHERE id = $1`,
        [existing.equipmentId],
      );
    }

    return rows[0];
  }

  async remove(id: number): Promise<void> {
    const { rowCount } = await this.prisma.pool.query(
      `DELETE FROM "Loan" WHERE id = $1`,
      [id],
    );
    if (!rowCount) {
      throw new NotFoundException(`Loan #${id} not found`);
    }
  }
}