import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Broker } from '../domain/model/broker';
import { Finding } from '../domain/model/finding';
import { Identity } from '../domain/model/identity';
import { RemovalRequest } from '../domain/model/removal_request';
import TOKENS from '../domain/repositories/tokens';
import { TypeormBrokerRepository } from './persistence/typeorm-broker.repository';
import { TypeormFindingRepository } from './persistence/typeorm-finding.repository';
import { TypeormIdentityRepository } from './persistence/typeorm-identity.repository';
import { TypeormRemovalRequestRepository } from './persistence/typeorm-removal-request.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Identity, Broker, Finding, RemovalRequest])],
  providers: [
    { provide: TOKENS.IDENTITY, useClass: TypeormIdentityRepository },
    { provide: TOKENS.BROKER, useClass: TypeormBrokerRepository },
    { provide: TOKENS.FINDINGS, useClass: TypeormFindingRepository },
    { provide: TOKENS.REMOVAL_REQUEST, useClass: TypeormRemovalRequestRepository },
  ],
  exports: [TOKENS.IDENTITY, TOKENS.BROKER, TOKENS.FINDINGS, TOKENS.REMOVAL_REQUEST],
})
export class InfrastructureModule {}
