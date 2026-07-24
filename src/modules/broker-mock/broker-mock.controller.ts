import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { BrokerMockService } from './broker-mock.service';
import { OptOutDto } from './dto/opt-out.dto';

@Controller('broker-mock')
export class BrokerMockController {
  constructor(private readonly brokerMock: BrokerMockService) {}

  @Get('search')
  search(@Query('q') query: string) {
    return this.brokerMock.search(query);
  }

  @Post('opt-out')
  optOut(@Body() dto: OptOutDto) {
    return this.brokerMock.optOut(dto.externalProfileId);
  }
}
