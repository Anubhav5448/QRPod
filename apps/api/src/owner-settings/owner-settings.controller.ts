import { Body, Controller, ForbiddenException, Get, Patch, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RestaurantMemberGuard } from '../restaurant-auth/guards/restaurant-member.guard.js';
import { CurrentOwner } from '../restaurant-auth/decorators/current-owner.decorator.js';
import type { RestaurantOwnerContext } from '../restaurant-auth/decorators/current-owner.decorator.js';
import { UpdateSettingsDto } from './update-settings.dto.js';

const select = {
  name: true,
  phone: true,
  address: true,
  taxEnabled: true,
  taxRate: true,
  serviceChargeEnabled: true,
  serviceChargeRate: true,
};

@Controller('owner/settings')
@UseGuards(RestaurantMemberGuard)
export class OwnerSettingsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async get(@CurrentOwner() owner: RestaurantOwnerContext) {
    const data = await this.prisma.restaurant.findUniqueOrThrow({
      where: { id: owner.restaurantId },
      select,
    });
    return { success: true, data };
  }

  @Patch()
  async update(
    @CurrentOwner() owner: RestaurantOwnerContext,
    @Body() dto: UpdateSettingsDto,
  ) {
    if (owner.role !== 'OWNER' && owner.role !== 'MANAGER') {
      throw new ForbiddenException('Only owners and managers can change settings');
    }
    const data = await this.prisma.restaurant.update({
      where: { id: owner.restaurantId },
      data: dto,
      select,
    });
    return { success: true, data };
  }
}
