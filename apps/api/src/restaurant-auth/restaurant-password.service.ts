import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import * as crypto from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { EmailService } from '../common/email/email.service.js';

const sha256 = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex');

const hashPassword = (password: string) =>
  argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

@Injectable()
export class RestaurantPasswordService {
  private readonly logger = new Logger(RestaurantPasswordService.name);

  constructor(
    private prisma: PrismaService,
    private email: EmailService,
    private config: ConfigService,
  ) {}

  async requestReset(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const member =
      user &&
      (await this.prisma.restaurantMember.findFirst({
        where: { userId: user.id, isActive: true },
      }));
    // Same answer either way, so nobody can discover which emails exist
    if (!user?.isActive || !member) return;

    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const token = crypto.randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const base = this.config.get<string>('FRONTEND_OWNER_URL', 'http://localhost:3002');
    void this.email
      .sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl: `${base}/reset-password?token=${token}`,
        expiresInMinutes: 15,
      })
      .catch((err) => this.logger.error('Failed to send reset email', err));
  }

  async reset(token: string, newPassword: string) {
    const found = await this.prisma.passwordResetToken.findFirst({
      where: { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!found || !found.user.isActive) {
      throw new BadRequestException('Invalid or expired reset link');
    }

    const passwordHash = await hashPassword(newPassword);
    await this.prisma.$transaction(async (tx) => {
      // Claim the token first so it can only be used once
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: found.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claimed.count !== 1) {
        throw new BadRequestException('Invalid or expired reset link');
      }
      await tx.user.update({ where: { id: found.userId }, data: { passwordHash } });
    });
  }

  async change(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const valid = await argon2
      .verify(user.passwordHash, currentPassword)
      .catch(() => false);
    if (!valid) throw new BadRequestException('Current password is incorrect');
    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(newPassword) },
    });
  }
}
