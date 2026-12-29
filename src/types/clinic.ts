export type RouteId =
  | 'dashboard'
  | 'pacientes'
  | 'historias'
  | 'peluqueria'
  | 'inventario'
  | 'caja'
  | 'hospitalizacion'
  | 'cirugias'
  | 'agenda';

export type Species = 'Canino' | 'Felino' | 'Otro';
export type Sex = 'Macho' | 'Hembra';

export interface Patient {
  id: string;
  name: string;
  species: Species;
  breed: string;
  sex: Sex;
  age: string;
  weightKg: number;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  allergies?: string;
  notes?: string;
  lastVisit: string;
  status: 'Activo' | 'Hospitalizado' | 'En control';
}

export type RecordType =
  | 'Consulta'
  | 'Urgencia'
  | 'Control'
  | 'Posoperatorio'
  | 'Vacunación';

export interface ClinicalRecord {
  id: string;
  patientId: string;
  patientName: string;
  species: Species;
  ownerName: string;
  date: string;
  type: RecordType;
  veterinarian: string;
  reason: string;
  temperatureC: number;
  heartRateBpm: number;
  weightKg: number;
  diagnosis: string;
  treatment: string;
  followUpNote?: string;
  followUpPending: boolean;
}

export type GroomingStatus =
  | 'En espera'
  | 'En proceso'
  | 'Listo para entrega'
  | 'Entregado';

export interface GroomingOrder {
  id: string;
  patientId: string;
  patientName: string;
  species: Species;
  breed: string;
  ownerName: string;
  ownerPhone: string;
  service: string;
  groomer: string;
  time: string;
  price: number;
  status: GroomingStatus;
  notes?: string;
}

export type InventoryCategory =
  | 'Medicamento'
  | 'Vacuna'
  | 'Insumo quirúrgico'
  | 'Higiene'
  | 'Alimento';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  batch: string;
  stock: number;
  minStock: number;
  unit: string;
  unitPrice: number;
  expiryDate: string; // YYYY-MM-DD
  daysToExpiry: number;
  supplier: string;
  pendingOrderQty?: number;
}

export type PaymentMethod = 'Efectivo' | 'Transferencia' | 'Tarjeta';
export type MovementType = 'Ingreso' | 'Egreso';

export interface CashMovement {
  id: string;
  time: string;
  type: MovementType;
  category: string;
  description: string;
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface Receivable {
  id: string;
  ownerName: string;
  ownerPhone: string;
  patientName: string;
  concept: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  status: 'Pendiente' | 'Pagado';
}

export interface HospitalizedPatient {
  id: string;
  patientId: string;
  patientName: string;
  species: Species;
  breed: string;
  ownerName: string;
  cage: string;
  admittedDate: string;
  diagnosis: string;
  status: 'Estable' | 'En observación' | 'Alta programada';
  temperatureC: number;
  nextMedication: string;
  nextMedTime: string;
  veterinarian: string;
}

export interface Surgery {
  id: string;
  patientId: string;
  patientName: string;
  species: Species;
  ownerName: string;
  procedure: string;
  time: string;
  surgeon: string;
  anesthesia: string;
  estimatedDuration: string;
  status: 'Programada' | 'En quirófano' | 'Completada';
  notes?: string;
}

export interface Appointment {
  id: string;
  time: string;
  patientName: string;
  species: Species;
  ownerName: string;
  service: string;
  veterinarian: string;
  status: 'Pendiente' | 'Confirmada' | 'En curso' | 'Completada' | 'Cancelada';
  isUrgent?: boolean;
}

export interface MonthlyChartPoint {
  month: string;
  revenueMillions: number;
  expensesMillions: number;
}

export interface ServiceShare {
  label: string;
  countLabel: string;
  percentage: number;
  colorClass: string;
}

export interface InventoryFilterPreset {
  tab: 'todos' | 'bajo' | 'agotado' | 'vencer';
}

export interface ClinicState {
  cashOpen: boolean;
  openingBalance: number;
  baseMonthlySales: number;
  baseMonthlyExpenses: number;
  baseDailyIngresosDelta?: number;
  patients: Patient[];
  clinicalRecords: ClinicalRecord[];
  groomingOrders: GroomingOrder[];
  inventory: InventoryItem[];
  movements: CashMovement[];
  receivables: Receivable[];
  hospitalized: HospitalizedPatient[];
  surgeries: Surgery[];
  appointments: Appointment[];
  consultasCompletedToday: number;
  urgenciasToday: number;
}
