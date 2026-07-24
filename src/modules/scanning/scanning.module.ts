import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ApplicationModule } from '../../application/application.module';
import { HttpBrokerAdapter } from './http-broker.adapter';
import { XposedOrNotAdapter } from './xposedornot.adapter';
import { LeakCheckAdapter } from './leakcheck.adapter';
import { ScanProducer } from './scan.producer';
import { ScanProcessor } from './scan.processor';
import { ScanScheduler } from './scan.scheduler';

@Module({
  imports: [BullModule.registerQueue({ name: 'scan' }), ApplicationModule],
  providers: [
    ScanProducer,
    ScanProcessor,
    ScanScheduler,
    HttpBrokerAdapter,
    XposedOrNotAdapter,
    LeakCheckAdapter,
  ],
  exports: [ScanProducer],
})
export class ScanningModule {}
