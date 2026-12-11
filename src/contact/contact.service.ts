import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactMessage } from './contact-message.entity.js';
import { SendMessageDto } from './send-message.dto.js';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactMessage)
    private readonly repo: Repository<ContactMessage>,
  ) {}

  async send(dto: SendMessageDto): Promise<void> {
    if (dto.website) return; // robot
    await this.repo.save(
      this.repo.create({ name: dto.name, email: dto.email, message: dto.message }),
    );
  }

  findPage(page: number, pageSize: number, unreadOnly: boolean) {
    return this.repo.findAndCount({
      where: unreadOnly ? { read: false } : {},
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
  }

  count() {
    return this.repo.count();
  }

  countUnread() {
    return this.repo.count({ where: { read: false } });
  }

  async setRead(id: string, read: boolean): Promise<ContactMessage | null> {
    const message = await this.repo.findOne({ where: { id } });
    if (!message) return null;
    message.read = read;
    return this.repo.save(message);
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
