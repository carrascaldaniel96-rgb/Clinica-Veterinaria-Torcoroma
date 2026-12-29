import React, { useMemo, useState } from 'react';
import { Search, Plus, Phone, Mail, ClipboardList } from 'lucide-react';
import { Patient, Sex, Species } from '../types/clinic';
import { Modal } from './Modal';
import { getInitials } from '../utils/format';

interface PatientsViewProps {
  patients: Patient[];
  onAddPatient: (patient: Omit<Patient, 'id' | 'lastVisit'>) => void;
  onOpenRecordForPatient: (patientId: string) => void;
}

export function PatientsView({
  patients,
  onAddPatient,
  onOpenRecordForPatient,
}: PatientsViewProps) {
  const [query, setQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<'Todos' | Species>('Todos');
  const [selected, setSelected] = useState<Patient | null>(patients[0] ?? null);
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    species: 'Canino' as Species,
    breed: '',
    sex: 'Macho' as Sex,
    age: '',
    weightKg: '',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    allergies: '',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      if (speciesFilter !== 'Todos' && p.species !== speciesFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.breed.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q) ||
        p.ownerPhone.toLowerCase().includes(q)
      );
    });
  }, [patients, query, speciesFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.ownerName.trim()) return;
    onAddPatient({
      name: form.name.trim(),
      species: form.species,
      breed: form.breed.trim() || 'Mestizo',
      sex: form.sex,
      age: form.age.trim() || '1 año',
      weightKg: Number(form.weightKg) || 5,
      ownerName: form.ownerName.trim(),
      ownerPhone: form.ownerPhone.trim() || 'Sin teléfono',
      ownerEmail: form.ownerEmail.trim() || 'Sin correo',
      allergies: form.allergies.trim() || undefined,
      notes: form.notes.trim() || undefined,
      status: 'Activo',
    });
    setForm({
      name: '',
      species: 'Canino',
      breed: '',
      sex: 'Macho',
      age: '',
      weightKg: '',
      ownerName: '',
      ownerPhone: '',
      ownerEmail: '',
      allergies: '',
      notes: '',
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar mascota, raza o propietario..."
              className="w-full pl-9 pr-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface placeholder:text-on-surface-variant"
            />
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-surface-container rounded-md border border-outline-variant"
            role="tablist"
            aria-label="Filtrar por especie"
          >
            {(['Todos', 'Canino', 'Felino', 'Otro'] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                role="tab"
                aria-selected={speciesFilter === sp}
                onClick={() => setSpeciesFilter(sp)}
                className={`px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  speciesFilter === sp
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {sp}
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
          <span>Nuevo paciente</span>
        </button>
      </div>

      {/* Table + Detail Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-[12px] font-semibold text-on-surface-variant">
                  <th className="py-3 px-4">Paciente</th>
                  <th className="py-3 px-4">Propietario</th>
                  <th className="py-3 px-4">Peso</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Última visita</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {filtered.map((p) => {
                  const isSelected = selected?.id === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-surface-container'
                          : 'hover:bg-surface-container-low'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-[12px] font-semibold shrink-0">
                            {getInitials(p.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-on-surface truncate">
                              {p.name}
                            </p>
                            <p className="text-[12px] text-on-surface-variant truncate">
                              {p.species} · {p.breed}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-[14px] text-on-surface">{p.ownerName}</p>
                        <p className="text-[12px] font-mono text-on-surface-variant tabular-nums">
                          {p.ownerPhone}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-mono text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                        {p.weightKg.toFixed(1)} kg
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[12px] font-semibold ${
                            p.status === 'Hospitalizado'
                              ? 'text-warning'
                              : p.status === 'En control'
                                ? 'text-primary'
                                : 'text-success'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums">
                        {p.lastVisit}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-4 text-center text-[14px] text-on-surface-variant"
                    >
                      No se encontraron pacientes que coincidan con el filtro actual.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Panel */}
        <aside className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-5">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline-variant">
                <div>
                  <h3 className="font-headline text-[22px] text-on-surface leading-tight">
                    {selected.name}
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-1">
                    {selected.species} · {selected.breed} · {selected.sex}
                  </p>
                </div>
                <span className="text-[12px] font-semibold text-primary">
                  {selected.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <div>
                  <p className="text-[12px] text-on-surface-variant">Edad</p>
                  <p className="font-semibold text-on-surface mt-0.5">{selected.age}</p>
                </div>
                <div>
                  <p className="text-[12px] text-on-surface-variant">Peso actual</p>
                  <p className="font-mono font-semibold text-on-surface tabular-nums mt-0.5">
                    {selected.weightKg.toFixed(1)} kg
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-on-surface-variant">Última visita</p>
                  <p className="font-mono text-on-surface mt-0.5">{selected.lastVisit}</p>
                </div>
                <div>
                  <p className="text-[12px] text-on-surface-variant">Alergias</p>
                  <p className="text-on-surface mt-0.5">
                    {selected.allergies || 'Ninguna'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
                <p className="text-[12px] font-semibold text-on-surface-variant">
                  Propietario responsable
                </p>
                <p className="text-[15px] font-semibold text-on-surface">
                  {selected.ownerName}
                </p>
                <p className="inline-flex items-center gap-2 text-[13px] font-mono text-on-surface-variant">
                  <Phone className="w-3.5 h-3.5" />
                  {selected.ownerPhone}
                </p>
                <p className="inline-flex items-center gap-2 text-[13px] text-on-surface-variant">
                  <Mail className="w-3.5 h-3.5" />
                  {selected.ownerEmail}
                </p>
              </div>

              {selected.notes && (
                <div className="pt-4 border-t border-outline-variant">
                  <p className="text-[12px] font-semibold text-on-surface-variant mb-1">
                    Notas clínicas
                  </p>
                  <p className="text-[13px] text-on-surface leading-relaxed">
                    {selected.notes}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenRecordForPatient(selected.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Ver historia clínica</span>
              </button>
            </>
          ) : (
            <p className="text-[14px] text-on-surface-variant">
              Selecciona un paciente de la lista para consultar su ficha.
            </p>
          )}
        </aside>
      </div>

      {/* Create Patient Modal */}
      <Modal
        open={createOpen}
        title="Registrar nuevo paciente"
        subtitle="Ingresa los datos de la mascota y su propietario responsable"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Nombre de la mascota *
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Ej. Lucas"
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
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Raza
              <input
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Ej. Criollo / Beagle"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Sexo
              <select
                value={form.sex}
                onChange={(e) => setForm({ ...form, sex: e.target.value as Sex })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Macho">Macho</option>
                <option value="Hembra">Hembra</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Edad
              <input
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Ej. 3 años"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Peso (kg)
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Ej. 12.5"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Propietario *
              <input
                required
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Nombre completo"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Teléfono
              <input
                value={form.ownerPhone}
                onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="300 000 0000"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant sm:col-span-2">
              Correo electrónico
              <input
                type="email"
                value={form.ownerEmail}
                onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="correo@ejemplo.co"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant sm:col-span-2">
              Alergias o notas clínicas
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Antecedentes relevantes, sensibilidad a medicamentos..."
              />
            </label>
          </div>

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
              Guardar paciente
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
