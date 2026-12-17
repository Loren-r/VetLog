import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ClientsModule } from './clients/clients.module.js';
import { PetsModule } from './pets/pets.module.js';
import { AgendasModule } from './agendas/agendas.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { AttentionModule } from './attention/attention.module.js';
import { ChargesModule } from './charges/charges.module.js';
import { NoticesModule } from './notices/notices.module.js';
import { PersonalModule } from './personal/personal.module.js';
import { SpecialtiesModule } from './specialties/specialties.module.js';
import { ClinicalServicesModule } from './services/services.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { PurchasesModule } from './purchases/purchases.module.js';
import { LossesModule } from './losses/losses.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { ConfigurationModule } from './configuration/configuration.module.js';
import { AuditModule } from './audit/audit.module.js';

@Module({
  imports: [AuthModule, ClientsModule, PetsModule, AgendasModule, ReservationsModule, AttentionModule, ChargesModule, NoticesModule, PersonalModule, SpecialtiesModule, ClinicalServicesModule, InventoryModule, PurchasesModule, LossesModule, RequestsModule, ConfigurationModule, AuditModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
