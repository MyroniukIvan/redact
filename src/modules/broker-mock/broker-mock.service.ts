import { Injectable } from '@nestjs/common';

export interface MockProfile {
  externalProfileId: string;
  profileUrl: string;
  matchedFields: Record<string, unknown>;
}

@Injectable()
export class BrokerMockService {
  private readonly removed = new Set<string>();

  search(query: string): { profiles: MockProfile[] } {
    return {
      profiles: this.seedFor(query).filter(
        (profile) => !this.removed.has(profile.externalProfileId),
      ),
    };
  }

  optOut(externalProfileId: string): { ok: boolean } {
    this.removed.add(externalProfileId);
    return { ok: true };
  }

  private seedFor(query: string): MockProfile[] {
    const slug = encodeURIComponent(query || 'unknown');
    return [
      {
        externalProfileId: `${slug}-1`,
        profileUrl: `https://mock.broker/p/${slug}-1`,
        matchedFields: { name: query, city: 'New York' },
      },
      {
        externalProfileId: `${slug}-2`,
        profileUrl: `https://mock.broker/p/${slug}-2`,
        matchedFields: { name: query, phone: '(917) 555-5555' },
      },
    ];
  }
}
