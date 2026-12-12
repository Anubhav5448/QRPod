import { Module } from '@nestjs/common';
import { OwnerSettingsController } from './owner-settings.controller.js';

@Module({
  controllers: [OwnerSettingsController],
})
export class OwnerSettingsModule {}
