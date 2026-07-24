import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RemovalRequest } from '../../domain/model/removal_request';
import type { RemovalRequestRepository } from '../../domain/repositories/repositories';

@Injectable()
export class TypeormRemovalRequestRepository implements RemovalRequestRepository {
  constructor(
    @InjectRepository(RemovalRequest)
    private readonly repo: Repository<RemovalRequest>,
  ) {}

  save(request: RemovalRequest): Promise<RemovalRequest> {
    return this.repo.save(request);
  }

  findByFinding(findingId: string): Promise<RemovalRequest | null> {
    return this.repo.findOne({ where: { findingId } });
  }
}
