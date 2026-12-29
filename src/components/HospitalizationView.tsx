import { HospitalizedPatient } from '../types/clinic';
import { Thermometer, Clock, CheckCircle2 } from 'lucide-react';

interface HospitalizationViewProps {
  hospitalized: HospitalizedPatient[];
  onUpdateStatus: (
    id: string,
    status: HospitalizedPatient['status']
  ) => void;
  onDischarge: (id: string) => void;
}

export function HospitalizationView({
  hospitalized,
  onUpdateStatus,
  onDischarge,
}: HospitalizationViewProps) {
  const observationCount = hospitalized.filter(
    (h) => h.status === 'En observación'
  ).length;
  const readyCount = hospitalized.filter(
    (h) => h.status === 'Alta programada'
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4">
          <p className="text-[12px] font-semibold text-on-surface-variant">
            Pacientes hospitalizados
          </p>
          <p className="font-headline text-[28px] text-on-surface tabular-nums mt-1">
            {hospitalized.length}
          </p>
        </div>
        <div className="bg-warning-container/40 border border-outline-variant rounded-md p-4">
          <p className="text-[12px] font-semibold text-on-warning-container">
            En observación
          </p>
          <p className="font-headline text-[28px] text-warning tabular-nums mt-1">
            {observationCount}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4">
          <p className="text-[12px] font-semibold text-on-surface-variant">
            Con alta programada
          </p>
          <p className="font-headline text-[28px] text-success tabular-nums mt-1">
            {readyCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hospitalized.map((h) => (
          <article
            key={h.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant">
              <div>
                <h3 className="font-headline text-[20px] text-on-surface">
                  {h.patientName} · <span className="font-mono text-[15px]">{h.cage}</span>
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  {h.species} · {h.breed} · Propietario: {h.ownerName}
                </p>
              </div>
              <span
                className={`text-[12px] font-semibold whitespace-nowrap ${
                  h.status === 'En observación'
                    ? 'text-warning'
                    : h.status === 'Alta programada'
                      ? 'text-success'
                      : 'text-primary'
                }`}
              >
                {h.status}
              </span>
            </div>

            <p className="text-[14px] text-on-surface">{h.diagnosis}</p>

            <div className="flex flex-wrap gap-5 text-[13px] text-on-surface-variant font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-secondary" />
                {h.temperatureC.toFixed(1)} °C
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary" />
                Próx. dosis {h.nextMedTime}
              </span>
            </div>

            <div className="p-3 rounded bg-surface-container-low border border-outline-variant/60 text-[13px]">
              <p className="text-[12px] text-on-surface-variant font-semibold">
                Siguiente medicamento
              </p>
              <p className="text-on-surface mt-0.5">{h.nextMedication}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <select
                value={h.status}
                onChange={(e) =>
                  onUpdateStatus(
                    h.id,
                    e.target.value as HospitalizedPatient['status']
                  )
                }
                aria-label={`Estado de ${h.patientName}`}
                className="px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-[12px] font-semibold text-on-surface"
              >
                <option value="Estable">Estable</option>
                <option value="En observación">En observación</option>
                <option value="Alta programada">Alta programada</option>
              </select>
              <button
                type="button"
                onClick={() => onDischarge(h.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Dar de alta</span>
              </button>
            </div>
          </article>
        ))}

        {hospitalized.length === 0 && (
          <div className="md:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center text-[14px] text-on-surface-variant">
            No hay pacientes hospitalizados en este momento.
          </div>
        )}
      </div>
    </div>
  );
}
