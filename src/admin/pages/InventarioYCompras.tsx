import { useState, type SyntheticEvent } from "react";
import {
  AlertTriangle,
  Check,
  MinusCircle,
  PackagePlus,
  Pencil,
  ShoppingBag,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { esStockBajoMinimo, getMensajeAlertaStock } from "@/lib/validators";
import type { Insumo } from "@/types/vetlog.types";
import { useAdministrador } from "../context/AdministradorContext";
import { formatCLPAdmin, formatFechaHoraLog } from "../utils/adminFormatters";

export default function InventarioYCompras() {
  const {
    insumos,
    mermas,
    solicitudes,
    compras,
    crearInsumo,
    actualizarInsumo,
    registrarCompraInsumo,
    registrarMermaInsumo,
    actualizarEstadoSolicitud,
  } = useAdministrador();

  const [panelAccion, setPanelAccion] = useState<
    "compra" | "nuevo" | "merma" | null
  >(null);
  const [mensajeOk, setMensajeOk] = useState("");

  // Estado formulario compra
  const [compraInsumoId, setCompraInsumoId] = useState<number>(
    insumos[1]?.id_insumo ?? insumos[0]?.id_insumo ?? 14,
  );
  const [compraCantidad, setCompraCantidad] = useState("10");
  const [compraCosto, setCompraCosto] = useState("9000");
  const [compraProveedor, setCompraProveedor] = useState("");
  const [errorCompra, setErrorCompra] = useState("");

  // Estado formulario nuevo insumo (RF-28: sin stock inicial)
  const [insCodigo, setInsCodigo] = useState("");
  const [insNombre, setInsNombre] = useState("");
  const [insUnidad, setInsUnidad] = useState("un.");
  const [insValor, setInsValor] = useState("5000");
  const [insMinimo, setInsMinimo] = useState("5");
  const [errorInsumo, setErrorInsumo] = useState("");

  // Estado edición de insumo (RF-42)
  const [insumoEditando, setInsumoEditando] = useState<Insumo | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editValor, setEditValor] = useState("");
  const [editMinimo, setEditMinimo] = useState("");
  const [errorEdit, setErrorEdit] = useState("");

  // Estado formulario merma (RF-29)
  const [mermaInsumoId, setMermaInsumoId] = useState<number>(
    insumos[0]?.id_insumo ?? 11,
  );
  const [mermaCantidad, setMermaCantidad] = useState("1");
  const [mermaMotivo, setMermaMotivo] = useState("");
  const [errorMerma, setErrorMerma] = useState("");

  // Estado rechazo solicitud (RF-33)
  const [rechazandoId, setRechazandoId] = useState<number | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [errorSolicitud, setErrorSolicitud] = useState("");

  // RF-31: alerta estrictamente menor (<)
  const stockBajoCount = insumos.filter((i) =>
    esStockBajoMinimo(i.stock_actual, i.stock_critico),
  ).length;
  const totalComprasMes = compras.reduce((acc, c) => acc + c.total, 0);

  const handleRegistrarCompra = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeOk("");
    const res = registrarCompraInsumo({
      id_insumo: compraInsumoId,
      cantidad: compraCantidad,
      costo_unitario: compraCosto,
      proveedor: compraProveedor,
    });
    if (!res.ok) {
      setErrorCompra(res.error ?? "No se pudo registrar la compra.");
      return;
    }
    setErrorCompra("");
    setCompraProveedor("");
    setPanelAccion(null);
    setMensajeOk(res.mensaje ?? "Compra registrada correctamente");
  };

  const handleCrearInsumo = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeOk("");
    const res = crearInsumo({
      codigo: insCodigo,
      nombre_insumo: insNombre,
      unidad_medida: insUnidad,
      valor_unitario: insValor,
      stock_critico: insMinimo,
    });
    if (!res.ok) {
      setErrorInsumo(res.error ?? "No se pudo crear el insumo.");
      return;
    }
    setErrorInsumo("");
    setInsCodigo("");
    setInsNombre("");
    setPanelAccion(null);
    setMensajeOk(res.mensaje ?? "Insumo registrado correctamente");
  };

  const abrirEdicionInsumo = (ins: Insumo) => {
    setInsumoEditando(ins);
    setEditNombre(ins.nombre_insumo);
    setEditValor(String(ins.valor_unitario));
    setEditMinimo(String(ins.stock_critico));
    setErrorEdit("");
    setMensajeOk("");
  };

  const handleGuardarEdicionInsumo = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!insumoEditando) return;
    const res = actualizarInsumo(insumoEditando.id_insumo, {
      nombre_insumo: editNombre,
      valor_unitario: editValor,
      stock_critico: editMinimo,
    });
    if (!res.ok) {
      setErrorEdit(res.error ?? "No se pudo actualizar el insumo.");
      return;
    }
    setInsumoEditando(null);
    setErrorEdit("");
    setMensajeOk(res.mensaje ?? "Insumo actualizado correctamente");
  };

  const handleRegistrarMerma = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeOk("");
    const res = registrarMermaInsumo({
      id_insumo: mermaInsumoId,
      cantidad: Number(mermaCantidad),
      motivo: mermaMotivo,
    });
    if (!res.ok) {
      setErrorMerma(res.error ?? "No se pudo registrar la merma.");
      return;
    }
    setErrorMerma("");
    setMermaMotivo("");
    setPanelAccion(null);
    setMensajeOk(res.mensaje ?? "Merma registrada correctamente");
  };

  return (
    <div className="space-y-6">
      {/* Resumen superior y acciones */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-[#EAE3D9] bg-white px-5 py-3">
            <p className="text-[11px] font-semibold text-[#65726A]">
              Inversión en compras
            </p>
            <p className="text-lg font-bold text-[#25372E]">
              {formatCLPAdmin(totalComprasMes)} CLP
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-[#EAE3D9] bg-white px-5 py-3">
            <AlertTriangle
              className={`size-4 ${
                stockBajoCount > 0 ? "text-[#A84B21]" : "text-emerald-700"
              }`}
            />
            <div>
              <p className="text-[11px] font-semibold text-[#65726A]">
                Stock crítico
              </p>
              <p className="text-lg font-bold text-[#25372E]">
                {stockBajoCount}{" "}
                <span className="text-xs font-normal text-[#65726A]">
                  {stockBajoCount === 1 ? "insumo" : "insumos"}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setPanelAccion(panelAccion === "nuevo" ? null : "nuevo");
              setErrorInsumo("");
            }}
            className="h-10 cursor-pointer rounded-xl border-[#E2DBD0] bg-white text-xs font-semibold text-[#25372E]"
          >
            <PackagePlus className="mr-1.5 size-4" />
            Nuevo insumo
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setPanelAccion(panelAccion === "merma" ? null : "merma");
              setErrorMerma("");
            }}
            className="h-10 cursor-pointer rounded-xl border-[#E2DBD0] bg-white text-xs font-semibold text-[#25372E]"
          >
            <MinusCircle className="mr-1.5 size-4" />
            Registrar merma
          </Button>
          <Button
            type="button"
            onClick={() => {
              setPanelAccion(panelAccion === "compra" ? null : "compra");
              setErrorCompra("");
            }}
            className="h-10 cursor-pointer rounded-xl bg-[#A84B21] text-xs font-semibold text-white hover:bg-[#8E3D19]"
          >
            <ShoppingBag className="mr-1.5 size-4" />
            Registrar compra
          </Button>
        </div>
      </div>

      {mensajeOk && (
        <p className="flex items-center gap-2 rounded-xl bg-[#EEF3EF] px-4 py-2.5 text-xs font-medium text-[#25372E]">
          <Check className="size-4 text-emerald-700" />
          <span>{mensajeOk}</span>
        </p>
      )}

      {/* Formularios desplegables */}
      {panelAccion === "compra" && (
        <form
          noValidate
          onSubmit={handleRegistrarCompra}
          className="space-y-4 rounded-2xl border border-[#A84B21]/30 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25372E]">
              Registrar orden de compra e ingreso a bodega
            </h3>
            <button
              type="button"
              onClick={() => setPanelAccion(null)}
              className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-[#FAF6F2]"
            >
              <X className="size-4" />
            </button>
          </div>
          {errorCompra && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {errorCompra}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="compra-insumo">Insumo</Label>
              <select
                id="compra-insumo"
                value={compraInsumoId}
                onChange={(e) => setCompraInsumoId(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs"
              >
                {insumos.map((i) => (
                  <option key={i.id_insumo} value={i.id_insumo}>
                    {i.nombre_insumo}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="compra-cantidad">Cantidad</Label>
              <Input
                id="compra-cantidad"
                type="number"
                min={1}
                value={compraCantidad}
                onChange={(e) => {
                  setCompraCantidad(e.target.value);
                  setErrorCompra("");
                }}
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="compra-costo">Costo unitario (CLP)</Label>
              <Input
                id="compra-costo"
                type="number"
                min={1}
                value={compraCosto}
                onChange={(e) => {
                  setCompraCosto(e.target.value);
                  setErrorCompra("");
                }}
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="compra-proveedor">Proveedor</Label>
              <Input
                id="compra-proveedor"
                value={compraProveedor}
                onChange={(e) => setCompraProveedor(e.target.value)}
                placeholder="Ej. Distribuidora VetSur"
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-[#25372E] px-5 text-xs font-semibold text-white"
            >
              Confirmar compra
            </Button>
          </div>
        </form>
      )}

      {panelAccion === "merma" && (
        <form
          noValidate
          onSubmit={handleRegistrarMerma}
          className="space-y-4 rounded-2xl border border-[#A84B21]/30 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#25372E]">
              Registrar merma / descuento de inventario
            </h3>
            <button
              type="button"
              onClick={() => setPanelAccion(null)}
              className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-[#FAF6F2]"
            >
              <X className="size-4" />
            </button>
          </div>
          {errorMerma && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {errorMerma}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="merma-insumo">Insumo</Label>
              <select
                id="merma-insumo"
                value={mermaInsumoId}
                onChange={(e) => {
                  setMermaInsumoId(Number(e.target.value));
                  setErrorMerma("");
                }}
                className="h-10 w-full rounded-xl border border-[#E2DBD0] bg-white px-3 text-xs"
              >
                {insumos.map((i) => (
                  <option key={i.id_insumo} value={i.id_insumo}>
                    {i.nombre_insumo} ({i.stock_actual} {i.unidad_medida})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="merma-cantidad">Cantidad</Label>
              <Input
                id="merma-cantidad"
                type="number"
                min={1}
                value={mermaCantidad}
                onChange={(e) => {
                  setMermaCantidad(e.target.value);
                  setErrorMerma("");
                }}
                className="h-10 rounded-xl border-[#E2DBD0]"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="merma-motivo">Motivo *</Label>
              <Input
                id="merma-motivo"
                value={mermaMotivo}
                onChange={(e) => {
                  setMermaMotivo(e.target.value);
                  setErrorMerma("");
                }}
                placeholder="Ej. Producto vencido o envase dañado"
                className="h-10 rounded-xl border-[#E2DBD0]"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-[#A84B21] px-5 text-xs font-semibold text-white hover:bg-[#8E3D19]"
            >
              Confirmar merma
            </Button>
          </div>
        </form>
      )}

      {panelAccion === "nuevo" && (
        <form
          noValidate
          onSubmit={handleCrearInsumo}
          className="space-y-4 rounded-2xl border border-[#A84B21]/30 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#25372E]">
                Agregar nuevo insumo al catálogo
              </h3>
              <p className="text-xs text-[#65726A]">
                Todo insumo nuevo inicia con stock 0 y aumenta con compras o
                recepciones.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPanelAccion(null);
                setErrorInsumo("");
              }}
              className="cursor-pointer rounded p-1 text-[#65726A] hover:bg-[#FAF6F2]"
            >
              <X className="size-4" />
            </button>
          </div>
          {errorInsumo && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {errorInsumo}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <Label htmlFor="ins-codigo">Código</Label>
              <Input
                id="ins-codigo"
                value={insCodigo}
                onChange={(e) => {
                  setInsCodigo(e.target.value);
                  setErrorInsumo("");
                }}
                placeholder="INS-015"
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="ins-nombre">Nombre del insumo</Label>
              <Input
                id="ins-nombre"
                value={insNombre}
                onChange={(e) => {
                  setInsNombre(e.target.value);
                  setErrorInsumo("");
                }}
                placeholder="Ej. Venda elástica 5cm"
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ins-unidad">Unidad</Label>
              <Input
                id="ins-unidad"
                value={insUnidad}
                onChange={(e) => setInsUnidad(e.target.value)}
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ins-minimo">Mínimo</Label>
              <Input
                id="ins-minimo"
                type="number"
                min={0}
                value={insMinimo}
                onChange={(e) => setInsMinimo(e.target.value)}
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div className="w-44 space-y-1">
              <Label htmlFor="ins-valor">Valor venta (CLP)</Label>
              <Input
                id="ins-valor"
                type="number"
                min={1}
                value={insValor}
                onChange={(e) => setInsValor(e.target.value)}
                className="h-10 rounded-xl border-[#E2DBD0]"
                required
              />
            </div>
            <Button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-[#25372E] px-5 text-xs font-semibold text-white"
            >
              Guardar insumo
            </Button>
          </div>
        </form>
      )}

      {/* Cuerpo principal: Bodega + Cola de Solicitudes */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white xl:col-span-7">
          <div className="border-b border-[#F0EAE1] px-6 py-4">
            <h2 className="text-lg font-bold text-[#25372E]">
              Estado del Inventario
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                  <th className="px-5 py-3">Insumo</th>
                  <th className="px-5 py-3 text-right">Stock</th>
                  <th className="px-5 py-3 text-right">Mínimo</th>
                  <th className="px-5 py-3 text-right">Valor</th>
                  <th className="px-5 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1] text-sm">
                {insumos.map((ins) => {
                  const alerta = getMensajeAlertaStock(
                    ins.nombre_insumo,
                    ins.stock_actual,
                    ins.stock_critico,
                  );
                  return (
                    <tr
                      key={ins.id_insumo}
                      className={alerta ? "bg-[#FAF0E8]/70" : ""}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#25372E]">
                          {ins.nombre_insumo}
                        </p>
                        <p className="text-xs text-[#65726A]">{ins.codigo}</p>
                        {alerta && (
                          <p className="mt-1 text-[11px] font-semibold text-[#A84B21]">
                            {alerta}
                          </p>
                        )}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-bold ${
                          alerta ? "text-[#A84B21]" : "text-[#25372E]"
                        }`}
                      >
                        {ins.stock_actual} {ins.unidad_medida}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-[#65726A]">
                        {ins.stock_critico}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs font-semibold text-[#25372E]">
                        {formatCLPAdmin(ins.valor_unitario)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => abrirEdicionInsumo(ins)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-white px-2.5 py-1 text-xs font-medium text-[#25372E] hover:bg-[#FAF6F2]"
                        >
                          <Pencil className="size-3" />
                          <span>Editar</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-[#EAE3D9] bg-white p-6 xl:col-span-5">
          <h2 className="text-lg font-bold text-[#25372E]">
            Solicitudes del Equipo Médico
          </h2>
          <div className="space-y-3">
            {solicitudes.map((sol) => (
              <div
                key={sol.id_solicitud}
                className="space-y-2.5 rounded-2xl border border-[#EAE3D9] bg-[#FAF6F2]/70 p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#25372E]">
                    Solicitud #{sol.id_solicitud}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                      sol.estado === "recibida"
                        ? "bg-emerald-50 text-emerald-700"
                        : sol.estado === "aprobada"
                          ? "bg-[#E6EFEA] text-[#25372E]"
                          : sol.estado === "rechazada"
                            ? "bg-red-50 text-red-700"
                            : "bg-[#F6E3D7] text-[#A84B21]"
                    }`}
                  >
                    {sol.estado}
                  </span>
                </div>
                <p className="text-[#65726A]">{sol.descripcion}</p>
                {sol.motivo_rechazo && (
                  <p className="text-[11px] font-medium text-red-700">
                    Motivo rechazo: {sol.motivo_rechazo}
                  </p>
                )}
                <ul className="space-y-1 border-t border-[#EAE3D9] pt-2 text-[#25372E]">
                  {sol.detalles.map((d) => (
                    <li key={`${sol.id_solicitud}-${d.id_insumo}`}>
                      • {d.nombre_insumo}:{" "}
                      <strong>
                        {d.cantidad} {d.unidad_medida}
                      </strong>
                    </li>
                  ))}
                </ul>

                {sol.estado === "pendiente" && (
                  <div className="space-y-2 pt-1">
                    {rechazandoId === sol.id_solicitud ? (
                      <div className="space-y-2">
                        {errorSolicitud && (
                          <p className="text-[11px] font-medium text-red-700">
                            {errorSolicitud}
                          </p>
                        )}
                        <input
                          type="text"
                          value={motivoRechazo}
                          onChange={(e) => {
                            setMotivoRechazo(e.target.value);
                            setErrorSolicitud("");
                          }}
                          placeholder="Indica el motivo del rechazo..."
                          className="h-9 w-full rounded-lg border border-[#E2DBD0] bg-white px-3 text-xs outline-none focus:border-[#A84B21]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRechazandoId(null);
                              setMotivoRechazo("");
                              setErrorSolicitud("");
                            }}
                            className="cursor-pointer rounded-lg border border-[#E2DBD0] bg-white px-3 py-1.5 font-semibold text-[#65726A]"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const res = actualizarEstadoSolicitud(
                                sol.id_solicitud,
                                "rechazada",
                                motivoRechazo,
                              );
                              if (!res.ok) {
                                setErrorSolicitud(res.error ?? "");
                                return;
                              }
                              setRechazandoId(null);
                              setMotivoRechazo("");
                              setErrorSolicitud("");
                            }}
                            className="cursor-pointer rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white"
                          >
                            Confirmar rechazo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRechazandoId(sol.id_solicitud);
                            setMotivoRechazo("");
                            setErrorSolicitud("");
                          }}
                          className="cursor-pointer rounded-lg border border-[#E2DBD0] bg-white px-3 py-1.5 font-semibold text-[#65726A] hover:text-red-700"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            actualizarEstadoSolicitud(
                              sol.id_solicitud,
                              "aprobada",
                            )
                          }
                          className="cursor-pointer rounded-lg bg-[#25372E] px-3 py-1.5 font-semibold text-white"
                        >
                          Aprobar
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {sol.estado === "aprobada" && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        actualizarEstadoSolicitud(sol.id_solicitud, "recibida")
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#A84B21] px-3.5 py-1.5 font-semibold text-white hover:bg-[#8E3D19]"
                    >
                      <Check className="size-3.5" />
                      <span>Marcar recibida e ingresar stock</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Historial de compras */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
        <div className="border-b border-[#F0EAE1] px-6 py-4">
          <h2 className="text-lg font-bold text-[#25372E]">
            Historial de Compras Registradas
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                <th className="px-5 py-3">Orden</th>
                <th className="px-5 py-3">Insumo</th>
                <th className="px-5 py-3">Proveedor</th>
                <th className="px-5 py-3 text-right">Cantidad</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1] text-sm">
              {compras.map((c) => (
                <tr key={c.id_compra}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[#25372E]">
                      {c.codigo_compra}
                    </p>
                    <p className="text-xs text-[#65726A]">
                      {formatFechaHoraLog(c.fecha)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#25372E]">
                    {c.nombre_insumo}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#65726A]">
                    {c.proveedor} · {c.origen}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs font-semibold text-[#25372E]">
                    {c.cantidad}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-[#25372E]">
                    {formatCLPAdmin(c.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Historial de mermas */}
      {mermas.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white">
          <div className="border-b border-[#F0EAE1] px-6 py-4">
            <h2 className="text-lg font-bold text-[#25372E]">
              Historial de Mermas
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F0EAE1] text-[10px] font-semibold tracking-wider text-[#65726A] uppercase">
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Insumo</th>
                  <th className="px-5 py-3">Motivo</th>
                  <th className="px-5 py-3 text-right">Cantidad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1] text-sm">
                {mermas.map((m) => (
                  <tr key={m.id_merma}>
                    <td className="px-5 py-3 text-xs text-[#65726A]">
                      {formatFechaHoraLog(m.fecha)}
                    </td>
                    <td className="px-5 py-3 font-medium text-[#25372E]">
                      {m.nombre_insumo}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#65726A]">
                      {m.motivo}
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-bold text-[#A84B21]">
                      -{m.cantidad}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal edición de insumo (RF-42) */}
      {insumoEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#EAE3D9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
                  Editar Insumo
                </p>
                <h3 className="text-xl font-bold text-[#25372E]">
                  {insumoEditando.codigo}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar modal de insumo"
                onClick={() => setInsumoEditando(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[#65726A] hover:bg-[#FAF6F2]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              noValidate
              onSubmit={handleGuardarEdicionInsumo}
              className="mt-5 space-y-4"
            >
              {errorEdit && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {errorEdit}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="edit-ins-nombre">Nombre del insumo *</Label>
                <Input
                  id="edit-ins-nombre"
                  value={editNombre}
                  onChange={(e) => {
                    setEditNombre(e.target.value);
                    setErrorEdit("");
                  }}
                  className="h-11 rounded-xl border-[#E2DBD0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-ins-valor">Valor unitario *</Label>
                  <Input
                    id="edit-ins-valor"
                    type="number"
                    min={1}
                    value={editValor}
                    onChange={(e) => {
                      setEditValor(e.target.value);
                      setErrorEdit("");
                    }}
                    className="h-11 rounded-xl border-[#E2DBD0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-ins-minimo">Stock mínimo *</Label>
                  <Input
                    id="edit-ins-minimo"
                    type="number"
                    min={0}
                    value={editMinimo}
                    onChange={(e) => {
                      setEditMinimo(e.target.value);
                      setErrorEdit("");
                    }}
                    className="h-11 rounded-xl border-[#E2DBD0]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInsumoEditando(null)}
                  className="h-11 cursor-pointer rounded-xl border-[#E2DBD0]"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="h-11 cursor-pointer rounded-xl bg-[#A84B21] px-6 text-white hover:bg-[#8E3D19]"
                >
                  Guardar cambios
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
