import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateProjectDto, UpdateProjectDto } from './project.dto.js';
import { Project } from './project.entity.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
    private readonly dataSource: DataSource,
  ) {}

  findPublished() {
    return this.repo.find({ where: { published: true }, order: { position: 'ASC', createdAt: 'ASC' } });
  }

  findAll() {
    return this.repo.find({ order: { position: 'ASC', createdAt: 'ASC' } });
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.repo.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Projet introuvable.');
    return project;
  }

  count() {
    return this.repo.count();
  }

  async create(dto: CreateProjectDto): Promise<Project> {
    await this.assertSlugFree(dto.slug);
    const last = await this.repo.find({ order: { position: 'DESC' }, take: 1 });
    const project = this.repo.create({ ...dto, position: (last[0]?.position ?? -1) + 1 });
    return this.repo.save(project);
  }

  async update(id: string, dto: UpdateProjectDto): Promise<Project> {
    const project = await this.findOne(id);
    if (dto.slug && dto.slug !== project.slug) await this.assertSlugFree(dto.slug);
    Object.assign(project, dto);
    return this.repo.save(project);
  }

  async remove(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException('Projet introuvable.');
  }

  /** Range les projets dans l'ordre des identifiants donnés. */
  async reorder(ids: string[]): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      for (const [position, id] of ids.entries()) {
        await manager.update(Project, { id }, { position });
      }
    });
  }

  /** Crée ou met à jour un projet repéré par son slug (données de départ). */
  async upsertBySlug(dto: CreateProjectDto): Promise<Project> {
    const existing = await this.repo.findOne({ where: { slug: dto.slug } });
    return existing ? this.update(existing.id, dto) : this.create(dto);
  }

  private async assertSlugFree(slug: string) {
    if (await this.repo.exists({ where: { slug } })) {
      throw new ConflictException('Un autre projet utilise déjà cette adresse.');
    }
  }
}
