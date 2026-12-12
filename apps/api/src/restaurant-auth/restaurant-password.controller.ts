import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RestaurantPasswordService } from './restaurant-password.service.js';
import { RestaurantChangePasswordDto } from './dto/change-password.dto.js';
import { RestaurantForgotPasswordDto } from './dto/forgot-password.dto.js';
import { RestaurantResetPasswordDto } from './dto/reset-password.dto.js';
import { RestaurantMemberGuard } from './guards/restaurant-member.guard.js';
import { CurrentOwner } from './decorators/current-owner.decorator.js';
import type { RestaurantOwnerContext } from './decorators/current-owner.decorator.js';

@Controller('auth')
export class RestaurantPasswordController {
  constructor(private passwords: RestaurantPasswordService) {}

  @Post('forgot-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  async forgot(@Body() dto: RestaurantForgotPasswordDto) {
    await this.passwords.requestReset(dto.email);
    return { success: true };
  }

  @Post('reset-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async reset(@Body() dto: RestaurantResetPasswordDto) {
    await this.passwords.reset(dto.token, dto.newPassword);
    return { success: true };
  }

  @Post('change-password')
  @HttpCode(200)
  @UseGuards(RestaurantMemberGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async change(
    @Body() dto: RestaurantChangePasswordDto,
    @CurrentOwner() owner: RestaurantOwnerContext,
  ) {
    await this.passwords.change(owner.userId, dto.currentPassword, dto.newPassword);
    return { success: true };
  }
}
