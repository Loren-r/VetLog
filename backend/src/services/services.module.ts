import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { ClinicalServicesController } from './services.controller.js';
import { ClinicalServicesService } from './services.service.js';
@Module({ imports: [AuthModule], controllers: [ClinicalServicesController], providers: [ClinicalServicesService, PrismaService] })
export class ClinicalServicesModule {}
