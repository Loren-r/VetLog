import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PrismaService } from '../prisma.service.js';
import { NoticesController } from './notices.controller.js';
import { NoticesService } from './notices.service.js';

@Module({
  imports: [AuthModule],
  controllers: [NoticesController],
  providers: [NoticesService, PrismaService, RolesGuard],
})
export class NoticesModule {}
