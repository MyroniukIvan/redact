import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

import { BrokerService } from '../../application/broker.service';
import { FindingsService } from '../../application/findings.service';
import { IdentityService } from '../../application/identity.service';
import type { Broker } from '../../domain/model/broker';
import { Finding, FindingStatus } from '../../domain/model/finding';
import type { BrokerAdapter, ScanJob } from '../../types/scanning';
import { HttpBrokerAdapter } from './http-broker.adapter';
import { XposedOrNotAdapter } from './xposedornot.adapter';
import { LeakCheckAdapter } from './leakcheck.adapter';

@Processor('scan', { concurrency: 5 })
export class ScanProcessor extends WorkerHost {
  constructor(
    private readonly identities: IdentityService,
    private readonly brokers: BrokerService,
    private readonly findings: FindingsService,
    private readonly http: HttpBrokerAdapter,
    private readonly xposed: XposedOrNotAdapter,
    private readonly leakcheck: LeakCheckAdapter,
  ) {
    super();
  }

  private adapterFor(broker: Broker): BrokerAdapter {
    switch (broker.key) {
      case 'xposedornot':
        return this.xposed;
      case 'leakcheck':
        return this.leakcheck;
      default:
        return this.http;
    }
  }

  async process(job: Job<ScanJob>): Promise<void> {
    const { identityId, brokerId } = job.data;

    const identity = await this.identities.getById(identityId);
    const broker = await this.brokers.getById(brokerId);
    if (!identity || !broker) {
      return;
    }

    const found = await this.adapterFor(broker).scan(identity, broker);
    const foundIds = new Set(found.map((profile) => profile.externalProfileId));

    const existing = await this.findings.findByIdentityAndBroker(identityId, brokerId);
    const byExternalId = new Map(existing.map((finding) => [finding.externalProfileId, finding]));

    for (const profile of found) {
      const current = byExternalId.get(profile.externalProfileId);
      if (!current) {
        await this.findings.upsert(
          Object.assign(new Finding(), {
            identityId,
            brokerId,
            externalProfileId: profile.externalProfileId,
            profileUrl: profile.profileUrl,
            matchedFields: profile.matchedFields,
            status: FindingStatus.EXPOSED,
          }),
        );
      } else if (current.status === FindingStatus.REMOVED) {
        current.status = FindingStatus.REAPPEARED;
        await this.findings.upsert(current);
      }
    }

    for (const finding of existing) {
      if (finding.status === FindingStatus.REMOVING && !foundIds.has(finding.externalProfileId)) {
        finding.status = FindingStatus.REMOVED;
        await this.findings.upsert(finding);
      }
    }
  }
}
