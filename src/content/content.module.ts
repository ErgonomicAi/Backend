import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { AdminGuard } from '../assessments/roles.guard';
import { ContentController } from './content.controller';
import { ContentItem } from './content.entity';
import { ContentService } from './content.service';
@Module({ imports: [TypeOrmModule.forFeature([ContentItem]), AuthModule], controllers: [ContentController], providers: [ContentService, AdminGuard], exports: [ContentService] }) export class ContentModule {}
