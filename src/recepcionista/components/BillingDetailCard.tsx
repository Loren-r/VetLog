import { useEffect, useState } from "react";
import { Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AtencionCobroDetalle } from "@/mocks/recepcionista.mocks";
import type { ResultadoRecepcion } from "../context/RecepcionistaContext";
import { formatCLP } from "../utils/currencyFormatters";

interface BillingDetailCardProps {
  detalle: AtencionCobroDetalle | undefined;
  onGuardarRegistro: (
    idAtencion: number,
    estado: "pendiente" | "pagado",
    medioPago?: string,
    nroComprobante?: string,
  ) => void;
  onRegistrarCobro: (
    idAtencion: number,
    monto: number | string,
    comprobante: string,
    medioPago?: string,
  ) => ResultadoRecepcion;
  onAnularCobro: (
    idAtencion: number,
    motivo: string,
  ) => ResultadoRecepcion;
}

export function BillingDetailCard({
  detalle,
  onGuardarRegistro,
  onRegistrarCobro,
  onAnularCobro,
}: BillingDetailCardProps) {
  const [estadoPago, setEstadoPago] = useState<"pendiente" | "pagado">(
    detalle?.cobro.estado === "pagado" ? "pagado" : "pendiente",
  );
  const [medioPago, setMedioPago] = useState<string>(
    detalle?.cobro.medio_pago ?? "Débito",
  );
  const [comprobante, setComprobante] = useState<string>(
    detalle?.cobro.nro_comprobante_externo ?? "",
  );
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [monto, setMonto] = useState("");
  const [motivoAnulacion, setMotivoAnulacion] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const totalCalculado = [
    ...detalle?.servicios ?? [],
    ...detalle?.insumos ?? [],
  ].reduce((total, item) => total + item.valor_unitario * item.cantidad, 0);

  useEffect(() => {
    if (!detalle) return;
    setEstadoPago(detalle.cobro.estado === "pagado" ? "pagado" : "pendiente");
    setMedioPago(detalle.cobro.medio_pago ?? "Débito");
    setComprobante(detalle.cobro.nro_comprobante_externo ?? "");
    setMonto(String(totalCalculado || detalle.cobro.monto_total));
    setError("");
    setMensaje("");
    setGuardadoOk(false);
  }, [detalle?.id_atencion, totalCalculado]);
  if (!detalle) {
    return (
      <div className="flex min-h-80 items-center justify-center rounded-2xl border border-[#EAE3D9] bg-white p-6 text-center text-sm text-[#65726A]">
        Selecciona una atención finalizada en la tabla para revisar su detalle
        de cobro.
      </div>
    );
  }

  const handleSave = () => {
    onGuardarRegistro(detalle.id_atencion, estadoPago, medioPago, comprobante);
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2500);
  };

  const handleRegister = () => {
    const resultado = onRegistrarCobro(
      detalle.id_atencion,
      monto,
      comprobante,
      medioPago,
    );
    setError(resultado.error ?? "");
    setMensaje(resultado.mensaje ?? "");
  };

  const handleVoid = () => {
    const resultado = onAnularCobro(detalle.id_atencion, motivoAnulacion);
    setError(resultado.error ?? "");
    setMensaje(resultado.mensaje ?? "");
  };

  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div className="space-y-5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#A84B21] uppercase">
            Atención seleccionada · {detalle.codigo_atencion}
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#25372E]">
            Detalle de Cobro de Consulta
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#25372E]">
            {detalle.mascota_nombre} · Consulta de las{" "}
            {detalle.hora_inicio.slice(0, 5)}
          </p>
          <p className="text-xs text-[#65726A]">
            Tutora: {detalle.tutor_nombre} · {detalle.veterinario_nombre}
          </p>
        </div>

        {/* Servicios realizados */}
        <div className="space-y-2 border-t border-[#F0EAE1] pt-4">
          <p className="text-xs font-bold text-[#25372E]">
            Servicios realizados
          </p>
          <ul className="space-y-1.5 text-sm">
            {detalle.servicios.map((s) => (
              <li
                key={`${s.id_atencion}-${s.id_servicio}`}
                className="flex items-center justify-between"
              >
                <span className="text-[#65726A]">{s.nombre_servicio}</span>
                <span className="font-semibold text-[#25372E]">
                  {formatCLP(s.valor_unitario * s.cantidad)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Insumos utilizados */}
        <div className="space-y-2 border-t border-[#F0EAE1] pt-4">
          <p className="text-xs font-bold text-[#25372E]">Insumos utilizados</p>
          {detalle.insumos.length > 0 ? (
            <ul className="space-y-1.5 text-sm">
              {detalle.insumos.map((ins) => (
                <li
                  key={`${ins.id_atencion}-${ins.id_insumo}`}
                  className="flex items-center justify-between"
                >
                  <span className="text-[#65726A]">{ins.nombre_insumo}</span>
                  <span className="font-semibold text-[#25372E]">
                    {formatCLP(ins.valor_unitario * ins.cantidad)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#65726A]">Sin insumos adicionales.</p>
          )}
        </div>

        {/* Total */}
        <div className="flex items-baseline justify-between border-t border-[#F0EAE1] pt-4">
          <span className="text-sm font-bold text-[#25372E]">
            Total de la atención
          </span>
          <div className="text-right">
            <span className="text-2xl font-bold text-[#25372E]">
              {formatCLP(totalCalculado)}
            </span>
            <span className="block text-[10px] font-semibold text-[#65726A]">
              CLP
            </span>
          </div>
        </div>

        {/* Estado de pago */}
        <div className="space-y-2">
          {mensaje && <p role="status" className="text-xs text-emerald-700">{mensaje}</p>}
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          {detalle.cobro.estado === "anulado" ? (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#25372E]">
                Registrar nuevo cobro
              </p>
              <input
                type="number"
                min="1"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Monto"
                className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-2.5 text-xs text-[#25372E] outline-none"
              />
              <input
                type="text"
                value={comprobante}
                onChange={(e) => setComprobante(e.target.value)}
                placeholder="Comprobante obligatorio"
                className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-2.5 text-xs text-[#25372E] outline-none"
              />
              <Button
                type="button"
                onClick={handleRegister}
                className="h-10 w-full cursor-pointer rounded-xl bg-[#25372E] text-sm font-semibold text-white hover:bg-[#1B2922]"
              >
                Registrar cobro
              </Button>
            </div>
          ) : (
            <>
          <p className="text-xs font-bold text-[#25372E]">Estado de pago</p>
          <div className="grid grid-cols-2 rounded-xl border border-[#EAE3D9] bg-[#FAF6F2] p-1">
            <button
              type="button"
              onClick={() => setEstadoPago("pendiente")}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                estadoPago === "pendiente"
                  ? "bg-white text-[#A84B21] shadow-xs"
                  : "text-[#65726A] hover:text-[#25372E]"
              }`}
            >
              {estadoPago === "pendiente" && (
                <span className="size-1.5 rounded-full bg-[#A84B21]" />
              )}
              <span>Pendiente</span>
            </button>

            <button
              type="button"
              onClick={() => setEstadoPago("pagado")}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                estadoPago === "pagado"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-[#65726A] hover:text-[#25372E]"
              }`}
            >
              {estadoPago === "pagado" && (
                <span className="size-1.5 rounded-full bg-emerald-600" />
              )}
              <span>Registrado</span>
            </button>
          </div>

          {estadoPago === "pagado" && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <select
                aria-label="Medio de pago"
                value={medioPago}
                onChange={(e) => setMedioPago(e.target.value)}
                className="h-9 rounded-xl border border-[#E2DBD0] bg-white px-2.5 text-xs text-[#25372E] outline-none"
              >
                <option value="Débito">Débito</option>
                <option value="Crédito">Crédito</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
              </select>
              <input
                type="text"
                value={comprobante}
                onChange={(e) => setComprobante(e.target.value)}
                placeholder="N° boleta / voucher"
                className="h-9 rounded-xl border border-[#E2DBD0] bg-white px-2.5 text-xs text-[#25372E] outline-none"
              />
            </div>
          )}
              <div className="space-y-2 border-t border-[#F0EAE1] pt-3">
                <input
                  type="text"
                  value={motivoAnulacion}
                  onChange={(e) => setMotivoAnulacion(e.target.value)}
                  placeholder="Motivo obligatorio para anular"
                  className="h-9 w-full rounded-xl border border-[#E2DBD0] bg-white px-2.5 text-xs text-[#25372E] outline-none"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleVoid}
                  className="h-9 w-full cursor-pointer rounded-xl border-red-200 text-red-700 hover:bg-red-50"
                >
                  Anular cobro
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Aviso administrativo */}
        <div className="flex items-start gap-2.5 rounded-xl bg-[#FAF6F2] p-3 text-xs text-[#65726A]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#65726A]" />
          <div>
            <p className="font-semibold text-[#25372E]">
              Solo registro administrativo
            </p>
            <p>No procesa pagos ni realiza cargos online.</p>
          </div>
        </div>
      </div>

      {detalle.cobro.estado !== "anulado" && (
      <div className="mt-5">
        <Button
          type="button"
          onClick={handleSave}
          className="h-11 w-full cursor-pointer rounded-xl bg-[#25372E] text-sm font-semibold text-white hover:bg-[#1B2922]"
        >
          {guardadoOk ? (
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-4" /> Registro guardado
            </span>
          ) : (
            "Guardar registro"
          )}
        </Button>
      </div>
      )}
    </aside>
  );
}
