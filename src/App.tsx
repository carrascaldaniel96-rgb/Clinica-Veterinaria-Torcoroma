/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Appointment,
  CashMovement,
  ClinicState,
  ClinicalRecord,
  GroomingOrder,
  GroomingStatus,
  HospitalizedPatient,
  InventoryFilterPreset,
  InventoryItem,
  Patient,
  PaymentMethod,
  RouteId,
  Surgery,
} from './types/clinic';
import { INITIAL_CLINIC_STATE } from './data/seedData';
import { getCurrentTimeHHMM } from './utils/format';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { ClinicalRecordsView } from './components/ClinicalRecordsView';
import { GroomingView } from './components/GroomingView';
import { InventoryView } from './components/InventoryView';
import { CashView } from './components/CashView';
import { HospitalizationView } from './components/HospitalizationView';
import { SurgeriesView } from './components/SurgeriesView';
import { AgendaView } from './components/AgendaView';

const STORAGE_KEY = 'torcoroma_clinic_state_v1';
const THEME_KEY = 'torcoroma_dark_mode';

function loadInitialState(): ClinicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClinicState;
      if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.movements)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed state
  }
  return INITIAL_CLINIC_STATE;
}

export default function App() {
  const [state, setState] = useState<ClinicState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [inventoryTabPreset, setInventoryTabPreset] =
    useState<InventoryFilterPreset['tab']>('todos');
  const [recordPatientPreset, setRecordPatientPreset] = useState<string>('todos');
  const [toast, setToast] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleNavigate = (route: RouteId, preset?: InventoryFilterPreset) => {
    if (route === 'inventario') {
      setInventoryTabPreset(preset?.tab ?? 'todos');
    }
    if (route === 'historias') {
      setRecordPatientPreset('todos');
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRecordForPatient = (patientId: string) => {
    setRecordPatientPreset(patientId);
    setActiveRoute('historias');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Patients
  const handleAddPatient = (patient: Omit<Patient, 'id' | 'lastVisit'>) => {
    const newPatient: Patient = {
      ...patient,
      id: `pat-${Date.now()}`,
      lastVisit: '29 Dic 2026',
    };
    setState((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
    }));
    showToast(`Paciente ${newPatient.name} registrado correctamente.`);
  };

  // Clinical records
  const handleAddRecord = (record: Omit<ClinicalRecord, 'id' | 'date'>) => {
    const newRec: ClinicalRecord = {
      ...record,
      id: `hc-${Date.now()}`,
      date: '29 Dic 2026',
    };
    setState((prev) => ({
      ...prev,
      clinicalRecords: [newRec, ...prev.clinicalRecords],
      consultasCompletedToday: prev.consultasCompletedToday + 1,
      urgenciasToday:
        record.type === 'Urgencia'
          ? prev.urgenciasToday + 1
          : prev.urgenciasToday,
    }));
    showToast(`Evolución registrada para ${newRec.patientName}.`);
  };

  const handleCompleteFollowUp = (recordId: string) => {
    setState((prev) => ({
      ...prev,
      clinicalRecords: prev.clinicalRecords.map((r) =>
        r.id === recordId ? { ...r, followUpPending: false } : r
      ),
    }));
    showToast('Control médico marcado como completado.');
  };

  // Grooming
  const handleAdvanceGrooming = (id: string, nextStatus: GroomingStatus) => {
    setState((prev) => ({
      ...prev,
      groomingOrders: prev.groomingOrders.map((o) =>
        o.id === id ? { ...o, status: nextStatus } : o
      ),
    }));
    showToast(`Turno actualizado a "${nextStatus}".`);
  };

  const handleAddGrooming = (order: Omit<GroomingOrder, 'id'>) => {
    setState((prev) => ({
      ...prev,
      groomingOrders: [{ ...order, id: `pel-${Date.now()}` }, ...prev.groomingOrders],
    }));
    showToast(`Turno de peluquería agendado para ${order.patientName}.`);
  };

  // Inventory
  const handleAdjustStock = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i
      ),
    }));
  };

  const handleGenerateOrder = (id: string, qty: number) => {
    const item = state.inventory.find((i) => i.id === id);
    if (!item) return;
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === id
          ? { ...i, stock: i.stock + qty, pendingOrderQty: undefined }
          : i
      ),
    }));
    showToast(`Reposición registrada: +${qty} ${item.unit} de ${item.name}.`);
  };

  const handleAddInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      inventory: [{ ...item, id: `inv-${Date.now()}` }, ...prev.inventory],
    }));
    showToast(`Producto ${item.name} agregado al inventario.`);
  };

  // Cash & Receivables
  const handleToggleCashOpen = () => {
    setState((prev) => {
      const next = !prev.cashOpen;
      showToast(next ? 'Caja diaria reabierta.' : 'Caja diaria cerrada correctamente.');
      return { ...prev, cashOpen: next };
    });
  };

  const handleAddMovement = (mov: Omit<CashMovement, 'id'>) => {
    setState((prev) => ({
      ...prev,
      movements: [...prev.movements, { ...mov, id: `mov-${Date.now()}` }],
    }));
    showToast(`${mov.type} registrado en caja.`);
  };

  const handlePayReceivable = (id: string, method: PaymentMethod) => {
    const rec = state.receivables.find((r) => r.id === id);
    if (!rec || rec.status === 'Pagado') return;
    const due = rec.totalAmount - rec.paidAmount;
    const newMov: CashMovement = {
      id: `mov-${Date.now()}`,
      time: getCurrentTimeHHMM(),
      type: 'Ingreso',
      category: 'Pago de cartera',
      description: `Cobro saldo ${rec.ownerName} (${rec.patientName})`,
      method,
      amount: due,
      reference: `CXC-${rec.id.split('-')[1] ?? '1'}`,
    };
    setState((prev) => ({
      ...prev,
      receivables: prev.receivables.map((r) =>
        r.id === id ? { ...r, paidAmount: r.totalAmount, status: 'Pagado' } : r
      ),
      movements: [...prev.movements, newMov],
    }));
    showToast(`Pago de ${rec.ownerName} ingresado a caja.`);
  };

  // Hospitalization
  const handleUpdateHospStatus = (
    id: string,
    status: HospitalizedPatient['status']
  ) => {
    setState((prev) => ({
      ...prev,
      hospitalized: prev.hospitalized.map((h) =>
        h.id === id ? { ...h, status } : h
      ),
    }));
  };

  const handleDischargeHosp = (id: string) => {
    const target = state.hospitalized.find((h) => h.id === id);
    setState((prev) => ({
      ...prev,
      hospitalized: prev.hospitalized.filter((h) => h.id !== id),
      patients: target
        ? prev.patients.map((p) =>
            p.id === target.patientId ? { ...p, status: 'Activo' } : p
          )
        : prev.patients,
    }));
    if (target) showToast(`${target.patientName} dado de alta de hospitalización.`);
  };

  // Surgeries
  const handleUpdateSurgeryStatus = (id: string, status: Surgery['status']) => {
    setState((prev) => ({
      ...prev,
      surgeries: prev.surgeries.map((s) =>
        s.id === id ? { ...s, status } : s
      ),
    }));
    showToast(`Cirugía actualizada a "${status}".`);
  };

  const handleAddSurgery = (surgery: Omit<Surgery, 'id'>) => {
    setState((prev) => ({
      ...prev,
      surgeries: [...prev.surgeries, { ...surgery, id: `cir-${Date.now()}` }],
    }));
    showToast(`Cirugía programada para ${surgery.patientName}.`);
  };

  // Agenda
  const handleUpdateAppointmentStatus = (
    id: string,
    status: Appointment['status']
  ) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
      consultasCompletedToday:
        status === 'Completada'
          ? prev.consultasCompletedToday + 1
          : prev.consultasCompletedToday,
    }));
    showToast(`Cita marcada como "${status}".`);
  };

  const handleAddAppointment = (appt: Omit<Appointment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      appointments: [...prev.appointments, { ...appt, id: `cit-${Date.now()}` }],
    }));
    showToast(`Cita agendada para ${appt.patientName} a las ${appt.time}.`);
  };

  const activeSurgeriesCount = state.surgeries.filter(
    (s) => s.status !== 'Completada'
  ).length;
  const pendingAppointmentsCount = state.appointments.filter(
    (a) => a.status !== 'Completada' && a.status !== 'Cancelada'
  ).length;

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={(route) => handleNavigate(route)}
      cashOpen={state.cashOpen}
      hospitalizedCount={state.hospitalized.length}
      surgeriesCount={activeSurgeriesCount}
      pendingAppointmentsCount={pendingAppointmentsCount}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
    >
      {activeRoute === 'dashboard' && (
        <DashboardView state={state} onNavigate={handleNavigate} />
      )}
      {activeRoute === 'pacientes' && (
        <PatientsView
          patients={state.patients}
          onAddPatient={handleAddPatient}
          onOpenRecordForPatient={handleOpenRecordForPatient}
        />
      )}
      {activeRoute === 'historias' && (
        <ClinicalRecordsView
          key={recordPatientPreset}
          records={state.clinicalRecords}
          patients={state.patients}
          initialPatientFilter={recordPatientPreset}
          onAddRecord={handleAddRecord}
          onCompleteFollowUp={handleCompleteFollowUp}
        />
      )}
      {activeRoute === 'peluqueria' && (
        <GroomingView
          orders={state.groomingOrders}
          patients={state.patients}
          onAdvanceStatus={handleAdvanceGrooming}
          onAddOrder={handleAddGrooming}
        />
      )}
      {activeRoute === 'inventario' && (
        <InventoryView
          key={inventoryTabPreset}
          items={state.inventory}
          initialTab={inventoryTabPreset}
          onAdjustStock={handleAdjustStock}
          onGenerateOrder={handleGenerateOrder}
          onAddItem={handleAddInventoryItem}
        />
      )}
      {activeRoute === 'caja' && (
        <CashView
          cashOpen={state.cashOpen}
          openingBalance={state.openingBalance}
          movements={state.movements}
          receivables={state.receivables}
          onToggleCashOpen={handleToggleCashOpen}
          onAddMovement={handleAddMovement}
          onPayReceivable={handlePayReceivable}
        />
      )}
      {activeRoute === 'hospitalizacion' && (
        <HospitalizationView
          hospitalized={state.hospitalized}
          onUpdateStatus={handleUpdateHospStatus}
          onDischarge={handleDischargeHosp}
        />
      )}
      {activeRoute === 'cirugias' && (
        <SurgeriesView
          surgeries={state.surgeries}
          patients={state.patients}
          onUpdateStatus={handleUpdateSurgeryStatus}
          onAddSurgery={handleAddSurgery}
        />
      )}
      {activeRoute === 'agenda' && (
        <AgendaView
          appointments={state.appointments}
          onUpdateStatus={handleUpdateAppointmentStatus}
          onAddAppointment={handleAddAppointment}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-on-surface text-surface text-[13px] font-semibold border border-outline-variant/20"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
