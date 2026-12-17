import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { PurchasesController } from './purchases.controller.js';
import { PurchasesService } from './purchases.service.js';
@Module({imports:[AuthModule],controllers:[PurchasesController],providers:[PurchasesService,PrismaService]})
export class PurchasesModule {}
