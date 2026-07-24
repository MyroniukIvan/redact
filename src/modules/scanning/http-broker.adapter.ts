import { Injectable } from '@nestjs/common';

import type { Broker } from '../../domain/model/broker';
import type { Finding } from '../../domain/model/finding';
import type { Identity } from '../../domain/model/identity';
import type { BrokerAdapter, FoundProfile } from '../../types/scanning';

interface BrokerSearchResponse {
  profiles: FoundProfile[];
}

@Injectable()
export class HttpBrokerAdapter implements BrokerAdapter {
  async scan(identity: Identity, broker: Broker): Promise<FoundProfile[]> {
    const query = encodeURIComponent(identity.fullName);
    const res = await fetch(`${broker.baseUrl}/search?q=${query}`);
    if (!res.ok) {
      throw new Error(`broker search failed: ${res.status}`);
    }
    const data = (await res.json()) as BrokerSearchResponse;
    return data.profiles ?? [];
  }

  submitRemoval(finding: Finding): Promise<{ ok: boolean }> {
    throw new Error(`submitRemoval not implemented for finding ${finding.id}`);
  }
}
