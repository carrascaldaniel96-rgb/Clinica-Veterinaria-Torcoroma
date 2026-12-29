import { useState } from 'react';
import {
  TrendingUp,
  Receipt,
  Wallet,
  LineChart,
  Banknote,
  PiggyBank,
  CalendarX2,
  PackageX,
  Stethoscope,
  Landmark,
  Calculator,
} from 'lucide-react';
import { ClinicState, InventoryFilterPreset, RouteId } from '../types/clinic';
import { MONTHLY_CHART_DATA, TOP_SERVICES_DATA } from '../data/seedData';
import { formatCOP, formatPercent } from '../utils/format';

interface DashboardViewProps {
  state: ClinicState;
  onNavigate: (route: RouteId, preset?: InventoryFilterPreset) => void;
}

export function DashboardView({ state, onNavigate }: DashboardViewProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const ingresosHoy = state.movements
    .filter((m) => m.type === 'Ingreso')
    .reduce((acc, m) => acc + m.amount, 0);

  const efectivoHoy = state.movements
    .filter((m) => m.type === 'Ingreso' && m.method === 'Efectivo')
    .reduce((acc, m) => acc + m.amount, 0);

  const transferenciasHoy = state.movements
    .filter((m) => m.type === 'Ingreso' && m.method === 'Transferencia')
    .reduce((acc, m) => acc + m.amount, 0);

  const tarjetasHoy = state.movements
    .filter((m) => m.type === 'Ingreso' && m.method === 'Tarjeta')
    .reduce((acc, m) => acc + m.amount, 0);

  const egresosHoy = state.movements
    .filter((m) => m.type === 'Egreso')
    .reduce((acc, m) => acc + m.amount, 0);

  const saldoCaja = state.openingBalance + ingresosHoy - egresosHoy;
  const ventasMes = state.baseMonthlySales + ingresosHoy;
  const gastosMes = state.baseMonthlyExpenses + egresosHoy;
  const gananciaEstimada = ventasMes - gastosMes;
  const margenNeto = ventasMes > 0 ? (gananciaEstimada / ventasMes) * 100 : 0;
  const prevMonthSales = 34400000;
  const growthVsNov = ((ventasMes - prevMonthSales) / prevMonthSales) * 100;

  const enObservacionCount = state.hospitalized.filter(
    (h) => h.status === 'En observación'
  ).length;

  const activeSurgeries = state.surgeries.filter((s) => s.status !== 'Completada');
  const pendingAppointments = state.appointments.filter(
    (a) => a.status !== 'Completada' && a.status !== 'Cancelada'
  );
  const nextAppointment = [...pendingAppointments].sort((a, b) =>
    a.time.localeCompare(b.time)
  )[0];

  const groomingActive = state.groomingOrders.filter(
    (g) => g.status === 'En proceso'
  ).length;

  const lowStockItems = state.inventory.filter((i) => i.stock <= i.minStock);
  const outOfStockItems = state.inventory.filter((i) => i.stock === 0);
  const expiringItems = state.inventory.filter((i) => i.daysToExpiry <= 30);

  const pendingFollowUps = state.clinicalRecords.filter((r) => r.followUpPending);
  const pendingReceivables = state.receivables.filter((r) => r.status === 'Pendiente');
  const totalReceivablesPending = pendingReceivables.reduce(
    (acc, r) => acc + (r.totalAmount - r.paidAmount),
    0
  );

  // Sync December bar dynamically with live monthly totals
  const chartData = MONTHLY_CHART_DATA.map((pt) =>
    pt.month === 'Dic'
      ? {
          ...pt,
          revenueMillions: ventasMes / 1_000_000,
          expensesMillions: gastosMes / 1_000_000,
        }
      : pt
  );
  const maxVal = Math.max(
    40,
    ...chartData.map((d) => Math.max(d.revenueMillions, d.expensesMillions))
  );

  const activeAlertsCount = [
    expiringItems.length > 0,
    outOfStockItems.length > 0,
    pendingFollowUps.length > 0,
    pendingReceivables.length > 0,
  ].filter(Boolean).length;

  const methodBreakdown =
    tarjetasHoy > 0
      ? `Efectivo ${formatCOP(efectivoHoy)} · Transf. ${formatCOP(transferenciasHoy)} · Tarjeta ${formatCOP(tarjetasHoy)}`
      : `Efectivo ${formatCOP(efectivoHoy)} · Transferencias ${formatCOP(transferenciasHoy)}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Financial Summary Strip (6 cards) */}
      <section aria-label="Indicadores financieros">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-headline text-[22px] leading-[28px] text-on-surface">
            Resumen financiero
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('caja')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-[12px] font-semibold hover:bg-surface-container transition-colors whitespace-nowrap"
          >
            <Calculator className="w-4 h-4 text-primary" />
            <span>Ir a caja diaria</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Ingresos del día
              </span>
              <TrendingUp className="w-5 h-5 text-success shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {formatCOP(ingresosHoy)}
            </p>
            <p className="text-[12px] text-on-surface-variant">{methodBreakdown}</p>
          </article>

          <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Egresos del día
              </span>
              <Receipt className="w-5 h-5 text-secondary shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {formatCOP(egresosHoy)}
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Insumos quirúrgicos y mensajería
            </p>
          </article>

          <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Saldo disponible en caja
              </span>
              <Wallet className="w-5 h-5 text-primary shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-primary tabular-nums">
              {formatCOP(saldoCaja)}
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Incluye base inicial de {formatCOP(state.openingBalance)}
            </p>
          </article>

          <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Ventas del mes
              </span>
              <LineChart className="w-5 h-5 text-primary shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {formatCOP(ventasMes)}
            </p>
            <p className="text-[12px] text-success font-medium">
              {growthVsNov >= 0 ? '+' : ''}
              {formatPercent(growthVsNov)} frente a noviembre
            </p>
          </article>

          <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Gastos del mes
              </span>
              <Banknote className="w-5 h-5 text-secondary shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {formatCOP(gastosMes)}
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Nómina, proveedores, arriendo y servicios
            </p>
          </article>

          <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-2">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Ganancia estimada
              </span>
              <PiggyBank className="w-5 h-5 text-success shrink-0" />
            </header>
            <p className="font-headline text-[28px] leading-[34px] text-success tabular-nums">
              {formatCOP(gananciaEstimada)}
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Margen operativo neto: {formatPercent(margenNeto)}
            </p>
          </article>
        </div>
      </section>

      {/* Clinical & Operational KPIs (6 compact cards) */}
      <section aria-label="Indicadores operativos">
        <h2 className="font-headline text-[22px] leading-[28px] text-on-surface mb-4">
          Actividad clínica y comercial
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('historias')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-surface-container-low transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Consultas hoy
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {state.consultasCompletedToday}
            </span>
            <span className="text-[12px] text-on-surface-variant">
              {state.urgenciasToday} urgencias
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('hospitalizacion')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-surface-container-low transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Hospitalizados
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {state.hospitalized.length}
            </span>
            <span className="text-[12px] text-on-surface-variant">
              {enObservacionCount} en observación
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('cirugias')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-surface-container-low transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Cirugías prog.
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {activeSurgeries.length}
            </span>
            <span className="text-[12px] text-on-surface-variant truncate w-full">
              OVH y profilaxis
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-surface-container-low transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Citas pendientes
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {pendingAppointments.length}
            </span>
            <span className="text-[12px] text-on-surface-variant">
              {nextAppointment ? `Próxima: ${nextAppointment.time}` : 'Agenda al día'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('peluqueria')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-surface-container-low transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Baños y peluquería
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-on-surface tabular-nums">
              {state.groomingOrders.length}
            </span>
            <span className="text-[12px] text-on-surface-variant">
              {groomingActive} en proceso
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inventario', { tab: 'bajo' })}
            className="text-left bg-warning-container/40 border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-1 hover:bg-warning-container/60 transition-colors"
          >
            <span className="text-[12px] font-semibold text-on-warning-container">
              Stock bajo
            </span>
            <span className="font-headline text-[28px] leading-[34px] text-warning tabular-nums">
              {lowStockItems.length}
            </span>
            <span className="text-[12px] text-on-warning-container">
              Revisar farmacia
            </span>
          </button>
        </div>
      </section>

      {/* Charts + Alerts Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 cols: Ingresos vs Gastos + Servicios más solicitados */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-[18px] leading-6 font-semibold text-on-surface">
                  Ingresos vs. Gastos y evolución de ventas
                </h3>
                <p className="text-[12px] text-on-surface-variant">
                  Últimos 6 meses (millones COP)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
                  <span className="w-3 h-3 rounded-sm bg-primary" />
                  <span>Ingresos</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
                  <span className="w-3 h-3 rounded-sm bg-wood-light" />
                  <span>Gastos</span>
                </span>
              </div>
            </div>

            {/* Interactive Bar Chart */}
            <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-56 pt-8 border-b border-outline-variant pb-2 relative">
              {chartData.map((pt) => {
                const revHeight = Math.min(
                  100,
                  Math.max(12, Math.round((pt.revenueMillions / maxVal) * 100))
                );
                const expHeight = Math.min(
                  100,
                  Math.max(10, Math.round((pt.expensesMillions / maxVal) * 100))
                );
                const isHovered = hoveredMonth === pt.month;
                const isCurrent = pt.month === 'Dic';

                return (
                  <div
                    key={pt.month}
                    onMouseEnter={() => setHoveredMonth(pt.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="flex flex-col items-center gap-2 h-full justify-end relative group"
                  >
                    {isHovered && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1.5 rounded bg-on-surface text-surface text-[11px] font-mono whitespace-nowrap pointer-events-none">
                        <div>Ing: ${pt.revenueMillions.toFixed(1)}M</div>
                        <div>Gas: ${pt.expensesMillions.toFixed(1)}M</div>
                      </div>
                    )}
                    <div className="w-full flex items-end justify-center gap-1.5 h-36">
                      <div
                        className={`w-4 sm:w-5 rounded-t transition-opacity ${
                          isHovered ? 'bg-primary-container' : 'bg-primary'
                        }`}
                        style={{ height: `${revHeight}%` }}
                        aria-label={`Ingresos ${pt.month}: ${pt.revenueMillions.toFixed(1)} millones`}
                      />
                      <div
                        className={`w-4 sm:w-5 rounded-t transition-opacity ${
                          isHovered ? 'bg-wood-warm' : 'bg-wood-light'
                        }`}
                        style={{ height: `${expHeight}%` }}
                        aria-label={`Gastos ${pt.month}: ${pt.expensesMillions.toFixed(1)} millones`}
                      />
                    </div>
                    <span
                      className={`font-mono text-[12px] font-medium ${
                        isCurrent ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                      }`}
                    >
                      {pt.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Servicios más solicitados */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6">
            <h3 className="text-[18px] leading-6 font-semibold text-on-surface mb-4">
              Servicios más solicitados del mes
            </h3>
            <div className="flex flex-col gap-4">
              {TOP_SERVICES_DATA.map((service) => (
                <div key={service.label} className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14px] text-on-surface">
                      {service.label}
                    </span>
                    <span className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                      {service.countLabel}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className={`h-full ${service.colorClass} rounded-full`}
                      style={{ width: `${service.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Right 4 cols: Alertas operativas */}
        <aside className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] leading-6 font-semibold text-on-surface">
              Alertas operativas
            </h3>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-2 rounded-full bg-error text-on-error text-[12px] font-semibold tabular-nums"
            >
              {activeAlertsCount}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {expiringItems.length > 0 && (
              <div className="p-3 rounded bg-error-container/50 border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-on-error-container">
                    Medicamentos próximos a vencer
                  </span>
                  <CalendarX2 className="w-[18px] h-[18px] text-error shrink-0" />
                </div>
                <p className="text-[12px] text-on-surface">
                  {expiringItems[0].name} (Lote {expiringItems[0].batch}) vence en{' '}
                  {expiringItems[0].daysToExpiry} días.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('inventario', { tab: 'vencer' })}
                  className="text-[12px] font-semibold text-error underline self-start mt-1"
                >
                  Revisar inventario
                </button>
              </div>
            )}

            {outOfStockItems.length > 0 && (
              <div className="p-3 rounded bg-warning-container/60 border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-on-warning-container">
                    Productos agotados
                  </span>
                  <PackageX className="w-[18px] h-[18px] text-warning shrink-0" />
                </div>
                <p className="text-[12px] text-on-surface">
                  {outOfStockItems
                    .slice(0, 2)
                    .map((i) => `${i.name} (0 ${i.unit})`)
                    .join(' y ')}
                  .
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('inventario', { tab: 'agotado' })}
                  className="text-[12px] font-semibold text-warning underline self-start mt-1"
                >
                  Generar pedido
                </button>
              </div>
            )}

            {pendingFollowUps.length > 0 && (
              <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-on-surface">
                    Pacientes pendientes de control
                  </span>
                  <Stethoscope className="w-[18px] h-[18px] text-primary shrink-0" />
                </div>
                <p className="text-[12px] text-on-surface-variant">
                  {pendingFollowUps.length >= 2
                    ? `${pendingFollowUps[0].patientName} (${pendingFollowUps[0].type.toLowerCase()}) y ${pendingFollowUps[1].patientName} (${pendingFollowUps[1].type === 'Control' ? 'control renal' : pendingFollowUps[1].type.toLowerCase()}) citados hoy.`
                    : pendingFollowUps[0].followUpNote ??
                      `${pendingFollowUps[0].patientName} citado hoy.`}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('historias')}
                  className="text-[12px] font-semibold text-primary underline self-start mt-1"
                >
                  Ver historias clínicas
                </button>
              </div>
            )}

            {pendingReceivables.length > 0 && (
              <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-on-surface">
                    Cuentas por cobrar
                  </span>
                  <Landmark className="w-[18px] h-[18px] text-secondary shrink-0" />
                </div>
                <p className="text-[12px] text-on-surface-variant">
                  {pendingReceivables.length} propietarios con saldo pendiente por{' '}
                  {formatCOP(totalReceivablesPending)}.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('caja')}
                  className="text-[12px] font-semibold text-secondary underline self-start mt-1"
                >
                  Gestionar cobros
                </button>
              </div>
            )}

            {activeAlertsCount === 0 && (
              <div className="p-4 rounded bg-success-container/40 border border-outline-variant text-center">
                <p className="text-[13px] font-semibold text-on-success-container">
                  Sin alertas operativas pendientes
                </p>
                <p className="text-[12px] text-on-surface-variant mt-1">
                  Inventario, controles y cobros se encuentran al día.
                </p>
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
