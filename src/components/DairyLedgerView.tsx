import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react';
import { DELIVERY_ZONES, SLOT_LABELS } from '../data/dairyData';
import type {
  DairyProduct,
  DeliveryRouteStop,
  MilkYieldBatch,
  OrderRecord,
  RouteStopStatus,
} from '../types/dairy';

interface DairyLedgerViewProps {
  yieldBatches: MilkYieldBatch[];
  routeStops: DeliveryRouteStop[];
  orders: OrderRecord[];
  products: DairyProduct[];
  onAddYieldBatch: (batch: Omit<MilkYieldBatch, 'id'>) => void;
  onToggleBatchQuality: (id: string) => void;
  onDeleteYieldBatch: (id: string) => void;
  onUpdateRouteStatus: (id: string, nextStatus: RouteStopStatus) => void;
  onAdjustBottlesCollected: (id: string, delta: number) => void;
  onAdjustVariantStock: (productId: string, sku: string, delta: number) => void;
  onBackToStorefront: () => void;
}

type LedgerTab = 'yield' | 'routes' | 'inventory';

const HERD_OPTIONS = [
  'South Pasture Jersey Herd',
  'North Meadow Holstein Herd',
  'Oakridge Grazing Herd',
  'Guernsey East Paddock',
];

export function DairyLedgerView({
  yieldBatches,
  routeStops,
  orders,
  products,
  onAddYieldBatch,
  onToggleBatchQuality,
  onDeleteYieldBatch,
  onUpdateRouteStatus,
  onAdjustBottlesCollected,
  onAdjustVariantStock,
  onBackToStorefront,
}: DairyLedgerViewProps) {
  const [activeTab, setActiveTab] = useState<LedgerTab>('yield');

  // Yield filter & form state
  const [sessionFilter, setSessionFilter] = useState<'All' | 'Morning' | 'Evening'>('All');
  const [yieldSearch, setYieldSearch] = useState('');
  const [batchDate, setBatchDate] = useState('2026-12-10');
  const [batchSession, setBatchSession] = useState<'Morning' | 'Evening'>('Morning');
  const [herdName, setHerdName] = useState(HERD_OPTIONS[0]);
  const [cowsMilked, setCowsMilked] = useState('42');
  const [litersCollected, setLitersCollected] = useState('580');
  const [fatPercent, setFatPercent] = useState('4.75');
  const [snfPercent, setSnfPercent] = useState('9.05');
  const [tempCelsius, setTempCelsius] = useState('3.7');
  const [batchNotes, setBatchNotes] = useState('');

  // Route filter state
  const [zoneFilter, setZoneFilter] = useState<string>('All Zones');

  // Metrics
  const totalLitersLogged = yieldBatches.reduce((sum, b) => sum + b.litersCollected, 0);
  const avgFat =
    yieldBatches.length > 0
      ? yieldBatches.reduce((sum, b) => sum + b.fatPercent, 0) / yieldBatches.length
      : 0;
  const deliveredStops = routeStops.filter((r) => r.status === 'Delivered').length;
  const bottlesReturnedTotal = routeStops.reduce((sum, r) => sum + r.bottlesCollected, 0);
  const bottlesExpectedTotal = routeStops.reduce((sum, r) => sum + r.bottlesToCollect, 0);

  const filteredBatches = yieldBatches.filter((batch) => {
    const matchesSession = sessionFilter === 'All' || batch.session === sessionFilter;
    const q = yieldSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      batch.herdName.toLowerCase().includes(q) ||
      batch.id.toLowerCase().includes(q) ||
      batch.notes.toLowerCase().includes(q);
    return matchesSession && matchesQuery;
  });

  const filteredStops = routeStops.filter(
    (stop) => zoneFilter === 'All Zones' || stop.zone === zoneFilter,
  );

  const handleBatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cows = Math.max(1, Number(cowsMilked) || 1);
    const liters = Math.max(1, Number(litersCollected) || 1);
    const fat = Math.max(1, Math.min(12, Number(fatPercent) || 4.5));
    const snf = Math.max(5, Math.min(15, Number(snfPercent) || 8.8));
    const temp = Math.max(0, Math.min(20, Number(tempCelsius) || 3.8));

    onAddYieldBatch({
      date: batchDate,
      session: batchSession,
      herdName,
      cowsMilked: cows,
      litersCollected: liters,
      fatPercent: Number(fat.toFixed(2)),
      snfPercent: Number(snf.toFixed(2)),
      tempCelsius: Number(temp.toFixed(1)),
      qualityStatus: temp <= 4.5 ? 'Passed' : 'Hold',
      notes: batchNotes.trim() || 'Standard chiller transfer.',
    });
    setBatchNotes('');
  };

  const renderStatusBadge = (status: RouteStopStatus) => {
    if (status === 'Delivered') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Delivered</span>
        </span>
      );
    }
    if (status === 'Dispatched') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D97706]">
          <Truck className="w-3.5 h-3.5" />
          <span>Dispatched</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526071]">
        <Clock className="w-3.5 h-3.5" />
        <span>Scheduled</span>
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Contextual Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E6ED]">
        <div>
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526071] hover:text-[#141B24] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </button>
          <h1 className="font-display text-3xl font-semibold text-[#141B24] tracking-tight">
            Dairy Farm &amp; Route Ledger
          </h1>
        </div>

        {/* Workspace Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#F3F5F8] border border-[#E2E6ED] rounded-lg self-start sm:self-auto">
          {(
            [
              { id: 'yield', label: 'Milking Yield' },
              { id: 'routes', label: 'Morning Route' },
              { id: 'inventory', label: 'Orders & Stock' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#141B24] shadow-xs'
                  : 'text-[#526071] hover:text-[#141B24]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Column Operational Metrics Strip */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 border border-[#E2E6ED] bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E6ED]">
        <div className="p-5">
          <dt className="text-xs text-[#526071]">Logged Milk Yield</dt>
          <dd className="mt-1 text-2xl font-semibold font-mono text-[#141B24] tabular-nums">
            {totalLitersLogged.toLocaleString()} L
          </dd>
        </div>
        <div className="p-5">
          <dt className="text-xs text-[#526071]">Mean Butterfat</dt>
          <dd className="mt-1 text-2xl font-semibold font-mono text-[#141B24] tabular-nums">
            {avgFat.toFixed(2)}%
          </dd>
        </div>
        <div className="p-5">
          <dt className="text-xs text-[#526071]">Morning Route Progress</dt>
          <dd className="mt-1 text-2xl font-semibold font-mono text-[#141B24] tabular-nums">
            {deliveredStops} / {routeStops.length} Stops
          </dd>
        </div>
        <div className="p-5">
          <dt className="text-xs text-[#526071]">Glass Bottles Returned</dt>
          <dd className="mt-1 text-2xl font-semibold font-mono text-[#141B24] tabular-nums">
            {bottlesReturnedTotal} / {bottlesExpectedTotal}
          </dd>
        </div>
      </dl>

      {/* TAB 1: Milking Yield Log */}
      {activeTab === 'yield' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Log New Milking Batch */}
          <form
            onSubmit={handleBatchSubmit}
            className="lg:col-span-4 bg-white border border-[#E2E6ED] rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-[#141B24]">Record Milking Batch</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#526071] mb-1">Date</label>
                <input
                  type="date"
                  value={batchDate}
                  onChange={(e) => setBatchDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526071] mb-1">Session</label>
                <select
                  value={batchSession}
                  onChange={(e) => setBatchSession(e.target.value as 'Morning' | 'Evening')}
                  className="w-full px-3 py-2 text-xs border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
                >
                  <option value="Morning">Morning</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1">Herd / Barn</label>
              <select
                value={herdName}
                onChange={(e) => setHerdName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
              >
                {HERD_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#526071] mb-1">Cows Milked</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={cowsMilked}
                  onChange={(e) => setCowsMilked(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526071] mb-1">Volume (Liters)</label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={litersCollected}
                  onChange={(e) => setLitersCollected(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs text-[#526071] mb-1">Fat %</label>
                <input
                  type="number"
                  step="0.05"
                  min={1}
                  max={10}
                  value={fatPercent}
                  onChange={(e) => setFatPercent(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526071] mb-1">SNF %</label>
                <input
                  type="number"
                  step="0.05"
                  min={5}
                  max={14}
                  value={snfPercent}
                  onChange={(e) => setSnfPercent(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526071] mb-1">Temp °C</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={15}
                  value={tempCelsius}
                  onChange={(e) => setTempCelsius(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1">Batch Notes</label>
              <input
                type="text"
                value={batchNotes}
                onChange={(e) => setBatchNotes(e.target.value)}
                placeholder="Paddock rotation or vat allocation"
                className="w-full px-3 py-2 text-xs border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors cursor-pointer min-h-[40px]"
            >
              Log Milking Batch
            </button>
          </form>

          {/* Milking Yield Data Table */}
          <div className="lg:col-span-8 bg-white border border-[#E2E6ED] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F3F5F8] rounded-lg self-start">
                {(['All', 'Morning', 'Evening'] as const).map((sess) => (
                  <button
                    key={sess}
                    type="button"
                    onClick={() => setSessionFilter(sess)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      sessionFilter === sess
                        ? 'bg-white text-[#141B24] shadow-xs'
                        : 'text-[#526071] hover:text-[#141B24]'
                    }`}
                  >
                    {sess}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#526071] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={yieldSearch}
                  onChange={(e) => setYieldSearch(e.target.value)}
                  placeholder="Filter herd or batch ID..."
                  className="w-full sm:w-56 pl-8 pr-3 py-1.5 text-xs border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
            </div>

            {filteredBatches.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#526071]">
                No milking batches match the current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E6ED] bg-[#FAFBFD] text-[11px] font-medium text-[#526071]">
                      <th className="py-3 px-4">Batch / Date</th>
                      <th className="py-3 px-4">Herd</th>
                      <th className="py-3 px-4 text-right">Cows</th>
                      <th className="py-3 px-4 text-right">Yield</th>
                      <th className="py-3 px-4 text-right">Fat / SNF</th>
                      <th className="py-3 px-4 text-right">Temp</th>
                      <th className="py-3 px-4">Quality</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6ED] text-xs">
                    {filteredBatches.map((batch) => (
                      <tr key={batch.id} className="hover:bg-[#FAFBFD]">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono font-medium text-[#141B24]">{batch.id}</div>
                          <div className="text-[11px] text-[#526071] tabular-nums">
                            {batch.date} · {batch.session}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#141B24]">{batch.herdName}</div>
                          <div className="text-[11px] text-[#526071] max-w-[220px] truncate">
                            {batch.notes}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#141B24]">
                          {batch.cowsMilked}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-medium tabular-nums text-[#141B24]">
                          {batch.litersCollected} L
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#526071]">
                          {batch.fatPercent.toFixed(2)}% / {batch.snfPercent.toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#141B24]">
                          {batch.tempCelsius.toFixed(1)} °C
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleBatchQuality(batch.id)}
                            title="Toggle batch quality clearance"
                            className={`inline-flex items-center gap-1.5 font-medium cursor-pointer ${
                              batch.qualityStatus === 'Passed'
                                ? 'text-[#16A34A]'
                                : 'text-[#D97706]'
                            }`}
                          >
                            {batch.qualityStatus === 'Passed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            )}
                            <span>{batch.qualityStatus}</span>
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteYieldBatch(batch.id)}
                            aria-label={`Delete batch ${batch.id}`}
                            className="p-1.5 text-[#526071] hover:text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Morning Route Dispatch */}
      {activeTab === 'routes' && (
        <div className="bg-white border border-[#E2E6ED] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#141B24]">
                Morning Doorstep Route Manifest
              </h2>
              <p className="text-xs text-[#526071] mt-0.5">
                Advance stops as the insulated milk van completes drops and logs returned glass
                bottles.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F3F5F8] rounded-lg overflow-x-auto">
              {(['All Zones', ...DELIVERY_ZONES] as const).map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setZoneFilter(zone)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    zoneFilter === zone
                      ? 'bg-white text-[#141B24] shadow-xs'
                      : 'text-[#526071] hover:text-[#141B24]'
                  }`}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>

          {filteredStops.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#526071]">
              No stops scheduled for {zoneFilter}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6ED] bg-[#FAFBFD] text-[11px] font-medium text-[#526071]">
                    <th className="py-3 px-4">Stop / Customer</th>
                    <th className="py-3 px-4">Zone &amp; Window</th>
                    <th className="py-3 px-4">Crate Contents</th>
                    <th className="py-3 px-4 text-right">Volume</th>
                    <th className="py-3 px-4">Empty Glass Returned</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Route Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6ED] text-xs">
                  {filteredStops.map((stop) => {
                    const nextStatus: RouteStopStatus =
                      stop.status === 'Scheduled'
                        ? 'Dispatched'
                        : stop.status === 'Dispatched'
                          ? 'Delivered'
                          : 'Scheduled';
                    const actionLabel =
                      stop.status === 'Scheduled'
                        ? 'Dispatch Van'
                        : stop.status === 'Dispatched'
                          ? 'Mark Delivered'
                          : 'Reset';

                    return (
                      <tr key={stop.id} className="hover:bg-[#FAFBFD]">
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#141B24]">
                            {stop.customerName}
                            <span className="ml-2 font-mono text-[11px] text-[#526071]">
                              {stop.id}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#526071]">{stop.address}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="text-[#141B24]">{stop.zone}</div>
                          <div className="text-[11px] text-[#526071] tabular-nums">
                            {SLOT_LABELS[stop.slot]} · {stop.orderType}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#141B24] max-w-[260px]">
                          {stop.itemsSummary}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#141B24]">
                          {stop.litersTotal.toFixed(1)} L
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-2">
                            <div className="inline-flex items-center border border-[#E2E6ED] rounded-md bg-white">
                              <button
                                type="button"
                                onClick={() => onAdjustBottlesCollected(stop.id, -1)}
                                aria-label="Decrease returned bottles"
                                className="w-7 h-7 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center font-mono tabular-nums text-[#141B24]">
                                {stop.bottlesCollected}
                              </span>
                              <button
                                type="button"
                                onClick={() => onAdjustBottlesCollected(stop.id, 1)}
                                aria-label="Increase returned bottles"
                                className="w-7 h-7 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-[11px] text-[#526071] tabular-nums">
                              / {stop.bottlesToCollect} due
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {renderStatusBadge(stop.status)}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onUpdateRouteStatus(stop.id, nextStatus)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                              stop.status === 'Delivered'
                                ? 'border-[#E2E6ED] text-[#526071] hover:text-[#141B24]'
                                : 'border-[#1B5E3F] bg-[#1B5E3F] text-white hover:bg-[#144830]'
                            }`}
                          >
                            {actionLabel}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Customer Orders & Bottled Cold-Room Stock */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Bottled Cold-Room Stock */}
          <div className="lg:col-span-7 bg-white border border-[#E2E6ED] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6ED]">
              <h2 className="text-sm font-semibold text-[#141B24]">
                Cold-Room Bottled Inventory
              </h2>
              <p className="text-xs text-[#526071] mt-0.5">
                Adjust chilled shelf quantities after morning bottling or bulk wholesale pull.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6ED] bg-[#FAFBFD] text-[11px] font-medium text-[#526071]">
                    <th className="py-3 px-4">SKU &amp; Product</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4 text-right">Chilled Stock</th>
                    <th className="py-3 px-4 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6ED] text-xs">
                  {products.flatMap((product) =>
                    product.variants.map((variant) => (
                      <tr key={variant.sku} className="hover:bg-[#FAFBFD]">
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#141B24]">{product.name}</div>
                          <div className="font-mono text-[11px] text-[#526071]">
                            {variant.sku}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#526071] whitespace-nowrap">
                          {variant.size}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#141B24]">
                          ${variant.price.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                          <span
                            className={
                              variant.stock <= 15 ? 'text-[#D97706]' : 'text-[#141B24]'
                            }
                          >
                            {variant.stock} units
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onAdjustVariantStock(product.id, variant.sku, -5)}
                              className="px-2 py-1 text-[11px] font-mono border border-[#E2E6ED] rounded hover:bg-[#F3F5F8] cursor-pointer"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdjustVariantStock(product.id, variant.sku, 10)}
                              className="px-2 py-1 text-[11px] font-mono border border-[#E2E6ED] rounded hover:bg-[#F3F5F8] cursor-pointer"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Storefront Orders */}
          <div className="lg:col-span-5 bg-white border border-[#E2E6ED] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6ED]">
              <h2 className="text-sm font-semibold text-[#141B24]">
                Recent Storefront Orders ({orders.length})
              </h2>
              <p className="text-xs text-[#526071] mt-0.5">
                Orders placed in the Milk Crate automatically sync to the Morning Route.
              </p>
            </div>
            {orders.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#526071]">
                No one-time storefront orders placed in this session yet. Add dairy items to the
                Milk Crate to place a doorstep order.
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E6ED]">
                {orders.map((order) => (
                  <li key={order.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-medium text-[#141B24]">#{order.id}</span>
                      <span className="font-mono font-semibold text-[#1B5E3F] tabular-nums">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-[#141B24] font-medium">
                      {order.customerName} · {order.zone}
                    </div>
                    <div className="text-[#526071]">
                      {order.address} ({order.paymentMethod})
                    </div>
                    <div className="text-[11px] text-[#526071]">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
