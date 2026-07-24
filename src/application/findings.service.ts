import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { Finding, FindingStatus } from '../domain/model/finding';
import * as repositories from '../domain/repositories/repositories';
import TOKENS from '../domain/repositories/tokens';

@Injectable()
export class FindingsService {
  constructor(
    @Inject(TOKENS.FINDINGS)
    private readonly findings: repositories.FindingRepository,
  ) {}

  findById(id: string): Promise<Finding | null> {
    return this.findings.findById(id);
  }

  findByIdentity(identityId: string): Promise<Finding[]> {
    return this.findings.findByIdentity(identityId);
  }

  findByIdentityAndBroker(identityId: string, brokerId: string): Promise<Finding[]> {
    return this.findings.findByIdentityAndBroker(identityId, brokerId);
  }

  upsert(finding: Finding): Promise<Finding | null> {
    return this.findings.upsert(finding);
  }

  async markRemoving(id: string): Promise<Finding> {
    const finding = await this.findings.findById(id);
    if (!finding) {
      throw new NotFoundException(`finding ${id} not found`);
    }
    if (finding.status !== FindingStatus.EXPOSED && finding.status !== FindingStatus.REAPPEARED) {
      throw new Error(`cannot remove a finding in status ${finding.status}`);
    }
    finding.status = FindingStatus.REMOVING;
    return this.findings.upsert(finding);
  }
}
