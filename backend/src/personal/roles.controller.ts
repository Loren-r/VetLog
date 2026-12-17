import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  @Get() findAll() { return [{ id_rol: 1, nombre_rol: 'Administrador' }, { id_rol: 2, nombre_rol: 'Recepcionista' }, { id_rol: 3, nombre_rol: 'Veterinario' }]; }
}
