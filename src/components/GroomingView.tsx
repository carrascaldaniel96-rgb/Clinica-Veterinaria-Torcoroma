import React, { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { GroomingOrder, GroomingStatus, Patient } from '../types/clinic';
import { formatCOP } from '../utils/format';
import { Modal } from './Modal';

interface GroomingViewProps {
  orders: GroomingOrder[];
  patients: Patient[];
  onAdvanceStatus: (id: string, nextStatus: GroomingStatus) => void;
  onAddOrder: (order: Omit<GroomingOrder, 'id'>) => void;
}

const COLUMNS: { status: GroomingStatus; next?: GroomingStatus; actionLabel?: string }[] = [
  { status: 'En espera', next: 'En proceso', actionLabel: 'Iniciar baño' },
  { status: 'En proceso', next: 'Listo para entrega', actionLabel: 'Marcar listo' },
  { status: 'Listo para entrega', next: 'Entregado', actionLabel: 'Entregar' },
  { status: 'Entregado' },
];

export function GroomingView({
  orders,
  patients,
  onAdvanceStatus,
  onAddOrder,
}: GroomingViewProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    patientId: patients[0]?.id ?? '',
    service: 'Baño y corte completo',
    groomer: 'Natalia Pardo',
    time: '14:30',
    price: '65000',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === form.patientId);
    if (!patient) return;
    onAddOrder({
      patientId: patient.id,
      patientName: patient.name,
      species: patient.species,
      breed: patient.breed,
      ownerName: patient.ownerName,
      ownerPhone: patient.ownerPhone,
      service: form.service.trim() || 'Baño completo',
      groomer: form.groomer,
      time: form.time,
      price: Math.max(0, Number(form.price) || 0),
      status: 'En espera',
      notes: form.notes.trim() || undefined,
    });
    setForm({
      patientId: patients[0]?.id ?? '',
      service: 'Baño y corte completo',
      groomer: 'Natalia Pardo',
      time: '14:30',
      price: '65000',
      notes: '',
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[14px] text-on-surface-variant">
          {orders.length} servicios programados hoy ·{' '}
          {orders.filter((o) => o.status === 'En proceso').length} en proceso.
        </p>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo turno</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col) => {
          const items = orders.filter((o) => o.status === col.status);
          return (
            <section
              key={col.status}
              className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  {col.status}
                </h3>
                <span className="font-mono text-[12px] font-semibold text-on-surface-variant tabular-nums">
                  {items.length}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {items.map((o) => (
                  <article
                    key={o.id}
                    className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[15px] font-semibold text-on-surface">
                          {o.patientName}
                        </p>
                        <p className="text-[12px] text-on-surface-variant">
                          {o.breed} · {o.ownerName}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] text-primary font-semibold tabular-nums">
                        {o.time}
                      </span>
                    </div>

                    <p className="text-[13px] text-on-surface">{o.service}</p>

                    <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
                      <span>{o.groomer}</span>
                      <span className="font-mono font-semibold text-on-surface tabular-nums">
                        {formatCOP(o.price)}
                      </span>
                    </div>

                    {o.notes && (
                      <p className="text-[12px] text-on-surface-variant italic border-t border-outline-variant/60 pt-2">
                        {o.notes}
                      </p>
                    )}

                    {col.next && col.actionLabel && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStatus(o.id, col.next!)}
                        className="mt-1 inline-flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-colors"
                      >
                        <span>{col.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </article>
                ))}
                {items.length === 0 && (
                  <p className="text-[12px] text-on-surface-variant text-center py-6">
                    Sin mascotas en esta etapa.
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        title="Agendar baño y peluquería"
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
                  {p.name} ({p.breed})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Servicio
            <select
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            >
              <option value="Baño y corte completo">Baño y corte completo</option>
              <option value="Baño medicado dermatológico">Baño medicado dermatológico</option>
              <option value="Deslanado y cepillado seco">Deslanado y cepillado seco</option>
              <option value="Spa felino tranquilo">Spa felino tranquilo</option>
              <option value="Arreglo facial y uñas">Arreglo facial y uñas</option>
            </select>
          </label>
          <div className="grid grid-cols-3 gap-3">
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
              Valor (COP)
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Estilista
              <select
                value={form.groomer}
                onChange={(e) => setForm({ ...form, groomer: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Natalia Pardo">Natalia Pardo</option>
                <option value="Sebastián Ortiz">Sebastián Ortiz</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Indicaciones especiales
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
              Guardar turno
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
