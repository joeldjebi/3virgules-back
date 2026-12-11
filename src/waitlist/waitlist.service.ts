import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { JoinWaitlistDto } from './join-waitlist.dto.js';
import { WaitlistEntry } from './waitlist-entry.entity.js';

@Injectable()
export class WaitlistService {
  constructor(
    @InjectRepository(WaitlistEntry)
    private readonly repo: Repository<WaitlistEntry>,
  ) {}

  /**
   * Inscrit une adresse. Une adresse déjà inscrite ne crée pas de doublon,
   * et la réponse est identique, pour ne pas révéler qui est inscrit.
   */
  async join(dto: JoinWaitlistDto): Promise<void> {
    if (dto.website) return; // robot : on ignore sans le signaler
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) return;
    await this.repo.save(this.repo.create({ email: dto.email, name: dto.name || null }));
  }

  findPage(page: number, pageSize: number, search?: string) {
    return this.repo.findAndCount({
      where: search ? [{ email: ILike(`%${search}%`) }, { name: ILike(`%${search}%`) }] : {},
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
  }

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  count() {
    return this.repo.count();
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
