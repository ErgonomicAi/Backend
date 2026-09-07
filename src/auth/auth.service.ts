import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consent } from './consent.entity';
import { LoginDto, RegisterDto } from './dto';
import { User } from './user.entity';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private users: Repository<User>, @InjectRepository(Consent) private consents: Repository<Consent>, private jwt: JwtService, private config: ConfigService) {}
  async register(dto: RegisterDto) {
    if (await this.users.existsBy({ email: dto.email.toLowerCase() })) throw new ConflictException('Email already registered');
    const email = dto.email.toLowerCase();
    const role = email === this.config.get('ADMIN_EMAIL', '').toLowerCase() ? 'admin' : 'user';
    const user = await this.users.save(this.users.create({ name: dto.name, email, role, passwordHash: await bcrypt.hash(dto.password, 12) }));
    await this.consents.save(this.consents.create({ user, documentVersion: dto.termsVersion, photoStorageAccepted: true }));
    return this.token(user);
  }
  async login(dto: LoginDto) {
    const user = await this.users.findOneBy({ email: dto.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return this.token(user);
  }
  async profile(userId: string) { const user = await this.users.findOneBy({ id: userId }); if (!user) throw new UnauthorizedException(); return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }; }
  private token(user: User) { return { accessToken: this.jwt.sign({ sub: user.id, role: user.role }), user: { id: user.id, name: user.name, email: user.email, role: user.role } }; }
}
