import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { RestaurantAuthController } from './restaurant-auth.controller.js';
import { RestaurantAuthService } from './restaurant-auth.service.js';
import { RestaurantJwtStrategy } from './strategies/restaurant-jwt.strategy.js';

import { RestaurantPasswordController } from './restaurant-password.controller.js';
import { RestaurantPasswordService } from './restaurant-password.service.js';

@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [RestaurantAuthController, RestaurantPasswordController],
  providers: [
    RestaurantAuthService,
    RestaurantPasswordService,
    RestaurantJwtStrategy,
  ],
})
export class RestaurantAuthModule {}