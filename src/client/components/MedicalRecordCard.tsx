import { FileText } from "lucide-react";
import type { Atencion, Mascota } from "@/types/vetlog.types";
import { formatFechaCorta } from "../utils/dateFormatters";

interface MedicalRecordCardProps {
  mascota: Mascota;
  atenciones: Atencion[];
}

export function MedicalRecordCard({
  mascota,
  atenciones,
}: MedicalRecordCardProps) {
  const ultimaAtencion = atenciones[0];
  const todosLosDetalles = atenciones.flatMap((atencion) =>
    atencion.detalles.map((d) => ({ ...d, fecha: atencion.fecha }))
  );

  const vacunas = todosLosDetalles.filter((d) =>
    d.nombre_servicio?.toLowerCase().includes("vacuna")
  );
  const diagnosticos = todosLosDetalles.filter(
    (d) => d.diagnostico && !d.nombre_servicio?.toLowerCase().includes("vacuna")
  );

  return (
    <section className="rounded-2xl border border-[#EAE3D9] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EAE1] pb-4">
        <div className="flex items-center gap-2.5">
          <FileText className="size-4 text-[#25372E]" />
          <h3 className="text-base font-bold text-[#25372E]">
            Ficha médica de {mascota.nombre_mascota}
          </h3>
        </div>
        <span className="rounded-full bg-[#FAF6F2] px-3 py-1 text-xs font-medium text-[#65726A]">
          Historial reciente
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 divide-y divide-[#F0EAE1] md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="space-y-2 md:pr-6">
          <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
            Vacunas
          </p>
          {vacunas.length > 0 ? (
            <ul className="space-y-1.5 text-sm">
              {vacunas.map((v) => (
                <li key={`${v.id_atencion}-${v.id_servicio}`}>
                  <span className="font-semibold text-[#25372E]">
                    {v.nombre_servicio?.replace(/^Vacuna\s+/i, "")}
                  </span>{" "}
                  <span className="text-xs text-[#65726A]">
                    · {formatFechaCorta(v.fecha)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#65726A]">Sin vacunas registradas.</p>
          )}
        </div>

        <div className="space-y-1.5 pt-4 md:px-6 md:pt-0">
          <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
            Peso
          </p>
          {ultimaAtencion?.peso_actual ? (
            <>
              <p className="text-2xl font-bold text-[#25372E]">
                {String(ultimaAtencion.peso_actual).replace(".", ",")} kg
              </p>
              <p className="text-xs text-[#65726A]">
                Registrado el {formatFechaCorta(ultimaAtencion.fecha)}
              </p>
            </>
          ) : (
            <p className="text-sm text-[#65726A]">Sin control de peso.</p>
          )}
        </div>

        <div className="space-y-1.5 pt-4 md:pl-6 md:pt-0">
          <p className="text-[11px] font-semibold tracking-wider text-[#65726A] uppercase">
            Diagnósticos
          </p>
          {diagnosticos.length > 0 ? (
            <div className="space-y-2">
              {diagnosticos.map((d) => (
                <div key={`${d.id_atencion}-${d.id_servicio}`}>
                  <p className="text-sm font-semibold text-[#25372E]">
                    {d.diagnostico}
                  </p>
                  <p className="text-xs text-[#65726A]">
                    {formatFechaCorta(d.fecha)} · {d.tratamiento}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#65726A]">
              Sin diagnósticos recientes.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-3 border-t border-[#F0EAE1] pt-5">
        <h4 className="text-sm font-bold text-[#25372E]">Historial clínico</h4>
        {atenciones.length > 0 ? (
          <ul className="space-y-3">
            {atenciones.map((atencion) => (
              <li
                key={atencion.id_atencion}
                className="rounded-xl bg-[#FAF6F2] px-4 py-3"
              >
                <p className="text-xs font-semibold text-[#65726A]">
                  {formatFechaCorta(atencion.fecha)}
                </p>
                <ul className="mt-2 space-y-2">
                  {atencion.detalles.map((detalle) => (
                    <li
                      key={`${detalle.id_atencion}-${detalle.id_servicio}`}
                      className="text-sm text-[#25372E]"
                    >
                      <p className="font-semibold">
                        {detalle.nombre_servicio ?? "Servicio veterinario"}
                      </p>
                      {detalle.diagnostico && (
                        <p className="text-xs text-[#65726A]">
                          Diagnóstico: {detalle.diagnostico}
                        </p>
                      )}
                      {detalle.tratamiento && (
                        <p className="text-xs text-[#65726A]">
                          Tratamiento: {detalle.tratamiento}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#65726A]">
            No hay atenciones registradas.
          </p>
        )}
      </div>
    </section>
  );
}