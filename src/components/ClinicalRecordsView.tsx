import React, { useMemo, useState } from 'react';
import { Plus, CheckCircle2, Thermometer, HeartPulse, Scale } from 'lucide-react';
import { ClinicalRecord, Patient, RecordType } from '../types/clinic';
import { Modal } from './Modal';

interface ClinicalRecordsViewProps {
  records: ClinicalRecord[];
  patients: Patient[];
  initialPatientFilter?: string;
  onAddRecord: (record: Omit<ClinicalRecord, 'id' | 'date'>) => void;
  onCompleteFollowUp: (recordId: string) => void;
}

export function ClinicalRecordsView({
  records,
  patients,
  initialPatientFilter = 'todos',
  onAddRecord,
  onCompleteFollowUp,
}: ClinicalRecordsViewProps) {
  const [patientFilter, setPatientFilter] = useState(initialPatientFilter);
  const [typeFilter, setTypeFilter] = useState<'Todos' | RecordType | 'Pendientes'>(
    'Todos'
  );
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    patientId: patients[0]?.id ?? '',
    type: 'Consulta' as RecordType,
    veterinarian: 'Dra. Andrea Meneses',
    reason: '',
    temperatureC: '38.5',
    heartRateBpm: '100',
    weightKg: '',
    diagnosis: '',
    treatment: '',
    followUpPending: false,
  });

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (patientFilter !== 'todos' && r.patientId !== patientFilter) return false;
      if (typeFilter === 'Pendientes') return r.followUpPending;
      if (typeFilter !== 'Todos' && r.type !== typeFilter) return false;
      return true;
    });
  }, [records, patientFilter, typeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === form.patientId);
    if (!patient || !form.reason.trim() || !form.diagnosis.trim()) return;
    onAddRecord({
      patientId: patient.id,
      patientName: patient.name,
      species: patient.species,
      ownerName: patient.ownerName,
      type: form.type,
      veterinarian: form.veterinarian,
      reason: form.reason.trim(),
      temperatureC: Number(form.temperatureC) || 38.5,
      heartRateBpm: Number(form.heartRateBpm) || 100,
      weightKg: Number(form.weightKg) || patient.weightKg,
      diagnosis: form.diagnosis.trim(),
      treatment: form.treatment.trim() || 'Observación clínica y control.',
      followUpPending: form.followUpPending,
      followUpNote: form.followUpPending
        ? `${patient.name} (${form.type.toLowerCase()}) pendiente de control.`
        : undefined,
    });
    setForm({
      patientId: patients[0]?.id ?? '',
      type: 'Consulta',
      veterinarian: 'Dra. Andrea Meneses',
      reason: '',
      temperatureC: '38.5',
      heartRateBpm: '100',
      weightKg: '',
      diagnosis: '',
      treatment: '',
      followUpPending: false,
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
            aria-label="Filtrar por paciente"
            className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[13px] text-on-surface"
          >
            <option value="todos">Todos los pacientes</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.ownerName}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-container rounded-md border border-outline-variant">
            {(
              ['Todos', 'Pendientes', 'Consulta', 'Posoperatorio', 'Control', 'Urgencia'] as const
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva evolución</span>
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {filtered.map((rec) => (
          <article
            key={rec.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-outline-variant">
              <div>
                <h3 className="font-headline text-[20px] text-on-surface">
                  {rec.patientName} — {rec.type}
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  {rec.species} · Propietario: {rec.ownerName} · {rec.veterinarian} ·{' '}
                  <span className="font-mono">{rec.date}</span>
                </p>
              </div>
              {rec.followUpPending ? (
                <button
                  type="button"
                  onClick={() => onCompleteFollowUp(rec.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-warning-container/60 border border-outline-variant text-on-warning-container text-[12px] font-semibold hover:bg-warning-container transition-colors whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Marcar control realizado</span>
                </button>
              ) : (
                <span className="text-[12px] font-semibold text-success">
                  Control al día
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-6 text-[13px] font-mono tabular-nums text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-secondary" />
                {rec.temperatureC.toFixed(1)} °C
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-error" />
                {rec.heartRateBpm} lpm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-primary" />
                {rec.weightKg.toFixed(1)} kg
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[14px]">
              <div>
                <p className="text-[12px] font-semibold text-on-surface-variant mb-1">
                  Motivo de consulta
                </p>
                <p className="text-on-surface leading-relaxed">{rec.reason}</p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-variant mb-1">
                  Diagnóstico
                </p>
                <p className="text-on-surface leading-relaxed">{rec.diagnosis}</p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-variant mb-1">
                  Tratamiento y fórmula
                </p>
                <p className="text-on-surface leading-relaxed">{rec.treatment}</p>
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center">
            <p className="text-[14px] text-on-surface-variant">
              No hay historias clínicas registradas con este criterio de búsqueda.
            </p>
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        title="Nueva evolución clínica"
        subtitle="Al guardar se incrementará automáticamente el contador de consultas hoy"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Paciente *
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.ownerName})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Tipo de atención
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as RecordType })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Consulta">Consulta</option>
                <option value="Urgencia">Urgencia</option>
                <option value="Control">Control</option>
                <option value="Posoperatorio">Posoperatorio</option>
                <option value="Vacunación">Vacunación</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Temperatura (°C)
              <input
                type="number"
                step="0.1"
                value={form.temperatureC}
                onChange={(e) => setForm({ ...form, temperatureC: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Frecuencia cardíaca (lpm)
              <input
                type="number"
                value={form.heartRateBpm}
                onChange={(e) => setForm({ ...form, heartRateBpm: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Motivo de consulta *
            <input
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              placeholder="Ej. Decaimiento y pérdida de apetito"
            />
          </label>

          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Diagnóstico *
            <textarea
              required
              rows={2}
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>

          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Tratamiento / Fórmula médica
            <textarea
              rows={2}
              value={form.treatment}
              onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-[13px] text-on-surface">
            <input
              type="checkbox"
              checked={form.followUpPending}
              onChange={(e) =>
                setForm({ ...form, followUpPending: e.target.checked })
              }
              className="rounded border-outline-variant"
            />
            <span>Marcar paciente como pendiente de control (mostrar en alertas)</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[14px] font-semibold hover:bg-surface-container"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container"
            >
              Registrar evolución
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
