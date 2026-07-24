import { Module } from '@nestjs/common';

import { ApplicationModule } from '../../application/application.module';
import { BrokersController } from './brokers.controller';
import { BrokerSeedService } from './broker-seed.service';

@Module({
  imports: [ApplicationModule],
  controllers: [BrokersController],
  providers: [BrokerSeedService],
})
export class BrokersModule {}
