import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AssessmentsModule } from './assessments/assessments.module';
import { StorageModule } from './storage/storage.module';
import { ContentModule } from './content/content.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql', host: config.get('DATABASE_HOST', 'localhost'), port: Number(config.get('DATABASE_PORT', 3306)),
        username: config.get('DATABASE_USER'), password: config.get('DATABASE_PASSWORD'), database: config.get('DATABASE_NAME'),
        autoLoadEntities: true, synchronize: true,
      }),
    }),
    AuthModule, StorageModule, ContentModule, AssessmentsModule,
  ],
})
export class AppModule {}
