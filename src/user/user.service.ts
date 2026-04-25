import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async create(data: CreateUserDto) {
    try {
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await this.prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
        },
      });

      return this.withoutPassword(user);
    } catch (error) {
      this.handleUniqueEmailError(error);
    }
  }

  async findAll(query: { name?: string; email?: string }) {
    const users = await this.prisma.user.findMany({
      where: {
        name: query.name ? { contains: query.name } : undefined,
        email: query.email ? { contains: query.email } : undefined,
      },
    });

    return users.map((user) => this.withoutPassword(user));
  }

  async login(data: LoginUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user?.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const safeUser = this.withoutPassword(user);
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user: safeUser,
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.withoutPassword(user);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'User deleted' };
  }

  async update(id: number, data: UpdateUserDto) {
    await this.findOne(id);

    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
        },
      });

      return this.withoutPassword(user);
    } catch (error) {
      this.handleUniqueEmailError(error);
    }
  }

  private withoutPassword<T extends { password: string | null }>(user: T) {
    const { password, ...safeUser } = user;

    return safeUser;
  }

  private handleUniqueEmailError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Email already exists');
    }

    throw error;
  }
}
