import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const EQUIPMENT_COLUMNS =
  'id, name, category, "serialNumber", status, specs, "createdAt"';

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEquipmentDto) {
    try {
      const { rows } = await this.prisma.pool.query(
      `INSERT INTO "Equipment" (name, category, "serialNumber", status, specs)
      VALUES ($1, $2, $3, COALESCE($4, 'available'), $5)
      RETURNING ${EQUIPMENT_COLUMNS}`,
      [dto.name, dto.category, dto.serialNumber, dto.status ?? null, dto.specs],
    );
      return rows[0];
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === '23505') {
        throw new BadRequestException('serialNumber is already in use');
      }
      throw err;
    }
  }

  async findAll() {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${EQUIPMENT_COLUMNS} FROM "Equipment" ORDER BY id ASC`,
    );
    return rows;
  }

  async findOne(id: number) {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${EQUIPMENT_COLUMNS} FROM "Equipment" WHERE id = $1`,
      [id],
    );
    if (!rows[0]) {
      throw new NotFoundException(`Equipment #${id} not found`);
    }
    return rows[0];
  }

  async update(id: number, dto: UpdateEquipmentDto) {
    await this.findOne(id);
    const { rows } = await this.prisma.pool.query(
      `UPDATE "Equipment"
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           status = COALESCE($3::"EquipmentStatus", status),
           specs = COALESCE($4, specs)
       WHERE id = $5
       RETURNING ${EQUIPMENT_COLUMNS}`,
      [
        dto.name ?? null,
        dto.category ?? null,
        dto.status ?? null,
        dto.specs ?? null,
        id,
      ],
    );
    return rows[0];
  }

  async remove(id: number): Promise<void> {
    const { rowCount } = await this.prisma.pool.query(
      `DELETE FROM "Equipment" WHERE id = $1`,
      [id],
    );
    if (!rowCount) {
      throw new NotFoundException(`Equipment #${id} not found`);
    }
  }
}