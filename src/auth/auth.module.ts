import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Consent } from './consent.entity';
import { JwtAuthGuard } from './jwt-auth.guard';
import { User } from './user.entity';
@Module({ imports: [TypeOrmModule.forFeature([User, Consent]), JwtModule.register({ global: true, secret: process.env.JWT_SECRET ?? 'dev-secret', signOptions: { expiresIn: '7d' } })], controllers: [AuthController], providers: [AuthService, JwtAuthGuard], exports: [JwtAuthGuard, TypeOrmModule] })
export class AuthModule {}
