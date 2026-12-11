import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ContactModule } from '../contact/contact.module.js';
import { WaitlistModule } from '../waitlist/waitlist.module.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [AuthModule, WaitlistModule, ContactModule],
  controllers: [AdminController],
})
export class AdminModule {}
