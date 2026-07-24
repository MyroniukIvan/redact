import { Inject, Injectable } from '@nestjs/common';

import { RemovalRequest } from '../domain/model/removal_request';
import type { RemovalRequestRepository } from '../domain/repositories/repositories';
import TOKENS from '../domain/repositories/tokens';

@Injectable()
export class RemovalRequestService {
  constructor(
    @Inject(TOKENS.REMOVAL_REQUEST)
    private readonly requests: RemovalRequestRepository,
  ) {}

  save(request: RemovalRequest): Promise<RemovalRequest> {
    return this.requests.save(request);
  }

  getByFinding(findingId: string): Promise<RemovalRequest | null> {
    return this.requests.findByFinding(findingId);
  }
}
