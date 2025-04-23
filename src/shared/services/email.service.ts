import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { generateVerifyAccountTemplate } from '../templates/verify-account.template';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendEmail(
    to: string,
    subject: string,
    html: string,
    from = process.env.SMTP_FROM,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from,
        to,
        subject,
        html,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to send email: ${error.message}`,
      );
    }
  }

  async sendVerificationEmail(
    to: string,
    firstName: string,
    otp: string,
  ): Promise<void> {
    const html = generateVerifyAccountTemplate(firstName, otp);
    await this.sendEmail(to, 'Verify Your Account', html);
  }
}
