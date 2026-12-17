import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
@Injectable()
export class LossesService{constructor(private readonly prisma:PrismaService){}
async findAll(){const rows=await this.prisma.supplyLoss.findMany({include:{supply:true},orderBy:{idMerma:'desc'}});return rows.map((r:any)=>({...r,id_merma:r.idMerma,id_insumo:r.idInsumo,nombre_insumo:r.supply.nombreInsumo}));}
async create(dto:any){const id=Number(dto.id_insumo),cantidad=Number(dto.cantidad);if(!Number.isInteger(id)||id<=0||!Number.isFinite(cantidad)||cantidad<=0)throw new ConflictException('Debe ingresar un número válido');if(!dto.motivo?.trim())throw new ConflictException('Debe completar los campos obligatorios');
return this.prisma.$transaction(async tx=>{const supply=await tx.supply.findUnique({where:{idInsumo:id}});if(!supply)throw new ConflictException('Insumo no encontrado');if(supply.stockActual<cantidad)throw new ConflictException('Stock insuficiente para el insumo seleccionado');const stock=await tx.supply.updateMany({where:{idInsumo:id,stockActual:{gte:cantidad}},data:{stockActual:{decrement:cantidad}}});if(stock.count!==1)throw new ConflictException('Stock insuficiente para el insumo seleccionado');const loss=await tx.supplyLoss.create({data:{idInsumo:id,cantidad,motivo:dto.motivo.trim(),observacion:dto.observacion?.trim()||null}});return{...loss,id_merma:loss.idMerma};});
}}
