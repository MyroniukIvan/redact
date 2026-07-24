import { Test } from '@nestjs/testing';

import { BrokerService } from '../../application/broker.service';
import { FindingsService } from '../../application/findings.service';
import { IdentityService } from '../../application/identity.service';
import { Broker } from '../../domain/model/broker';
import { Finding, FindingStatus } from '../../domain/model/finding';
import { Identity } from '../../domain/model/identity';
import { HttpBrokerAdapter } from './http-broker.adapter';
import { LeakCheckAdapter } from './leakcheck.adapter';
import { ScanProcessor } from './scan.processor';
import { XposedOrNotAdapter } from './xposedornot.adapter';

const identity = Object.assign(new Identity(), { id: 'i1', fullName: 'A', email: 'a@b.com' });
const mockBroker = Object.assign(new Broker(), { id: 'b1', key: 'mock-people-search', baseUrl: 'http://x' });

const job = (identityId: string, brokerId: string) =>
  ({ data: { identityId, brokerId } }) as never;

describe('ScanProcessor', () => {
  let processor: ScanProcessor;
  let findings: { findByIdentityAndBroker: jest.Mock; upsert: jest.Mock };
  let brokers: { getById: jest.Mock };
  let http: { scan: jest.Mock };
  let xposed: { scan: jest.Mock };

  beforeEach(async () => {
    findings = { findByIdentityAndBroker: jest.fn().mockResolvedValue([]), upsert: jest.fn(async (f) => f) };
    brokers = { getById: jest.fn().mockResolvedValue(mockBroker) };
    http = { scan: jest.fn().mockResolvedValue([]) };
    xposed = { scan: jest.fn().mockResolvedValue([]) };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ScanProcessor,
        { provide: IdentityService, useValue: { getById: jest.fn().mockResolvedValue(identity) } },
        { provide: BrokerService, useValue: brokers },
        { provide: FindingsService, useValue: findings },
        { provide: HttpBrokerAdapter, useValue: http },
        { provide: XposedOrNotAdapter, useValue: xposed },
        { provide: LeakCheckAdapter, useValue: { scan: jest.fn().mockResolvedValue([]) } },
      ],
    }).compile();

    processor = moduleRef.get(ScanProcessor);
  });

  it('creates an EXPOSED finding for a newly found profile', async () => {
    http.scan.mockResolvedValue([{ externalProfileId: 'p1', profileUrl: 'u', matchedFields: {} }]);

    await processor.process(job('i1', 'b1'));

    expect(findings.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ externalProfileId: 'p1', status: FindingStatus.EXPOSED }),
    );
  });

  it('flips a REMOVED finding to REAPPEARED when found again', async () => {
    http.scan.mockResolvedValue([{ externalProfileId: 'p1', profileUrl: 'u', matchedFields: {} }]);
    const removed = Object.assign(new Finding(), { externalProfileId: 'p1', status: FindingStatus.REMOVED });
    findings.findByIdentityAndBroker.mockResolvedValue([removed]);

    await processor.process(job('i1', 'b1'));

    expect(removed.status).toBe(FindingStatus.REAPPEARED);
  });

  it('verifies removal: a REMOVING finding no longer found becomes REMOVED', async () => {
    http.scan.mockResolvedValue([]);
    const removing = Object.assign(new Finding(), { externalProfileId: 'gone', status: FindingStatus.REMOVING });
    findings.findByIdentityAndBroker.mockResolvedValue([removing]);

    await processor.process(job('i1', 'b1'));

    expect(removing.status).toBe(FindingStatus.REMOVED);
  });

  it('routes the xposedornot broker to the XposedOrNot adapter', async () => {
    brokers.getById.mockResolvedValue(
      Object.assign(new Broker(), { id: 'b2', key: 'xposedornot', baseUrl: 'x' }),
    );

    await processor.process(job('i1', 'b2'));

    expect(xposed.scan).toHaveBeenCalled();
    expect(http.scan).not.toHaveBeenCalled();
  });
});
