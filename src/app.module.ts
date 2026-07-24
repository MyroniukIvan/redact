import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { ApplicationModule } from './application/application.module';
import { NODE_ENV } from './types/application';
import { HealthModule } from './modules/health/health.module';
import { ScanningModule } from './modules/scanning/scanning.module';
import { BrokerMockModule } from './modules/broker-mock/broker-mock.module';
import { IdentitiesModule } from './modules/identities/identities.module';
import { BrokersModule } from './modules/brokers/brokers.module';
import { RemovalModule } from './modules/removal/removal.module';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5432')),
        username: config.get<string>('DB_USER', 'redact'),
        password: config.get<string>('DB_PASSWORD', 'redact'),
        database: config.get<string>('DB_NAME', 'redact'),
        autoLoadEntities: true,
        synchronize: config.get<string>('NODE_ENV') === NODE_ENV.DEVELOPMENT,
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: Number(config.get<string>('REDIS_PORT', '6379')),
          ...(config.get<string>('REDIS_PASSWORD')
            ? { password: config.get<string>('REDIS_PASSWORD') }
            : {}),
        },
      }),
    }),
    InfrastructureModule,
    ApplicationModule,
    HealthModule,
    IdentitiesModule,
    BrokersModule,
    ScanningModule,
    RemovalModule,
    BrokerMockModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
