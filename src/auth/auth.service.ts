import { Injectable } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { PrismaService } from 'src/common/database/prisma.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) { }

  create(createAuthDto: CreateAuthDto) {
    return 'This action adds a new auth';
  }

  async register(dto) {
    const existingUser = await this.prisma.auth.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    return this.prisma.auth.create({
      data: {
        email: dto.email,
        password: hashed,
        name: dto.name,
      },
    });
  }

  async Login(dto) {

    const user = await this.prisma.auth.findUnique({
      where: { email: dto.email },
    });


    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isMatched = await bcrypt.compare(dto.password, user.password);

    if (!isMatched) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

    return { token };
  }

}
