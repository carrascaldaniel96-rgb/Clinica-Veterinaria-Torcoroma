import React, { useMemo, useState } from 'react';
import { Plus, Minus, Search, ShoppingCart } from 'lucide-react';
import {
  InventoryCategory,
  InventoryFilterPreset,
  InventoryItem,
} from '../types/clinic';
import { formatCOP } from '../utils/format';
import { Modal } from './Modal';

interface InventoryViewProps {
  items: InventoryItem[];
  initialTab?: InventoryFilterPreset['tab'];
  onAdjustStock: (id: string, delta: number) => void;
  onGenerateOrder: (id: string, qty: number) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
}

export function InventoryView({
  items,
  initialTab = 'todos',
  onAdjustStock,
  onGenerateOrder,
  onAddItem,
}: InventoryViewProps) {
  const [tab, setTab] = useState<InventoryFilterPreset['tab']>(initialTab);
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Medicamento' as InventoryCategory,
    batch: '',
    stock: '10',
    minStock: '8',
    unit: 'uds',
    unitPrice: '15000',
    expiryDate: '2027-12-01',
    supplier: 'DistriVet Colombia',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (tab === 'bajo' && i.stock > i.minStock) return false;
      if (tab === 'agotado' && i.stock !== 0) return false;
      if (tab === 'vencer' && i.daysToExpiry > 30) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.batch.toLowerCase().includes(q) ||
        i.supplier.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    });
  }, [items, tab, query]);

  const counts = {
    todos: items.length,
    bajo: items.filter((i) => i.stock <= i.minStock).length,
    agotado: items.filter((i) => i.stock === 0).length,
    vencer: items.filter((i) => i.daysToExpiry <= 30).length,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const expiryMs = new Date(form.expiryDate).getTime();
    const refMs = new Date('2026-12-29').getTime();
    const daysToExpiry = Math.max(
      1,
      Math.round((expiryMs - refMs) / (1000 * 60 * 60 * 24))
    );
    onAddItem({
      name: form.name.trim(),
      category: form.category,
      batch: form.batch.trim() || 'LT-01',
      stock: Math.max(0, Number(form.stock) || 0),
      minStock: Math.max(1, Number(form.minStock) || 5),
      unit: form.unit.trim() || 'uds',
      unitPrice: Math.max(0, Number(form.unitPrice) || 0),
      expiryDate: form.expiryDate,
      daysToExpiry,
      supplier: form.supplier.trim() || 'Proveedor general',
    });
    setForm({
      name: '',
      category: 'Medicamento',
      batch: '',
      stock: '10',
      minStock: '8',
      unit: 'uds',
      unitPrice: '15000',
      expiryDate: '2027-12-01',
      supplier: 'DistriVet Colombia',
    });
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto, lote o proveedor..."
              className="w-full pl-9 pr-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface placeholder:text-on-surface-variant"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-surface-container rounded-md border border-outline-variant"
            role="tablist"
            aria-label="Filtrar inventario"
          >
            {(
              [
                { id: 'todos', label: `Todos (${counts.todos})` },
                { id: 'bajo', label: `Stock bajo (${counts.bajo})` },
                { id: 'agotado', label: `Agotados (${counts.agotado})` },
                { id: 'vencer', label: `Por vencer (${counts.vencer})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t.label}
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
          <span>Nuevo producto</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-[12px] font-semibold text-on-surface-variant">
                <th className="py-3 px-4">Producto</th>
                <th className="py-3 px-4">Lote / Vence</th>
                <th className="py-3 px-4">Existencias</th>
                <th className="py-3 px-4 text-right">Precio unit.</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {filtered.map((item) => {
                const isOut = item.stock === 0;
                const isLow = item.stock <= item.minStock && !isOut;
                const isExpiring = item.daysToExpiry <= 30;
                const statusLabel = isOut
                  ? 'Agotado'
                  : isExpiring
                    ? `Vence en ${item.daysToExpiry} d`
                    : isLow
                      ? 'Stock bajo'
                      : 'Disponible';
                const statusClass = isOut || isExpiring
                  ? 'text-error'
                  : isLow
                    ? 'text-warning'
                    : 'text-success';

                return (
                  <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 px-4">
                      <p className="text-[14px] font-semibold text-on-surface">
                        {item.name}
                      </p>
                      <p className="text-[12px] text-on-surface-variant">
                        {item.category} · {item.supplier}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums">
                      <div>Lote {item.batch}</div>
                      <div className={isExpiring ? 'text-error font-semibold' : ''}>
                        {item.expiryDate}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAdjustStock(item.id, -1)}
                          aria-label={`Restar ${item.name}`}
                          className="w-7 h-7 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-[13px] font-semibold text-on-surface tabular-nums min-w-[72px] text-center">
                          {item.stock} {item.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStock(item.id, 1)}
                          aria-label={`Sumar ${item.name}`}
                          className="w-7 h-7 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[13px] text-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatCOP(item.unitPrice)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-[12px] font-semibold ${statusClass}`}>
                        {statusLabel}
                      </span>
                      {item.pendingOrderQty && (
                        <div className="text-[11px] text-primary font-mono">
                          Pedido +{item.pendingOrderQty}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {(isOut || isLow) && (
                        <button
                          type="button"
                          onClick={() =>
                            onGenerateOrder(item.id, Math.max(15, item.minStock * 2))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-on-secondary text-[12px] font-semibold hover:opacity-90"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Reponer</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center text-[14px] text-on-surface-variant"
                  >
                    No hay productos registrados en esta categoría.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={createOpen}
        title="Agregar producto a farmacia"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
            Nombre del producto *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Categoría
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as InventoryCategory,
                  })
                }
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              >
                <option value="Medicamento">Medicamento</option>
                <option value="Vacuna">Vacuna</option>
                <option value="Insumo quirúrgico">Insumo quirúrgico</option>
                <option value="Higiene">Higiene</option>
                <option value="Alimento">Alimento</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Lote
              <input
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="Ej. B-104"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Stock inicial
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Stock mínimo
              <input
                type="number"
                min="1"
                value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Unidad
              <input
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
                placeholder="dosis, uds, frascos"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Precio unitario (COP)
              <input
                type="number"
                min="0"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Fecha vencimiento
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold text-on-surface-variant">
              Proveedor
              <input
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                className="px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-[14px] font-normal text-on-surface"
              />
            </label>
          </div>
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
              Guardar producto
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
