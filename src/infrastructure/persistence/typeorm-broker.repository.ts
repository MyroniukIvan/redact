import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Broker } from '../../domain/model/broker';
import type { BrokerRepository } from '../../domain/repositories/repositories';

@Injectable()
export class TypeormBrokerRepository implements BrokerRepository {
  constructor(
    @InjectRepository(Broker)
    private readonly repo: Repository<Broker>,
  ) {}

  findAll(): Promise<Broker[]> {
    return this.repo.find();
  }

  findById(id: string): Promise<Broker | null> {
    return this.repo.findOne({ where: { id } });
  }

  save(broker: Broker): Promise<Broker> {
    return this.repo.save(broker);
  }
}
