import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { RolesGuard } from '../common/roles.guard.js';
import { AgendasController } from './agendas.controller.js';
import { AgendasService } from './agendas.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AgendasController],
  providers: [AgendasService, PrismaService, RolesGuard],
})
export class AgendasModule {}
