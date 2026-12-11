import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ContactModule } from '../contact/contact.module.js';
import { ProjectsModule } from '../projects/projects.module.js';
import { WaitlistModule } from '../waitlist/waitlist.module.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [AuthModule, WaitlistModule, ContactModule, ProjectsModule],
  controllers: [AdminController],
})
export class AdminModule {}
