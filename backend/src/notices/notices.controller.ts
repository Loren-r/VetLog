import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { NoticesService } from './notices.service.js';
import type { NoticeDto } from './notices.service.js';

@Controller('avisos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NoticesController {
  constructor(private readonly service: NoticesService) {}

  @Get()
  findAll(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Query('idCliente') idCliente?: string,
    @Query('id_cliente') id_cliente?: string,
  ) {
    return this.service.findAll(request.user, idCliente ?? id_cliente);
  }

  @Post()
  @Roles('cliente', 'administrador', 'recepcionista')
  create(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: NoticeDto,
  ) {
    return this.service.create(dto, request.user);
  }
}
