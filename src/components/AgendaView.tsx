import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { Appointment, Species } from '../types/clinic';
import { Modal } from './Modal';

interface AgendaViewProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: Appointment['status']) => void;
  onAddAppointment: (appt: Omit<Appointment, 'id'>) => void;
}

export function AgendaView({
  appointments,
  onUpdateStatus,
  onAddAppointment,
}: AgendaViewProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    time: '15:15',
    patientName: '',
    species: 'Canino' as Species,
    ownerName: '',
    service: 'Consulta general',
    veterinarian: 'Dra. Andrea Meneses',
    isUrgent: false,
  });

  const sorted = [...appointments].sort((a, b) => a.time.localeCompare(b.time));
  const activeCount = appointments.filter(
    (a) => a.status !== 'Completada' && a.status !== 'Cancelada'
  ).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.ownerName.trim()) return;
    onAddAppointment({
      time: form.time,
      patientName: form.patientName.trim(),
      species: form.species,
      ownerName: form.ownerName.trim(),
      service: form.service,
      veterinarian: form.veterinarian,
      status: 'Pendiente',
      isUrgent: form.isUrgent,
    });
    setForm({
      time: '15:15',
      patientName: '',
      species: 'Canino',
      ownerName: '',
      service: 'Consulta general',
      veterinarian: 'Dra. Andrea Meneses',
      isUrgent: false,
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[14px] text-on-surface-variant">
          {activeCount} citas pendientes para hoy, 29 de diciembre de 2026.
        </p>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Agendar cita</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-[12px] font-semibold text-on-surface-variant">
                <th className="py-3 px-4">Hora</th>
                <th className="py-3 px-4">Paciente</th>
                <th className="py-3 px-4">Servicio</th>
                <th className="py-3 px-4">Médico</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {sorted.map((a) => (
                <tr key={a.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4 font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {a.time}
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-[14px] font-semibold text-on-surface">
                      {a.patientName}
                      {a.isUrgent && (
                        <span className="ml-2 text-[12px] font-semibold text-error">
                          Urgencia
                        </span>
                      )}
                    </p>
                    <p className="text-[12px] text-on-surface-variant">
                      {a.species} · {a.ownerName}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[14px] text-on-surface">
                    {a.service}
                  </td>
                  <td className="py-3 px-4 text-[13px] text-on-surface-variant">
                    {a.veterinarian}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-[12px] font-semibold ${
                        a.status === 'Completada'
                          ? 'text-success'
                          : a.status === 'Confirmada'
                            ? 'text-primary'
                            : a.status === 'Cancelada'
                              ? 'text-error'
                              : 'text-warning'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {a.status !== 'Completada' && a.status !== 'Cancelada' && (
                      <div className="inline-flex items-center gap-2">
                        {a.status === 'Pendiente' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(a.id, 'Confirmada')}
                            className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container-high"
                          >
                            Confirmar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(a.id, 'Completada')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Atender</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={createOpen}
        title="Agendar nueva cita"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Hora
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Especie
              <select
                value={form.species}
                onChange={(e) =>
                  setForm({ ...form, species: e.target.value as Species })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Canino">Canino</option>
                <option value="Felino">Felino</option>
                <option value="Otro">Otro</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Nombre de la mascota *
            <input
              required
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Propietario *
            <input
              required
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Servicio
              <input
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Médico asignado
              <select
                value={form.veterinarian}
                onChange={(e) =>
                  setForm({ ...form, veterinarian: e.target.value })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Dra. Andrea Meneses">Dra. Andrea Meneses</option>
                <option value="Dr. Felipe Vargas">Dr. Felipe Vargas</option>
              </select>
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] text-on-surface">
            <input
              type="checkbox"
              checked={form.isUrgent}
              onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
            />
            <span>Marcar como atención de urgencia</span>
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
              Guardar cita
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
