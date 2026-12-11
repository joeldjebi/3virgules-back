import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AdminGuard } from '../auth/admin.guard.js';
import { CreateProjectDto, ReorderProjectsDto, UpdateProjectDto } from './project.dto.js';
import { ProjectsService } from './projects.service.js';

/** Site public : uniquement les projets publiés. */
@Controller('projects')
export class PublicProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.findPublished();
  }
}

/** Console d'admin : tous les projets, brouillons compris. */
@Controller('admin/projects')
@UseGuards(AdminGuard)
@SkipThrottle()
export class AdminProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.findAll();
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projects.create(dto);
  }

  @Post('reorder')
  @HttpCode(204)
  async reorder(@Body() dto: ReorderProjectsDto) {
    await this.projects.reorder(dto.ids);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProjectDto) {
    return this.projects.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.projects.remove(id);
  }
}
