import { Injectable } from '@nestjs/common';

import type { Broker } from '../../domain/model/broker';
import type { Finding } from '../../domain/model/finding';
import type { Identity } from '../../domain/model/identity';
import type { BrokerAdapter, FoundProfile } from '../../types/scanning';

interface LeakCheckResponse {
  success: boolean;
  found?: number;
  fields?: string[];
  sources?: Array<{ name: string; date: string }>;
}

@Injectable()
export class LeakCheckAdapter implements BrokerAdapter {
  async scan(identity: Identity, broker: Broker): Promise<FoundProfile[]> {
    const res = await fetch(`${broker.baseUrl}/public?check=${encodeURIComponent(identity.email)}`);
    if (!res.ok) {
      throw new Error(`leakcheck ${res.status}`);
    }
    const data = (await res.json()) as LeakCheckResponse;
    if (!data.success || !data.sources) {
      return [];
    }
    return data.sources.map((source) => ({
      externalProfileId: `lc:${source.name}`,
      profileUrl: 'https://leakcheck.io',
      matchedFields: {
        source: 'leakcheck',
        breach: source.name,
        date: source.date,
        leaked: data.fields ?? [],
      },
    }));
  }

  submitRemoval(finding: Finding): Promise<{ ok: boolean }> {
    throw new Error(`breach exposure cannot be opted out (${finding.id})`);
  }
}
