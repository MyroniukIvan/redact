import { Inject, Injectable } from '@nestjs/common';

import { Identity } from '../domain/model/identity';
import type { IdentityRepository } from '../domain/repositories/repositories';
import TOKENS from '../domain/repositories/tokens';

@Injectable()
export class IdentityService {
  constructor(
    @Inject(TOKENS.IDENTITY)
    private readonly identities: IdentityRepository,
  ) {}

  create(data: Pick<Identity, 'fullName' | 'email' | 'city'>): Promise<Identity> {
    const identity = Object.assign(new Identity(), data);
    return this.identities.save(identity);
  }

  getById(id: string): Promise<Identity | null> {
    return this.identities.findById(id);
  }

  listAll(): Promise<Identity[]> {
    return this.identities.findAll();
  }
}
