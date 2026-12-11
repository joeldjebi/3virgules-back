import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ContactService } from './contact.service.js';
import { SendMessageDto } from './send-message.dto.js';

@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { ttl: 60_000, limit: 3 } })
  async send(@Body() dto: SendMessageDto) {
    await this.contact.send(dto);
    return { ok: true };
  }
}
