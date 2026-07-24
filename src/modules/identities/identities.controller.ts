import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { FindingsService } from '../../application/findings.service';
import { IdentityService } from '../../application/identity.service';
import { ScanProducer } from '../scanning/scan.producer';
import { CreateIdentityDto } from './dto/create-identity.dto';

@Controller('identities')
export class IdentitiesController {
  constructor(
    private readonly identities: IdentityService,
    private readonly findings: FindingsService,
    private readonly scan: ScanProducer,
  ) {}

  @Post()
  async create(@Body() dto: CreateIdentityDto) {
    const identity = await this.identities.create(dto);
    await this.scan.enqueueForIdentity(identity.id);
    return identity;
  }

  @Get()
  findAll() {
    return this.identities.listAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.identities.getById(id);
  }

  @Get(':id/findings')
  getFindings(@Param('id') id: string) {
    return this.findings.findByIdentity(id);
  }
}
