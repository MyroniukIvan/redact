import { Controller, Get, Param } from '@nestjs/common';

import { BrokerService } from '../../application/broker.service';

@Controller('brokers')
export class BrokersController {
  constructor(private readonly brokers: BrokerService) {}

  @Get()
  findAll() {
    return this.brokers.listAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.brokers.getById(id);
  }
}
