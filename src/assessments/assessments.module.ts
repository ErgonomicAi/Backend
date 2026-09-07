import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../storage/storage.module';
import { AssessmentsController } from './assessments.controller';
import { AssessmentsService } from './assessments.service';
import { AssessmentTemplate, AnalysisJob } from './entities';
import { AdminGuard } from './roles.guard';
import { SeedService } from './seed.service';
import { ContentModule } from '../content/content.module';
@Module({ imports: [TypeOrmModule.forFeature([AssessmentTemplate, AnalysisJob]), AuthModule, StorageModule, ContentModule], controllers: [AssessmentsController], providers: [AssessmentsService, SeedService, AdminGuard] }) export class AssessmentsModule {}
