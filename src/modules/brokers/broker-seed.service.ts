import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { OptOutMethod } from '../../domain/model/broker';
import { BrokerService } from '../../application/broker.service';

@Injectable()
export class BrokerSeedService implements OnModuleInit {
  constructor(
    private readonly brokers: BrokerService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const existing = await this.brokers.listAll();
    const keys = new Set(existing.map((broker) => broker.key));
    const selfBaseUrl = this.config.get<string>('SELF_BASE_URL', 'http://localhost:3000');

    if (!keys.has('mock-people-search')) {
      await this.brokers.create({
        key: 'mock-people-search',
        name: 'Mock People Search',
        baseUrl: `${selfBaseUrl}/broker-mock`,
        optOutMethod: OptOutMethod.FORM,
        automatable: true,
      });
    }

    if (!keys.has('xposedornot')) {
      await this.brokers.create({
        key: 'xposedornot',
        name: 'XposedOrNot (breaches)',
        baseUrl: this.config.get<string>('XPOSEDORNOT_URL', 'https://api.xposedornot.com/v1'),
        optOutMethod: OptOutMethod.AUTO,
        automatable: false,
      });
    }

    if (!keys.has('leakcheck')) {
      await this.brokers.create({
        key: 'leakcheck',
        name: 'LeakCheck (breaches)',
        baseUrl: this.config.get<string>('LEAKCHECK_URL', 'https://leakcheck.io/api'),
        optOutMethod: OptOutMethod.AUTO,
        automatable: false,
      });
    }
  }
}
