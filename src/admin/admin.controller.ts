import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AdminGuard } from '../auth/admin.guard.js';
import { ContactService } from '../contact/contact.service.js';
import { ProjectsService } from '../projects/projects.service.js';
import { WaitlistService } from '../waitlist/waitlist.service.js';
import { MessagesQueryDto, SetReadDto, WaitlistQueryDto } from './admin-query.dto.js';
import { toCsv } from './csv.js';

@Controller('admin')
@UseGuards(AdminGuard)
@SkipThrottle()
export class AdminController {
  constructor(
    private readonly waitlist: WaitlistService,
    private readonly contact: ContactService,
    private readonly projects: ProjectsService,
  ) {}

  @Get('stats')
  async stats() {
    const [projects, waitlist, messages, unreadMessages] = await Promise.all([
      this.projects.count(),
      this.waitlist.count(),
      this.contact.count(),
      this.contact.countUnread(),
    ]);
    return { projects, waitlist, messages, unreadMessages };
  }

  @Get('waitlist')
  async listWaitlist(@Query() query: WaitlistQueryDto) {
    const [items, total] = await this.waitlist.findPage(query.page, query.pageSize, query.search);
    return { items, total, page: query.page, pageSize: query.pageSize };
  }

  @Get('waitlist/export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="liste-attente.csv"')
  async exportWaitlist() {
    const entries = await this.waitlist.findAll();
    return toCsv(
      ['E-mail', 'Nom', 'Inscrit le'],
      entries.map((e) => [e.email, e.name, e.createdAt.toISOString()]),
    );
  }

  @Delete('waitlist/:id')
  @HttpCode(204)
  async removeWaitlistEntry(@Param('id', ParseUUIDPipe) id: string) {
    if (!(await this.waitlist.remove(id))) throw new NotFoundException();
  }

  @Get('messages')
  async listMessages(@Query() query: MessagesQueryDto) {
    const [items, total] = await this.contact.findPage(query.page, query.pageSize, query.unread);
    return { items, total, page: query.page, pageSize: query.pageSize };
  }

  @Patch('messages/:id')
  async setMessageRead(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SetReadDto) {
    const message = await this.contact.setRead(id, dto.read);
    if (!message) throw new NotFoundException();
    return message;
  }

  @Delete('messages/:id')
  @HttpCode(204)
  async removeMessage(@Param('id', ParseUUIDPipe) id: string) {
    if (!(await this.contact.remove(id))) throw new NotFoundException();
  }
}
