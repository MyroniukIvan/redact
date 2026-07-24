import { Module } from '@nestjs/common';

import { ApplicationModule } from '../../application/application.module';
import { ScanningModule } from '../scanning/scanning.module';
import { IdentitiesController } from './identities.controller';

@Module({
  imports: [ApplicationModule, ScanningModule],
  controllers: [IdentitiesController],
})
export class IdentitiesModule {}
