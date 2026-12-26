import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto, UserRoleDto } from '../users/dto/create-user.dto.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateUserDto) {
  const user = await this.usersService.create({
    ...dto,
    role: 'student' as UserRoleDto,
  });
  return this.issueToken(user);
}

  async login(dto: LoginDto) {
    const record = await this.usersService.findByEmailForAuth(dto.email);
    if (!record) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, record.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _password, ...user } = record;
    return this.issueToken(user);
  }

  private issueToken(user: {
    id: number;
    name: string;
    email: string;
    role: string;
    createdAt: Date | string;
  }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user,
    };
  }
}