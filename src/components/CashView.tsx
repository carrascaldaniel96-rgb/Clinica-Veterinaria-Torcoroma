import React, { useState } from 'react';
import {
  Plus,
  Lock,
  Unlock,
  CheckCircle2,
  TrendingUp,
  Receipt,
  Wallet,
} from 'lucide-react';
import {
  CashMovement,
  MovementType,
  PaymentMethod,
  Receivable,
} from '../types/clinic';
import { formatCOP, getCurrentTimeHHMM } from '../utils/format';
import { Modal } from './Modal';

interface CashViewProps {
  cashOpen: boolean;
  openingBalance: number;
  movements: CashMovement[];
  receivables: Receivable[];
  onToggleCashOpen: () => void;
  onAddMovement: (mov: Omit<CashMovement, 'id'>) => void;
  onPayReceivable: (id: string, method: PaymentMethod) => void;
}

export function CashView({
  cashOpen,
  openingBalance,
  movements,
  receivables,
  onToggleCashOpen,
  onAddMovement,
  onPayReceivable,
}: CashViewProps) {
  const [movOpen, setMovOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<Receivable | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Transferencia');

  const [form, setForm] = useState({
    type: 'Ingreso' as MovementType,
    category: 'Consulta médica',
    description: '',
    method: 'Efectivo' as PaymentMethod,
    amount: '',
  });

  const ingresos = movements
    .filter((m) => m.type === 'Ingreso')
    .reduce((acc, m) => acc + m.amount, 0);
  const egresos = movements
    .filter((m) => m.type === 'Egreso')
    .reduce((acc, m) => acc + m.amount, 0);
  const saldo = openingBalance + ingresos - egresos;

  const pendingReceivables = receivables.filter((r) => r.status === 'Pendiente');
  const totalPending = pendingReceivables.reduce(
    (acc, r) => acc + (r.totalAmount - r.paidAmount),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount <= 0 || !form.description.trim()) return;
    onAddMovement({
      time: getCurrentTimeHHMM(),
      type: form.type,
      category: form.category,
      description: form.description.trim(),
      method: form.method,
      amount,
      reference:
        form.type === 'Ingreso'
          ? `REC-${420 + movements.length}`
          : `EGR-${110 + movements.length}`,
    });
    setForm({
      type: 'Ingreso',
      category: 'Consulta médica',
      description: '',
      method: 'Efectivo',
      amount: '',
    });
    setMovOpen(false);
  };

  const handleConfirmPay = () => {
    if (!payTarget) return;
    onPayReceivable(payTarget.id, payMethod);
    setPayTarget(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
              cashOpen
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            {cashOpen ? 'Caja Abierta · 29 Dic 2026' : 'Caja Cerrada'}
          </span>
          <span className="text-[12px] text-on-surface-variant font-mono">
            Base inicial {formatCOP(openingBalance)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleCashOpen}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[13px] font-semibold hover:bg-surface-container whitespace-nowrap"
          >
            {cashOpen ? (
              <>
                <Lock className="w-4 h-4 text-secondary" />
                <span>Cerrar caja</span>
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4 text-success" />
                <span>Reabrir caja</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!cashOpen}
            onClick={() => setMovOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar movimiento</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Ingresos del día
            </span>
            <TrendingUp className="w-4 h-4 text-success" />
          </div>
          <p className="font-headline text-[28px] text-on-surface tabular-nums">
            {formatCOP(ingresos)}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Egresos del día
            </span>
            <Receipt className="w-4 h-4 text-secondary" />
          </div>
          <p className="font-headline text-[28px] text-on-surface tabular-nums">
            {formatCOP(egresos)}
          </p>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Saldo disponible
            </span>
            <Wallet className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-[28px] text-primary tabular-nums">
            {formatCOP(saldo)}
          </p>
        </div>
      </div>

      {/* Movements + Receivables Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low">
            <h3 className="text-[16px] font-semibold text-on-surface">
              Movimientos de hoy
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-[12px] font-semibold text-on-surface-variant bg-surface-container-low/50">
                  <th className="py-3 px-4">Hora / Ref.</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Medio</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {[...movements].reverse().map((m) => (
                  <tr key={m.id} className="hover:bg-surface-container-low">
                    <td className="py-3 px-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums">
                      <div>{m.time}</div>
                      {m.reference && <div>{m.reference}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[14px] text-on-surface">{m.description}</p>
                      <p className="text-[12px] text-on-surface-variant">
                        {m.type} · {m.category}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[13px] text-on-surface-variant whitespace-nowrap">
                      {m.method}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-[13px] font-semibold text-right tabular-nums whitespace-nowrap ${
                        m.type === 'Ingreso' ? 'text-success' : 'text-error'
                      }`}
                    >
                      {m.type === 'Ingreso' ? '+' : '−'} {formatCOP(m.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <div>
              <h3 className="text-[16px] font-semibold text-on-surface">
                Cuentas por cobrar
              </h3>
              <p className="text-[12px] text-on-surface-variant font-mono tabular-nums mt-0.5">
                Total pendiente: {formatCOP(totalPending)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {receivables.map((r) => {
              const due = r.totalAmount - r.paidAmount;
              return (
                <div
                  key={r.id}
                  className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-on-surface">
                        {r.ownerName}
                      </p>
                      <p className="text-[12px] text-on-surface-variant">
                        Paciente: {r.patientName} · Vence {r.dueDate}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-[13px] font-semibold tabular-nums whitespace-nowrap ${
                        r.status === 'Pagado' ? 'text-success' : 'text-secondary'
                      }`}
                    >
                      {r.status === 'Pagado' ? 'Pagado' : formatCOP(due)}
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant">{r.concept}</p>
                  {r.status === 'Pendiente' ? (
                    <button
                      type="button"
                      disabled={!cashOpen}
                      onClick={() => setPayTarget(r)}
                      className="mt-1 self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Registrar pago</span>
                    </button>
                  ) : (
                    <span className="text-[12px] font-semibold text-success mt-1">
                      Recaudado en caja
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Add Movement Modal */}
      <Modal
        open={movOpen}
        title="Registrar movimiento de caja"
        subtitle="Actualiza inmediatamente el saldo en caja y los indicadores del Panel Principal"
        onClose={() => setMovOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Tipo
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as MovementType })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Ingreso">Ingreso</option>
                <option value="Egreso">Egreso</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Medio de pago
              <select
                value={form.method}
                onChange={(e) =>
                  setForm({ ...form, method: e.target.value as PaymentMethod })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Tarjeta">Tarjeta</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Categoría
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            >
              <option value="Consulta médica">Consulta médica</option>
              <option value="Farmacia y productos">Farmacia y productos</option>
              <option value="Baño y peluquería">Baño y peluquería</option>
              <option value="Cirugía y hospitalización">Cirugía y hospitalización</option>
              <option value="Insumos quirúrgicos">Insumos quirúrgicos</option>
              <option value="Mensajería">Mensajería</option>
              <option value="Servicios y arriendo">Servicios y arriendo</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Descripción / Concepto *
            <input
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              placeholder="Ej. Consulta general y vacuna"
            />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Monto (COP) *
            <input
              type="number"
              required
              min="100"
              step="100"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface font-mono"
              placeholder="Ej. 85000"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMovOpen(false)}
              className="px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[14px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold"
            >
              Guardar movimiento
            </button>
          </div>
        </form>
      </Modal>

      {/* Pay Receivable Modal */}
      <Modal
        open={Boolean(payTarget)}
        title="Registrar pago de cuenta"
        subtitle={
          payTarget
            ? `${payTarget.ownerName} — ${payTarget.patientName}`
            : undefined
        }
        onClose={() => setPayTarget(null)}
        maxWidth="max-w-md"
      >
        {payTarget && (
          <div className="flex flex-col gap-4">
            <p className="text-[14px] text-on-surface">{payTarget.concept}</p>
            <p className="font-headline text-[28px] text-primary tabular-nums">
              {formatCOP(payTarget.totalAmount - payTarget.paidAmount)}
            </p>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Medio de pago
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Transferencia">Transferencia</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[14px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPay}
                className="px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-semibold"
              >
                Confirmar recaudo
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
