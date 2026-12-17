import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { ChargesService } from './charges.service.js';
import type { ChargeDto } from './charges.service.js';

@Controller('cobros')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChargesController {
  constructor(private readonly service: ChargesService) {}

  @Get()
  findAll(@Req() request: { user: { sub: number; rol: string } }) {
    return this.service.findAll(request.user);
  }

  @Post(':idAtencion')
  @Roles('administrador', 'recepcionista')
  create(
    @Param('idAtencion') idAtencion: string,
    @Body() dto: ChargeDto,
  ) {
    return this.service.create(Number(idAtencion), dto);
  }

  @Patch(':idAtencion/anular')
  @Roles('administrador', 'recepcionista')
  annul(
    @Param('idAtencion') idAtencion: string,
    @Body() dto: ChargeDto,
  ) {
    return this.service.annul(Number(idAtencion), dto);
  }
}
