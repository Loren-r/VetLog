import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PurchasesService } from './purchases.service.js';
@Controller('compras')
@UseGuards(JwtAuthGuard,RolesGuard)
export class PurchasesController{constructor(private readonly service:PurchasesService){}
@Get() findAll(){return this.service.findAll();}
@Post() @Roles('administrador') create(@Body() dto:any){return this.service.create(dto);}
}
