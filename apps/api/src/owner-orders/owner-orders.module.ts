import { Module } from '@nestjs/common';
import { OwnerOrdersController } from './owner-orders.controller.js';
import { OwnerOrdersService } from './owner-orders.service.js';
import { PublicOrdersModule } from '../public-orders/public-orders.module.js';

@Module({
  imports: [PublicOrdersModule],
  controllers: [OwnerOrdersController],
  providers: [OwnerOrdersService],
})
export class OwnerOrdersModule {}