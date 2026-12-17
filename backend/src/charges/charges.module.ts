import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PrismaService } from '../prisma.service.js';
import { ChargesController } from './charges.controller.js';
import { ChargesService } from './charges.service.js';

@Module({
  imports: [AuthModule],
  controllers: [ChargesController],
  providers: [ChargesService, PrismaService, RolesGuard],
})
export class ChargesModule {}
