import { Module } from '@nestjs/common';
import { BrokerMockService } from './broker-mock.service';
import { BrokerMockController } from './broker-mock.controller';

@Module({
  controllers: [BrokerMockController],
  providers: [BrokerMockService],
})
export class BrokerMockModule {}
