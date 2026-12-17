import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
@Injectable()
export class PurchasesService{constructor(private readonly prisma:PrismaService){}
async findAll(){const rows=await this.prisma.purchase.findMany({include:{details:{include:{supply:true}}},orderBy:{idCompra:'desc'}});return rows.map((p:any)=>({...p,id_compra:p.idCompra,detalles:p.details.map((d:any)=>({id_insumo:d.idInsumo,cantidad:d.cantidad,costo_unitario:d.valorUnitario,nombre_insumo:d.supply.nombreInsumo}))}));}
async create(dto:any){const id=Number(dto.id_insumo),cantidad=Number(dto.cantidad),cost=Number(dto.costo_unitario??dto.valor_unitario);if(!Number.isInteger(id)||id<=0||!Number.isFinite(cantidad)||cantidad<=0||!Number.isFinite(cost)||cost<=0)throw new ConflictException('Debe ingresar un número válido');
return this.prisma.$transaction(async tx=>{const supply=await tx.supply.findUnique({where:{idInsumo:id}});if(!supply)throw new ConflictException('Insumo no encontrado');const updated=await tx.supply.update({where:{idInsumo:id},data:{stockActual:{increment:cantidad}}});const purchase=await tx.purchase.create({data:{proveedor:dto.proveedor?.trim()||null,nroDocumento:dto.nro_documento?.trim()||null,montoTotal:cantidad*cost,details:{create:{idInsumo:id,cantidad,valorUnitario:cost,fechaVencimiento:dto.fecha_vencimiento?new Date(dto.fecha_vencimiento):null}}}});return {...purchase,id_compra:purchase.idCompra,stock_actual:updated.stockActual};});
}}
