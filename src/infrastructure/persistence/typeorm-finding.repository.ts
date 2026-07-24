import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Finding } from '../../domain/model/finding';
import type { FindingRepository } from '../../domain/repositories/repositories';

@Injectable()
export class TypeormFindingRepository implements FindingRepository {
  constructor(
    @InjectRepository(Finding)
    private readonly repo: Repository<Finding>,
  ) {}

  findById(id: string): Promise<Finding | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByIdentity(identityId: string): Promise<Finding[]> {
    return this.repo.find({ where: { identityId } });
  }

  findByIdentityAndBroker(identityId: string, brokerId: string): Promise<Finding[]> {
    return this.repo.find({ where: { identityId, brokerId } });
  }

  upsert(finding: Finding): Promise<Finding> {
    return this.repo.save(finding);
  }
}
