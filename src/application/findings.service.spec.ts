import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { Finding, FindingStatus } from '../domain/model/finding';
import type { FindingRepository } from '../domain/repositories/repositories';
import TOKENS from '../domain/repositories/tokens';
import { FindingsService } from './findings.service';

const makeFinding = (status: FindingStatus): Finding =>
  Object.assign(new Finding(), { id: 'f1', status });

describe('FindingsService', () => {
  let service: FindingsService;
  let repo: jest.Mocked<FindingRepository>;

  beforeEach(async () => {
    repo = {
      findById: jest.fn(),
      upsert: jest.fn(),
      findByIdentity: jest.fn(),
      findByIdentityAndBroker: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [FindingsService, { provide: TOKENS.FINDINGS, useValue: repo }],
    }).compile();

    service = moduleRef.get(FindingsService);
  });

  describe('markRemoving', () => {
    it('moves an EXPOSED finding to REMOVING and persists it', async () => {
      repo.findById.mockResolvedValue(makeFinding(FindingStatus.EXPOSED));
      repo.upsert.mockImplementation(async (f) => f);

      const result = await service.markRemoving('f1');

      expect(result.status).toBe(FindingStatus.REMOVING);
      expect(repo.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ status: FindingStatus.REMOVING }),
      );
    });

    it('allows removal from REAPPEARED', async () => {
      repo.findById.mockResolvedValue(makeFinding(FindingStatus.REAPPEARED));
      repo.upsert.mockImplementation(async (f) => f);

      const result = await service.markRemoving('f1');

      expect(result.status).toBe(FindingStatus.REMOVING);
    });

    it('throws NotFoundException when the finding does not exist', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.markRemoving('missing')).rejects.toBeInstanceOf(NotFoundException);
      expect(repo.upsert).not.toHaveBeenCalled();
    });

    it('rejects removal from a non-removable status (REMOVED)', async () => {
      repo.findById.mockResolvedValue(makeFinding(FindingStatus.REMOVED));

      await expect(service.markRemoving('f1')).rejects.toThrow(/cannot remove/);
      expect(repo.upsert).not.toHaveBeenCalled();
    });
  });
});
