import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MailService } from './mail.service';
import { SendEmailDto } from './dto/send-email.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Mail')
@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Get('test')
  @ApiOperation({ summary: 'Test email configuration' })
  @ApiResponse({ status: 200, description: 'Connection test result' })
  async testConnection() {
    const isConnected = await this.mailService.testConnection();
    return {
      status: isConnected ? 'ok' : 'failed',
      message: isConnected
        ? 'Email service is configured correctly'
        : 'Email service connection failed',
    };
  }

  @Post('send')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send custom email (Admin only)' })
  @ApiResponse({ status: 200, description: 'Email sent successfully' })
  async sendEmail(@Body() sendEmailDto: SendEmailDto) {
    await this.mailService.sendMail({
      to: sendEmailDto.to,
      subject: sendEmailDto.subject,
      template: sendEmailDto.template || 'default',
      context: sendEmailDto.context || {},
      cc: sendEmailDto.cc,
      bcc: sendEmailDto.bcc,
      attachments: sendEmailDto.attachments,
    });

    return {
      message: 'Email sent successfully',
    };
  }
}
