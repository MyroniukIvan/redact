import { Module } from '@nestjs/common';

import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { BrokerService } from './broker.service';
import { FindingsService } from './findings.service';
import { IdentityService } from './identity.service';
import { RemovalRequestService } from './removal-request.service';

@Module({
  imports: [InfrastructureModule],
  providers: [FindingsService, IdentityService, BrokerService, RemovalRequestService],
  exports: [FindingsService, IdentityService, BrokerService, RemovalRequestService],
})
export class ApplicationModule {}
