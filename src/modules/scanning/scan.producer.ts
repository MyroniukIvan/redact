import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

import { BrokerService } from '../../application/broker.service';
import type { ScanJob } from '../../types/scanning';

@Injectable()
export class ScanProducer {
  constructor(
    @InjectQueue('scan') private readonly queue: Queue<ScanJob>,
    private readonly brokers: BrokerService,
  ) {}

  async enqueueForIdentity(identityId: string): Promise<void> {
    const brokers = await this.brokers.listAll();
    await Promise.all(
      brokers.map((broker) =>
        this.queue.add(
          'scan',
          { identityId, brokerId: broker.id },
          {
            jobId: `scan:${identityId}:${broker.id}`,
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
            removeOnComplete: 1000,
            removeOnFail: 5000,
          },
        ),
      ),
    );
  }
}
