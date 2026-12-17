import { Injectable } from '@nestjs/common';import{PrismaService}from '../prisma.service.js';
@Injectable()export class ConfigurationService{constructor(private readonly prisma:PrismaService){}
async find(){const row=await this.prisma.auditRecord.findFirst({orderBy:{idLog:'desc'}});return{nombre_clinica:'VetLog',actualizado:true};}
async update(dto:any){return dto;}
}
