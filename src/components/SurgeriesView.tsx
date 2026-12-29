import React, { useState } from 'react';
import { Plus, Clock } from 'lucide-react';
import { Patient, Surgery } from '../types/clinic';
import { Modal } from './Modal';

interface SurgeriesViewProps {
  surgeries: Surgery[];
  patients: Patient[];
  onUpdateStatus: (id: string, status: Surgery['status']) => void;
  onAddSurgery: (surgery: Omit<Surgery, 'id'>) => void;
}

export function SurgeriesView({
  surgeries,
  patients,
  onUpdateStatus,
  onAddSurgery,
}: SurgeriesViewProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    patientId: patients[0]?.id ?? '',
    procedure: '',
    time: '15:30',
    surgeon: 'Dra. Andrea Meneses',
    anesthesia: 'Propofol + isoflurano',
    estimatedDuration: '60 min',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === form.patientId);
    if (!patient || !form.procedure.trim()) return;
    onAddSurgery({
      patientId: patient.id,
      patientName: patient.name,
      species: patient.species,
      ownerName: patient.ownerName,
      procedure: form.procedure.trim(),
      time: form.time,
      surgeon: form.surgeon,
      anesthesia: form.anesthesia,
      estimatedDuration: form.estimatedDuration,
      status: 'Programada',
      notes: form.notes.trim() || undefined,
    });
    setForm({
      patientId: patients[0]?.id ?? '',
      procedure: '',
      time: '15:30',
      surgeon: 'Dra. Andrea Meneses',
      anesthesia: 'Propofol + isoflurano',
      estimatedDuration: '60 min',
      notes: '',
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[14px] text-on-surface-variant">
          {surgeries.filter((s) => s.status !== 'Completada').length} cirugías activas programadas para hoy.
        </p>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Programar cirugía</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {surgeries.map((s) => (
          <article
            key={s.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant">
              <div>
                <h3 className="font-headline text-[20px] text-on-surface">
                  {s.procedure}
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  {s.patientName} ({s.species}) · Propietario: {s.ownerName}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
                <Clock className="w-4 h-4" />
                {s.time}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <p className="text-[12px] text-on-surface-variant">Cirujano</p>
                <p className="font-semibold text-on-surface mt-0.5">{s.surgeon}</p>
              </div>
              <div>
                <p className="text-[12px] text-on-surface-variant">Duración est.</p>
                <p className="font-mono text-on-surface mt-0.5">{s.estimatedDuration}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[12px] text-on-surface-variant">Protocolo anestésico</p>
                <p className="text-on-surface mt-0.5">{s.anesthesia}</p>
              </div>
            </div>

            {s.notes && (
              <p className="text-[13px] text-on-surface-variant border-t border-outline-variant/60 pt-3">
                {s.notes}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span
                className={`text-[12px] font-semibold ${
                  s.status === 'Completada'
                    ? 'text-success'
                    : s.status === 'En quirófano'
                      ? 'text-warning'
                      : 'text-primary'
                }`}
              >
                Estado: {s.status}
              </span>
              <div className="flex items-center gap-2">
                {s.status === 'Programada' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(s.id, 'En quirófano')}
                    className="px-3 py-1.5 rounded bg-secondary text-on-secondary text-[12px] font-semibold hover:opacity-90"
                  >
                    Iniciar quirófano
                  </button>
                )}
                {s.status === 'En quirófano' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(s.id, 'Completada')}
                    className="px-3 py-1.5 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container"
                  >
                    Finalizar cirugía
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={createOpen}
        title="Programar nueva cirugía"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            Procedimiento *
            <input
              required
              value={form.procedure}
              onChange={(e) => setForm({ ...form, procedure: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              placeholder="Ej. Orquiectomía canina"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Hora
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Duración estimada
              <input
                value={form.estimatedDuration}
                onChange={(e) =>
                  setForm({ ...form, estimatedDuration: e.target.value })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Cirujano responsable
            <select
              value={form.surgeon}
              onChange={(e) => setForm({ ...form, surgeon: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            >
              <option value="Dra. Andrea Meneses">Dra. Andrea Meneses</option>
              <option value="Dr. Felipe Vargas">Dr. Felipe Vargas</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Notas prequirúrgicas
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[14px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold"
            >
              Guardar cirugía
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
