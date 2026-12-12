import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter!: Transporter;
  private fromAddress = 'no-reply@hospitality.local';

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    const provider = this.config.get<string>('EMAIL_PROVIDER', 'ethereal');

    if (provider === 'gmail') {
      const user = this.config.getOrThrow<string>('GMAIL_USER');
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user,
          pass: this.config.getOrThrow<string>('GMAIL_APP_PASSWORD'),
        },
      });
      this.fromAddress = user;
      await this.transporter.verify();
      this.logger.log(`📧 Gmail ready: ${user}`);
    } else if (provider === 'ethereal') {
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
      this.fromAddress = testAccount.user;
      this.logger.log(`📧 Ethereal mail ready: ${testAccount.user}`);
    } else {
      throw new Error(`EMAIL_PROVIDER=${provider} is not supported`);
    }
  }

  async sendPasswordResetEmail(params: {
    to: string;
    name: string;
    resetUrl: string;
    expiresInMinutes: number;
  }) {
    const { to, name, resetUrl, expiresInMinutes } = params;

    const html = `
      <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #171717;">
        <h1 style="font-size: 22px;">Reset your password</h1>
        <p>Hi ${name},</p>
        <p>We received a request to reset your password.</p>
        <p style="margin: 32px 0;">
          <a href="${resetUrl}" style="background: #171717; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #737373; word-break: break-all;">
          Or open this link: ${resetUrl}
        </p>
        <p style="font-size: 13px; color: #737373;">
          This link expires in ${expiresInMinutes} minutes. If you didn't request this, ignore this email.
        </p>
      </div>
    `;

    const info = await this.transporter.sendMail({
      from: `"Restaurant Platform" <${this.fromAddress}>`,
      to,
      subject: 'Reset your password',
      html,
    });

    this.logger.log(`📧 Password reset email sent to ${to}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) this.logger.log(`👀 Preview: ${previewUrl}`);

    return info;
  }
}