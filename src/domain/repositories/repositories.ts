import type { Broker } from '../model/broker';
import type { Finding } from '../model/finding';
import type { Identity } from '../model/identity';
import type { RemovalRequest } from '../model/removal_request';

export interface IdentityRepository {
  save(identity: Identity): Promise<Identity>;
  findById(id: string): Promise<Identity | null>;
  findAll(): Promise<Identity[]>;
}

export interface BrokerRepository {
  findAll(): Promise<Broker[]>;
  findById(id: string): Promise<Broker | null>;
  save(broker: Broker): Promise<Broker>;
}

export interface FindingRepository {
  upsert(finding: Finding): Promise<Finding>;
  findById(id: string): Promise<Finding | null>;
  findByIdentity(identityId: string): Promise<Finding[]>;
  findByIdentityAndBroker(identityId: string, brokerId: string): Promise<Finding[]>;
}

export interface RemovalRequestRepository {
  save(request: RemovalRequest): Promise<RemovalRequest>;
  findByFinding(findingId: string): Promise<RemovalRequest | null>;
}
