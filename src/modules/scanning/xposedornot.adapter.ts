import { Injectable } from '@nestjs/common';

import type { Broker } from '../../domain/model/broker';
import type { Finding } from '../../domain/model/finding';
import type { Identity } from '../../domain/model/identity';
import type { BrokerAdapter, FoundProfile } from '../../types/scanning';

interface XposedResponse {
  breaches?: string[][];
}

@Injectable()
export class XposedOrNotAdapter implements BrokerAdapter {
  async scan(identity: Identity, broker: Broker): Promise<FoundProfile[]> {
    const res = await fetch(`${broker.baseUrl}/check-email/${encodeURIComponent(identity.email)}`);
    if (res.status === 404) {
      return [];
    }
    if (!res.ok) {
      throw new Error(`xposedornot ${res.status}`);
    }
    const data = (await res.json()) as XposedResponse;
    const breaches = data.breaches?.[0] ?? [];
    return breaches.map((name) => ({
      externalProfileId: `xon:${name}`,
      profileUrl: 'https://xposedornot.com/breaches',
      matchedFields: { source: 'xposedornot', breach: name },
    }));
  }

  submitRemoval(finding: Finding): Promise<{ ok: boolean }> {
    throw new Error(`breach exposure cannot be opted out (${finding.id})`);
  }
}
