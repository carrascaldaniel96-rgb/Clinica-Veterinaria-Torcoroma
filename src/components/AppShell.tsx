import React, { useState } from 'react';
import {
  LayoutDashboard,
  PawPrint,
  ClipboardList,
  Scissors,
  Pill,
  Receipt,
  BedDouble,
  Stethoscope,
  CalendarDays,
  Calendar,
  Menu,
  X,
  Moon,
  Sun,
} from 'lucide-react';
import { RouteId } from '../types/clinic';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  cashOpen: boolean;
  hospitalizedCount: number;
  surgeriesCount: number;
  pendingAppointmentsCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

const ROUTE_META: Record<RouteId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Panel Principal',
    subtitle: 'Resumen médico, comercial y financiero de Clínica Veterinaria Torcoroma',
  },
  pacientes: {
    title: 'Pacientes',
    subtitle: 'Directorio de mascotas, propietarios y estado clínico actual',
  },
  historias: {
    title: 'Historias Clínicas',
    subtitle: 'Evoluciones, fórmulas médicas, signos vitales y controles pendientes',
  },
  peluqueria: {
    title: 'Baño y Peluquería',
    subtitle: 'Gestión de turnos y estado del servicio de estética canina y felina',
  },
  inventario: {
    title: 'Inventario y Farmacia',
    subtitle: 'Control de existencias, lotes, fechas de vencimiento y pedidos',
  },
  caja: {
    title: 'Caja y Finanzas',
    subtitle: 'Movimientos diarios, medios de pago, cierre de caja y cuentas por cobrar',
  },
  hospitalizacion: {
    title: 'Hospitalización',
    subtitle: 'Seguimiento de pacientes internos, boxes y administración de medicamentos',
  },
  cirugias: {
    title: 'Cirugías',
    subtitle: 'Programación de quirófano, protocolos anestésicos y equipo asignado',
  },
  agenda: {
    title: 'Agenda',
    subtitle: 'Citas programadas, confirmaciones y atención prioritaria del día',
  },
};

export function AppShell({
  activeRoute,
  onNavigate,
  cashOpen,
  hospitalizedCount,
  surgeriesCount,
  pendingAppointmentsCount,
  darkMode,
  onToggleDarkMode,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: RouteId) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const meta = ROUTE_META[activeRoute];

  const mainNavBtn = (
    route: RouteId,
    label: string,
    Icon: React.ComponentType<{ className?: string }>
  ) => {
    const active = activeRoute === route;
    return (
      <button
        type="button"
        onClick={() => handleNav(route)}
        aria-current={active ? 'page' : undefined}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap ${
          active
            ? 'bg-primary text-on-primary'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <Icon className="w-[19px] h-[19px] shrink-0" />
        <span className="truncate">{label}</span>
      </button>
    );
  };

  const moduleNavBtn = (
    route: RouteId,
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    count: number
  ) => {
    const active = activeRoute === route;
    return (
      <button
        type="button"
        onClick={() => handleNav(route)}
        aria-current={active ? 'page' : undefined}
        className={`w-full flex items-center justify-between px-3 py-2 rounded text-[14px] transition-colors duration-150 whitespace-nowrap ${
          active
            ? 'bg-primary text-on-primary font-semibold'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="w-[18px] h-[18px] shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        <span
          className={`px-2 py-0.5 rounded-full font-mono text-[12px] font-medium tabular-nums shrink-0 ${
            active
              ? 'bg-on-primary/20 text-on-primary'
              : 'bg-surface-container-high text-on-surface-variant'
          }`}
        >
          {count}
        </span>
      </button>
    );
  };

  const mobileNavItems: {
    route: RouteId;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { route: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { route: 'pacientes', label: 'Pacientes', Icon: PawPrint },
    { route: 'historias', label: 'Historias', Icon: ClipboardList },
    { route: 'inventario', label: 'Inventario', Icon: Pill },
    { route: 'peluqueria', label: 'Peluquería', Icon: Scissors },
    { route: 'caja', label: 'Caja', Icon: Receipt },
    { route: 'hospitalizacion', label: 'Hospitalización', Icon: BedDouble },
    { route: 'cirugias', label: 'Cirugías', Icon: Stethoscope },
    { route: 'agenda', label: 'Agenda', Icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-surface-container-low border-b border-outline-variant sticky top-0 z-30">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2 text-left"
        >
          <BrandLogo className="w-9 h-9 rounded" />
          <div>
            <p className="font-headline text-[16px] text-on-surface leading-tight">
              Torcoroma
            </p>
            <p className="text-[12px] text-on-surface-variant">
              {meta.title}
            </p>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          className="lg:hidden bg-surface-container-low border-b border-outline-variant px-4 py-4"
          aria-label="Navegación móvil"
        >
          <ul className="grid grid-cols-2 gap-2">
            {mobileNavItems.map(({ route, label, Icon }) => {
              const active = activeRoute === route;
              return (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => handleNav(route)}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 rounded text-[12px] font-semibold transition-colors ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest text-on-surface border border-outline-variant/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface-container-low border-r border-outline-variant lg:sticky lg:top-0 lg:h-screen">
        <div className="p-6 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 w-full text-left"
          >
            <BrandLogo className="w-12 h-12 rounded-md" />
            <div className="min-w-0">
              <p className="font-headline text-[16px] text-on-surface leading-tight">
                Torcoroma
              </p>
              <p className="text-[12px] text-on-surface-variant">
                Clínica Veterinaria
              </p>
            </div>
          </button>
          <div className="mt-3 h-1 w-full rounded-full bg-wood-light/40" />
        </div>

        <nav
          className="flex-1 p-4 flex flex-col gap-6 overflow-y-auto"
          aria-label="Navegación principal"
        >
          <div>
            <p className="px-3 mb-2 text-[12px] font-semibold text-on-surface-variant tracking-wide">
              Operación
            </p>
            <ul className="flex flex-col gap-1">
              <li>{mainNavBtn('dashboard', 'Panel Principal', LayoutDashboard)}</li>
              <li>{mainNavBtn('pacientes', 'Pacientes', PawPrint)}</li>
              <li>{mainNavBtn('historias', 'Historias Clínicas', ClipboardList)}</li>
              <li>{mainNavBtn('peluqueria', 'Baño y Peluquería', Scissors)}</li>
            </ul>
          </div>

          <div>
            <p className="px-3 mb-2 text-[12px] font-semibold text-on-surface-variant tracking-wide">
              Administración
            </p>
            <ul className="flex flex-col gap-1">
              <li>{mainNavBtn('inventario', 'Inventario y Farmacia', Pill)}</li>
              <li>{mainNavBtn('caja', 'Caja y Finanzas', Receipt)}</li>
            </ul>
          </div>

          <div>
            <p className="px-3 mb-2 text-[12px] font-semibold text-on-surface-variant tracking-wide">
              Módulos Clínicos
            </p>
            <ul className="flex flex-col gap-1">
              <li>
                {moduleNavBtn('hospitalizacion', 'Hospitalización', BedDouble, hospitalizedCount)}
              </li>
              <li>
                {moduleNavBtn('cirugias', 'Cirugías', Stethoscope, surgeriesCount)}
              </li>
              <li>
                {moduleNavBtn('agenda', 'Agenda', CalendarDays, pendingAppointmentsCount)}
              </li>
            </ul>
          </div>
        </nav>

        <div className="p-4 border-t border-outline-variant bg-surface-container">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center text-[12px] font-semibold shrink-0">
                AM
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-on-surface truncate">
                  Dra. Andrea Meneses
                </p>
                <p className="text-[12px] text-on-surface-variant truncate">
                  Directora Médica · Admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Modo claro' : 'Modo oscuro'}
              aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface-container-low border-b border-outline-variant px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-headline text-[24px] sm:text-[28px] leading-[34px] text-on-surface">
              {meta.title}
            </h1>
            <p className="text-[12px] text-on-surface-variant">
              {meta.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface text-[12px] font-semibold whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>29 Dic 2026</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('caja')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-opacity hover:opacity-90 ${
                cashOpen
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span>{cashOpen ? 'Caja Abierta' : 'Caja Cerrada'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}
