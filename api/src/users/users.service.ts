import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

const USER_COLUMNS = 'id, name, email, role, "createdAt"';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    try {
          const { rows } = await this.prisma.pool.query(
      `INSERT INTO "User" (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'student'))
      RETURNING ${USER_COLUMNS}`,
      [dto.name, dto.email.toLowerCase(), dto.password, dto.role ?? null],
    );
      return rows[0];
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === '23505') {
        throw new BadRequestException('Email is already in use');
      }
      throw err;
    }
  }

  async findAll() {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${USER_COLUMNS} FROM "User" ORDER BY id ASC`,
    );
    return rows;
  }

  async findOne(id: number) {
    const { rows } = await this.prisma.pool.query(
      `SELECT ${USER_COLUMNS} FROM "User" WHERE id = $1`,
      [id],
    );
    if (!rows[0]) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return rows[0];
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);
    try {
      const { rows } = await this.prisma.pool.query(
        `UPDATE "User"
         SET name = COALESCE($1, name),
             email = COALESCE($2, email)
         WHERE id = $3
         RETURNING ${USER_COLUMNS}`,
        [dto.name ?? null, dto.email ? dto.email.toLowerCase() : null, id],
      );
      return rows[0];
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === '23505') {
        throw new BadRequestException('Email is already in use');
      }
      throw err;
    }
  }

  async remove(id: number): Promise<void> {
    const { rowCount } = await this.prisma.pool.query(
      `DELETE FROM "User" WHERE id = $1`,
      [id],
    );
    if (!rowCount) {
      throw new NotFoundException(`User #${id} not found`);
    }
  }
}