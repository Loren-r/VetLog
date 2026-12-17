import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { ReservationsService } from './reservations.service.js';
import type { ReservationDto } from './reservations.service.js';

@Controller('reservations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  @Get()
  findAll(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Query('fecha') fecha?: string,
    @Query('idVeterinarian') idVeterinarian?: string,
    @Query('id_veterinarian') id_veterinarian?: string,
    @Query('idEspecialidad') idEspecialidad?: string,
    @Query('id_especialidad') id_especialidad?: string,
  ) {
    return this.reservations.findAll(request.user, {
      fecha,
      idVeterinarian,
      id_veterinario: id_veterinarian,
      idEspecialidad,
      id_especialidad,
    });
  }

  @Post()
  @Roles('cliente', 'administrador', 'recepcionista')
  create(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: ReservationDto,
  ) {
    return this.reservations.create(dto, request.user);
  }

  @Patch(':nroReserva/reprogramar')
  @Roles('cliente', 'administrador', 'recepcionista')
  reprogram(
    @Param('nroReserva') nroReserva: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: ReservationDto,
  ) {
    return this.reservations.reprogram(Number(nroReserva), dto, request.user);
  }

  @Patch(':nroReserva/cancelar')
  @Roles('cliente', 'administrador', 'recepcionista')
  cancel(
    @Param('nroReserva') nroReserva: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: ReservationDto,
  ) {
    return this.reservations.cancel(Number(nroReserva), dto, request.user);
  }

  @Patch(':nroReserva/llegada')
  @Roles('administrador', 'recepcionista', 'veterinario')
  arrival(
    @Param('nroReserva') nroReserva: string,
    @Req() request: { user: { sub: number; rol: string } },
  ) {
    return this.reservations.arrival(Number(nroReserva), request.user);
  }

  @Patch(':nroReserva/no-asiste')
  @Roles('administrador', 'recepcionista', 'veterinario')
  noShow(
    @Param('nroReserva') nroReserva: string,
    @Req() request: { user: { sub: number; rol: string } },
  ) {
    return this.reservations.noShow(Number(nroReserva), request.user);
  }
}
