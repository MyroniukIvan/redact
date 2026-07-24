import { Inject, Injectable } from '@nestjs/common';

import { Broker } from '../domain/model/broker';
import type { BrokerRepository } from '../domain/repositories/repositories';
import TOKENS from '../domain/repositories/tokens';

@Injectable()
export class BrokerService {
  constructor(
    @Inject(TOKENS.BROKER)
    private readonly brokers: BrokerRepository,
  ) {}

  listAll(): Promise<Broker[]> {
    return this.brokers.findAll();
  }

  getById(id: string): Promise<Broker | null> {
    return this.brokers.findById(id);
  }

  create(
    data: Pick<Broker, 'key' | 'name' | 'baseUrl' | 'optOutMethod' | 'automatable'>,
  ): Promise<Broker> {
    const broker = Object.assign(new Broker(), data);
    return this.brokers.save(broker);
  }
}
