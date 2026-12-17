import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { AgendasService } from './agendas.service.js';
import type { AgendaDto, BlockDto } from './agendas.service.js';

@Controller('agendas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgendasController {
  constructor(private readonly agendas: AgendasService) {}

  @Get()
  findAll() {
    return this.agendas.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.agendas.findOne(Number(id));
  }

  @Post()
  @Roles('administrador')
  create(@Req() request: { user: { sub: number; rol: string } }, @Body() dto: AgendaDto) {
    return this.agendas.create(dto, request.user);
  }

  @Patch(':id/aprobar')
  @Roles('administrador')
  approve(@Param('id') id: string, @Req() request: { user: { sub: number; rol: string } }) {
    return this.agendas.approve(Number(id), request.user);
  }
  @Patch(':id/fechas')
  @Roles('administrador')
  updateDates(@Param('id') id: string, @Req() request: { user: { sub: number; rol: string } }, @Body() dto: { fecha_apertura?: string; fecha_cierre?: string; fechaApertura?: string; fechaCierre?: string }) {
    return this.agendas.updateDates(Number(id), dto, request.user);
  }
  @Patch(':id/correccion')
  @Roles('administrador')
  correction(@Param('id') id: string, @Req() request: { user: { sub: number; rol: string } }, @Body() dto: { observacion?: string }) {
    return this.agendas.correction(Number(id), dto, request.user);
  }
  @Patch(':id/cerrar')
  @Roles('administrador')
  close(@Param('id') id: string, @Req() request: { user: { sub: number; rol: string } }) {
    return this.agendas.close(Number(id), request.user);
  }

  @Get(':id/bloques')
  findBlocks(@Param('id') id: string, @Query('fecha') fecha?: string) {
    return this.agendas.findBlocks(Number(id), fecha);
  }

  @Post(':id/bloques')
  @Roles('administrador', 'recepcionista')
  createBlock(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string } },
    @Body() dto: BlockDto,
  ) {
    return this.agendas.createBlock(Number(id), dto, request.user);
  }
}
