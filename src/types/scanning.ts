import type { Broker } from '../domain/model/broker';
import type { Finding } from '../domain/model/finding';
import type { Identity } from '../domain/model/identity';

export interface FoundProfile {
  externalProfileId: string;
  profileUrl: string;
  matchedFields: Record<string, unknown>;
}

export interface BrokerAdapter {
  scan(identity: Identity, broker: Broker): Promise<FoundProfile[]>;
  submitRemoval(finding: Finding): Promise<{ ok: boolean }>;
}

export interface ScanJob {
  identityId: string;
  brokerId: string;
}
