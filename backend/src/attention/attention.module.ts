import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PrismaService } from '../prisma.service.js';
import { AttentionController } from './attention.controller.js';
import { AttentionService } from './attention.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AttentionController],
  providers: [AttentionService, PrismaService, RolesGuard],
})
export class AttentionModule {}
