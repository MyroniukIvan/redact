import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { IdentityService } from '../../application/identity.service';
import { ScanProducer } from './scan.producer';

@Injectable()
export class ScanScheduler {
  private readonly logger = new Logger(ScanScheduler.name);

  constructor(
    private readonly identities: IdentityService,
    private readonly producer: ScanProducer,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async reScanAll(): Promise<void> {
    const identities = await this.identities.listAll();
    this.logger.log(`re-scan: enqueuing ${identities.length} identities`);
    for (const identity of identities) {
      await this.producer.enqueueForIdentity(identity.id);
    }
  }
}
