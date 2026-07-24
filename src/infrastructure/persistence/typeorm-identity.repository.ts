import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Identity } from '../../domain/model/identity';
import type { IdentityRepository } from '../../domain/repositories/repositories';

@Injectable()
export class TypeormIdentityRepository implements IdentityRepository {
  constructor(
    @InjectRepository(Identity)
    private readonly repo: Repository<Identity>,
  ) {}

  save(identity: Identity): Promise<Identity> {
    return this.repo.save(identity);
  }

  findById(id: string): Promise<Identity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findAll(): Promise<Identity[]> {
    return this.repo.find();
  }
}
