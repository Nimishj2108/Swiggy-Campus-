import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Info,
  Layers,
  MapPin,
  RefreshCw,
  Server,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { AppState, ConsolidationInputs, UnitEconomicsInputs } from '../types';
import {
  calculateConsolidationMetrics,
  calculateUnitEconomics,
  computeBusinessMetrics,
  computeMessMatchScore,
} from '../lib/engine';

interface OperationsCentreProps {
  state: AppState;
  onSwapLaukiPaneer: () => void;
  onUpdateUnitEconomics: (partial: Partial<UnitEconomicsInputs>) => void;
  onUpdateConsolidation: (partial: Partial<ConsolidationInputs>) => void;
  onSwitchToStudent: () => void;
}

type ModuleId = 'heatmap' | 'menu' | 'consolidation' | 'economics' | 'metrics';

const BUILDINGS = [
  { id: 'ramanujan', name: 'Ramanujan Hostel', x: 78, y: 80, type: 'hostel', students: 920 },
  { id: 'aryabhatta', name: 'Aryabhatta Hostel', x: 190, y: 65, type: 'hostel', students: 780 },
  { id: 'cvr', name: 'CVR Hostel', x: 325, y: 78, type: 'hostel', students: 650 },
  { id: 'ab3', name: 'Academic Block 3', x: 150, y: 175, type: 'academic', students: 1850 },
  { id: 'library', name: 'Central Library', x: 295, y: 172, type: 'academic', students: 540 },
  { id: 'gate1', name: 'DTU Main Gate · Bay A', x: 220, y: 268, type: 'drop', students: 0 },
];

export const OperationsCentre: React.FC<OperationsCentreProps> = ({
  state,
  onSwapLaukiPaneer,
  onUpdateUnitEconomics,
  onUpdateConsolidation,
  onSwitchToStudent,
}) => {
  const [activeMod, setActiveMod] = useState<ModuleId>('heatmap');
  const [hourSlider, setHourSlider] = useState(13);
  const [selectedBuilding, setSelectedBuilding] = useState(BUILDINGS[0]);
  const [mcpStatus, setMcpStatus] = useState<{ mode: string; liveServices: Record<string, string> } | null>(null);
  const [hoveredMetricId, setHoveredMetricId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/mcp/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setMcpStatus(data);
      })
      .catch(() => {});
  }, []);

  const windowName =
    hourSlider < 9.5
      ? 'Breakfast Window'
      : hourSlider < 12
      ? 'Brunch Break Window'
      : hourSlider < 15
      ? 'Lunch Peak Window'
      : hourSlider < 18.5
      ? 'Snacks & Chai Window'
      : hourSlider < 21.5
      ? 'Dinner Peak Window'
      : 'Late-Night Cravings';

  const demandMultiplier =
    hourSlider >= 12 && hourSlider <= 14
      ? 1.0
      : hourSlider >= 19 && hourSlider <= 21
      ? 0.92
      : hourSlider >= 10 && hourSlider < 12
      ? 0.65
      : hourSlider >= 16 && hourSlider < 18
      ? 0.52
      : 0.28;

  const isLauki = state.weeklyMenu.Tue.lunch.items.some((i) => i.toLowerCase().includes('lauki'));
  const tuesLunchScore = computeMessMatchScore(state.weeklyMenu.Tue.lunch, 'Tue', state).score;
  const menuImpactChart = [
    { label: 'Lauki (Baseline)', avgMatch: 28, orders: 640 },
    { label: 'Current Menu', avgMatch: Math.round(tuesLunchScore * 0.95 + 6), orders: isLauki ? 640 : 195 },
  ];

  const consolidation = calculateConsolidationMetrics(state.consolidation);
  const econ = calculateUnitEconomics(state.unitEconomics);
  const metrics = computeBusinessMetrics(state.orders, state);

  // Sensitivity chart: Contribution per order vs Campus Drop participation %
  const sensitivityData = [0, 20, 40, 60, 80, 100].map((pct) => {
    const res = calculateUnitEconomics({ ...state.unitEconomics, dropParticipationPct: pct });
    return { dropPct: `${pct}%`, contribution: res.contributionPerOrder };
  });

  const applyEconPreset = (preset: 'base' | 'optimistic' | 'downside') => {
    if (preset === 'base') {
      onUpdateUnitEconomics({
        aovRupees: 149,
        commissionPct: 21,
        swiggyDiscountRupees: 18,
        dropParticipationPct: 68,
        baseDeliveryCostRupees: 34,
        incrementalOrderPct: 44,
      });
    } else if (preset === 'optimistic') {
      onUpdateUnitEconomics({
        aovRupees: 169,
        commissionPct: 23,
        swiggyDiscountRupees: 12,
        dropParticipationPct: 82,
        baseDeliveryCostRupees: 32,
        incrementalOrderPct: 58,
      });
    } else {
      onUpdateUnitEconomics({
        aovRupees: 129,
        commissionPct: 19,
        swiggyDiscountRupees: 28,
        dropParticipationPct: 34,
        baseDeliveryCostRupees: 38,
        incrementalOrderPct: 26,
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-58px)] bg-[#F4F5F7] text-[#161616] flex flex-col lg:flex-row">
      {/* Left Navigation Sidebar */}
      <aside className="w-full lg:w-[250px] bg-white border-b lg:border-b-0 lg:border-r border-[#E9E9EB] p-4 flex flex-col shrink-0">
        <div className="mb-4">
          <p className="text-[11px] font-bold text-[#FC8019] tracking-wide">SWIGGY OPERATIONS</p>
          <h1 className="font-display font-extrabold text-[17px] leading-tight text-[#161616]">
            Campus+ Intelligence Centre
          </h1>
          <p className="text-[11px] text-[#686B78] mt-1">DTU Pilot Simulation · Illustrative</p>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'heatmap', label: 'A. Demand Heatmap', icon: MapPin },
              { id: 'menu', label: 'B. Menu Intelligence', icon: RefreshCw },
              { id: 'consolidation', label: 'C. Consolidation Sim', icon: Layers },
              { id: 'economics', label: 'D. Unit Economics', icon: TrendingUp },
              { id: 'metrics', label: 'Custom Metrics (8)', icon: BarChart3 },
            ] as Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((nav) => {
            const Icon = nav.icon;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveMod(nav.id)}
                className={`px-3 py-2.5 rounded-xl text-[12px] font-bold flex items-center gap-2 whitespace-nowrap shrink-0 text-left transition-colors ${
                  activeMod === nav.id
                    ? 'bg-[#FFF2E7] text-[#FF5200]'
                    : 'text-[#686B78] hover:bg-[#F2F2F5] hover:text-[#161616]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {nav.label}
              </button>
            );
          })}
        </nav>

        {/* Honest MCP / Service Status Readout */}
        <div className="mt-6 hidden lg:block rounded-xl bg-[#F8F9FA] border border-[#E9E9EB] p-3 text-[11px] space-y-1.5">
          <p className="font-bold text-[#161616] flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-[#686B78]" /> Service Adapter Status
          </p>
          <p className="text-[#686B78]">
            Swiggy MCP: <span className="font-semibold text-[#161616]">Demo Adapter</span>
          </p>
          <p className="text-[#686B78]">
            Ask Buddy AI:{' '}
            <span className="font-semibold text-[#1BA672]">
              {mcpStatus?.liveServices?.askBuddyAI === 'live-gemini-helium' ? 'Live AI + Fallback' : 'Local Engine'}
            </span>
          </p>
          <button
            type="button"
            onClick={onSwitchToStudent}
            className="mt-2 w-full py-1.5 rounded-lg bg-[#161616] text-white font-bold text-[11px]"
          >
            Back to Student App
          </button>
        </div>
      </aside>

      {/* Main Analytics Content */}
      <main className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-[1160px]">
        {/* MODULE A — Campus Demand Heatmap */}
        {activeMod === 'heatmap' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-extrabold text-[20px]">Campus Demand Heatmap</h2>
                <p className="text-[12px] text-[#686B78]">
                  Predicted DTU meal-gap concentration & Drop consolidation opportunities (simulated forecast).
                </p>
              </div>
              <span className="font-mono text-[12px] font-bold text-[#FF5200] bg-[#FFF2E7] px-3 py-1.5 rounded-lg tabular-nums">
                {hourSlider}:00 · {windowName}
              </span>
            </div>

            {/* Time Slider 7 AM - 11 PM */}
            <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
              <div className="flex items-center justify-between text-[12px] font-bold mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#FC8019]" /> Time of day slider
                </span>
                <span className="font-mono text-[#686B78] tabular-nums">7:00 AM → 11:00 PM</span>
              </div>
              <input
                type="range"
                min={7}
                max={23}
                step={1}
                value={hourSlider}
                onChange={(e) => setHourSlider(Number(e.target.value))}
                className="w-full accent-[#FC8019]"
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {/* Interactive DTU Schematic Map */}
              <div className="xl:col-span-2 bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <svg viewBox="0 0 420 300" className="w-full h-[300px] rounded-xl bg-[#F4F6F9]">
                  <path d="M 0 268 L 420 268 M 145 0 L 145 300 M 290 0 L 290 300" stroke="#DFE3EA" strokeWidth="10" />

                  {/* Demand heat blobs scaled by time of day */}
                  {BUILDINGS.filter((b) => b.type !== 'drop').map((b) => {
                    const heatR = 24 + demandMultiplier * (b.students / 36);
                    return (
                      <circle
                        key={`heat-${b.id}`}
                        cx={b.x}
                        cy={b.y}
                        r={heatR}
                        fill={hourSlider >= 12 && hourSlider <= 14 ? '#FF5200' : '#FC8019'}
                        opacity={0.14 + demandMultiplier * 0.28}
                        style={{ transition: 'all 0.35s ease' }}
                      />
                    );
                  })}

                  {/* Drop consolidation routes */}
                  <path d="M 220 268 L 145 175 L 78 80" stroke="#1BA672" strokeWidth="2.5" strokeDasharray="5 4" fill="none" className="animate-route-dash" />
                  <path d="M 220 268 L 290 172 L 325 78" stroke="#1BA672" strokeWidth="2.5" strokeDasharray="5 4" fill="none" className="animate-route-dash" />

                  {BUILDINGS.map((b) => (
                    <g
                      key={b.id}
                      onClick={() => setSelectedBuilding(b)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={b.x - 42}
                        y={b.y - 16}
                        width={84}
                        height={32}
                        rx="8"
                        fill={selectedBuilding.id === b.id ? '#161616' : b.type === 'drop' ? '#1BA672' : '#FFFFFF'}
                        stroke={selectedBuilding.id === b.id ? '#FC8019' : '#CBD2DE'}
                        strokeWidth={selectedBuilding.id === b.id ? 2 : 1.2}
                      />
                      <text
                        x={b.x}
                        y={b.y + 3}
                        fontSize="8.5"
                        fontWeight="700"
                        textAnchor="middle"
                        fill={selectedBuilding.id === b.id || b.type === 'drop' ? '#FFFFFF' : '#161616'}
                      >
                        {b.name.split(' ').slice(0, 2).join(' ')}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Selected Building Details */}
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
                <p className="text-[11px] font-bold text-[#FC8019] uppercase">Selected Zone</p>
                <h3 className="font-display font-extrabold text-[17px]">{selectedBuilding.name}</h3>
                <div className="space-y-2 text-[12px] pt-1">
                  <div className="flex justify-between py-1.5 border-b border-[#F2F2F5]">
                    <span className="text-[#686B78]">Active population</span>
                    <span className="font-mono font-bold tabular-nums">{selectedBuilding.students || 2100}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F2F2F5]">
                    <span className="text-[#686B78]">Projected meal-gap demand</span>
                    <span className="font-mono font-bold text-[#FF5200] tabular-nums">
                      {Math.round((selectedBuilding.students || 800) * 0.14 * demandMultiplier)} orders
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F2F2F5]">
                    <span className="text-[#686B78]">Recommended Drop batch</span>
                    <span className="font-mono font-bold text-[#1BA672] tabular-nums">
                      {Math.ceil(((selectedBuilding.students || 800) * 0.14 * demandMultiplier) / 20)} windows
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#686B78]">Window</span>
                    <span className="font-semibold text-[#161616]">{windowName}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODULE B — Mess Menu Intelligence */}
        {activeMod === 'menu' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-[20px]">Mess Menu Intelligence</h2>
                <p className="text-[12px] text-[#686B78]">
                  Synced directly with Tuesday lunch menu in the student application.
                </p>
              </div>
              <button
                type="button"
                onClick={onSwapLaukiPaneer}
                className="px-4 py-2 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[12px] flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                {isLauki ? 'Replace Lauki with Shahi Paneer' : 'Revert to Lauki'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[
                { label: 'Aggregate Match Score', val: `${Math.round(tuesLunchScore * 0.95 + 6)}%`, color: isLauki ? '#FF5200' : '#1BA672' },
                { label: 'Predicted Escape Orders', val: isLauki ? '640' : '195', color: '#161616' },
                { label: 'Suggested Prep Qty (Meals)', val: isLauki ? '710 meals' : '220 meals', color: '#FC8019' },
                { label: 'Projected Drop Revenue', val: isLauki ? '₹95,360' : '₹29,055', color: '#1BA672' },
              ].map((k) => (
                <div key={k.label} className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                  <p className="text-[11px] text-[#686B78] font-semibold">{k.label}</p>
                  <p className="font-mono font-extrabold text-[22px] tabular-nums mt-1" style={{ color: k.color }}>
                    {k.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
              <h3 className="font-display font-bold text-[14px] mb-3">
                Before vs. After: Predicted Alternative Demand (Simulated Forecast)
              </h3>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={menuImpactChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9E9EB" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#161616' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#686B78' }} />
                    <Tooltip />
                    <Bar dataKey="orders" name="Predicted Orders" fill="#FC8019" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="avgMatch" name="Avg Match %" fill="#1BA672" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* MODULE C — Delivery Consolidation Simulator */}
        {activeMod === 'consolidation' && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display font-extrabold text-[20px]">Delivery Consolidation Simulator</h2>
              <p className="text-[12px] text-[#686B78]">
                Respects rider carrying capacity, restaurant concentration & collection point detours (transparent model).
              </p>
            </div>

            {/* Editable Operational Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white rounded-2xl p-4 border border-[#E9E9EB]">
              {[
                { label: 'Order Volume', val: state.consolidation.orderVolume, min: 4, max: 60, step: 1, key: 'orderVolume' as const, suffix: '' },
                { label: 'Rider Capacity', val: state.consolidation.riderCapacity, min: 2, max: 12, step: 1, key: 'riderCapacity' as const, suffix: ' orders' },
                { label: 'Avg One-Way Distance', val: state.consolidation.avgDistanceKm, min: 0.4, max: 4.0, step: 0.2, key: 'avgDistanceKm' as const, suffix: ' km' },
                { label: 'Collection Points', val: state.consolidation.collectionPoints, min: 1, max: 5, step: 1, key: 'collectionPoints' as const, suffix: '' },
                { label: 'Restaurant Concentration', val: Math.round(state.consolidation.restaurantConcentration * 100), min: 30, max: 100, step: 5, key: 'restaurantConcentration' as const, suffix: '%', isPct: true },
                { label: 'Delivery Window', val: state.consolidation.deliveryWindowMin, min: 10, max: 45, step: 5, key: 'deliveryWindowMin' as const, suffix: ' min' },
              ].map((sl) => (
                <div key={sl.key}>
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-[#686B78]">{sl.label}</span>
                    <span className="font-mono text-[#161616] tabular-nums">
                      {sl.val}{sl.suffix}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sl.min}
                    max={sl.max}
                    step={sl.step}
                    value={sl.val}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      onUpdateConsolidation({ [sl.key]: sl.isPct ? raw / 100 : raw });
                    }}
                    className="w-full accent-[#FC8019] mt-1"
                  />
                </div>
              ))}
            </div>

            {/* Split-Screen Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <h3 className="font-display font-extrabold text-[15px] text-[#FF5200] mb-3">
                  Individual Deliveries (Baseline)
                </h3>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between"><span>Total trips</span><span className="font-mono font-bold tabular-nums">{consolidation.individualTrips}</span></div>
                  <div className="flex justify-between"><span>Total distance</span><span className="font-mono font-bold tabular-nums">{consolidation.individualDistanceKm} km</span></div>
                  <div className="flex justify-between"><span>Fulfilment expenditure</span><span className="font-mono font-bold tabular-nums">₹{consolidation.individualFulfilmentCost}</span></div>
                  <div className="flex justify-between pt-2 border-t border-[#E9E9EB]"><span>Cost per order</span><span className="font-mono font-extrabold text-[#FF5200] tabular-nums">₹{consolidation.individualCostPerOrder}</span></div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border-2 border-[#1BA672]">
                <h3 className="font-display font-extrabold text-[15px] text-[#1BA672] mb-3">
                  Consolidated Campus Drops
                </h3>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between"><span>Total trips (−{consolidation.tripReductionPct}%)</span><span className="font-mono font-bold tabular-nums">{consolidation.consolidatedTrips}</span></div>
                  <div className="flex justify-between"><span>Total distance (−{consolidation.distanceSavedKm} km)</span><span className="font-mono font-bold tabular-nums">{consolidation.consolidatedDistanceKm} km</span></div>
                  <div className="flex justify-between"><span>Fulfilment expenditure</span><span className="font-mono font-bold tabular-nums">₹{consolidation.consolidatedFulfilmentCost}</span></div>
                  <div className="flex justify-between pt-2 border-t border-[#E9E9EB]"><span>Cost per order (save ₹{consolidation.savingsPerOrder})</span><span className="font-mono font-extrabold text-[#1BA672] tabular-nums">₹{consolidation.consolidatedCostPerOrder}</span></div>
                </div>
                <p className="text-[11px] text-[#686B78] mt-3">
                  Effective batch size: {consolidation.effectiveBatchSize} orders/rider · Rider utilisation: {consolidation.riderUtilisationPct}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MODULE D — Unit Economics Simulator */}
        {activeMod === 'economics' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-extrabold text-[20px]">Unit Economics Simulator</h2>
                <p className="text-[12px] text-[#686B78]">
                  Illustrative commercial assumptions — NOT confidential Swiggy financial data.
                </p>
              </div>
              <div className="flex gap-1.5">
                {(['downside', 'base', 'optimistic'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => applyEconPreset(p)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E9E9EB] text-[11px] font-bold capitalize hover:border-[#FC8019]"
                  >
                    {p} Case
                  </button>
                ))}
              </div>
            </div>

            {/* Key Economic Outputs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <p className="text-[11px] font-semibold text-[#686B78]">Contribution / Order</p>
                <p className={`font-mono font-extrabold text-[22px] tabular-nums mt-1 ${econ.contributionPerOrder >= 0 ? 'text-[#1BA672]' : 'text-[#DC2626]'}`}>
                  {econ.contributionPerOrder >= 0 ? '+' : ''}₹{econ.contributionPerOrder}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <p className="text-[11px] font-semibold text-[#686B78]">Monthly Contribution</p>
                <p className={`font-mono font-extrabold text-[20px] tabular-nums mt-1 ${econ.monthlyContribution >= 0 ? 'text-[#1BA672]' : 'text-[#DC2626]'}`}>
                  ₹{econ.monthlyContribution.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <p className="text-[11px] font-semibold text-[#686B78]">Break-Even Drop %</p>
                <p className="font-mono font-extrabold text-[22px] text-[#161616] tabular-nums mt-1">
                  {econ.breakEvenDropPct !== null ? `${econ.breakEvenDropPct}%` : 'N/A'}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                <p className="text-[11px] font-semibold text-[#686B78]">Discount Efficiency</p>
                <p className="font-mono font-extrabold text-[20px] text-[#FC8019] tabular-nums mt-1">
                  {econ.discountEfficiencyPer100} / ₹100
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Editable Commercial Inputs */}
              <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
                <h3 className="font-display font-bold text-[14px]">Editable Assumptions</h3>
                {[
                  { label: 'Average Order Value (AOV)', key: 'aovRupees' as const, min: 89, max: 300, step: 5, prefix: '₹', suffix: '' },
                  { label: 'Restaurant Commission', key: 'commissionPct' as const, min: 10, max: 30, step: 1, prefix: '', suffix: '%' },
                  { label: 'Campus Drop Participation', key: 'dropParticipationPct' as const, min: 0, max: 100, step: 2, prefix: '', suffix: '%' },
                  { label: 'Swiggy-Funded Discount', key: 'swiggyDiscountRupees' as const, min: 0, max: 50, step: 2, prefix: '₹', suffix: '' },
                  { label: 'Restaurant-Funded Discount (info only)', key: 'restaurantDiscountRupees' as const, min: 0, max: 50, step: 2, prefix: '₹', suffix: '' },
                  { label: 'Base Delivery Cost', key: 'baseDeliveryCostRupees' as const, min: 18, max: 60, step: 2, prefix: '₹', suffix: '' },
                  { label: 'Incremental Order Share', key: 'incrementalOrderPct' as const, min: 10, max: 90, step: 2, prefix: '', suffix: '%' },
                ].map((item) => (
                  <div key={item.key}>
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-[#686B78]">{item.label}</span>
                      <span className="font-mono text-[#161616] tabular-nums">
                        {item.prefix}{state.unitEconomics[item.key]}{item.suffix}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      step={item.step}
                      value={state.unitEconomics[item.key]}
                      onChange={(e) => onUpdateUnitEconomics({ [item.key]: Number(e.target.value) })}
                      className="w-full accent-[#FC8019]"
                    />
                  </div>
                ))}
              </div>

              {/* Sensitivity Chart + Formula Breakdown */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
                  <h3 className="font-display font-bold text-[14px] mb-2">
                    Sensitivity: Contribution vs. Campus Drop Participation
                  </h3>
                  <div className="h-[190px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sensitivityData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E9E9EB" />
                        <XAxis dataKey="dropPct" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v) => [`₹${v ?? 0}`, 'Contribution']} />
                        <Line type="monotone" dataKey="contribution" stroke="#1BA672" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] text-[12px] space-y-1.5">
                  <p className="font-display font-bold text-[13px] mb-1">Per-Order Ledger (No Double-Counting)</p>
                  <div className="flex justify-between"><span>Commission Revenue</span><span className="font-mono text-[#1BA672] tabular-nums">+₹{econ.commissionRevenue}</span></div>
                  <div className="flex justify-between"><span>Platform Fee</span><span className="font-mono text-[#1BA672] tabular-nums">+₹{econ.platformFeeRevenue}</span></div>
                  <div className="flex justify-between"><span>Collected Delivery Rev.</span><span className="font-mono text-[#1BA672] tabular-nums">+₹{econ.collectedDeliveryRevenue}</span></div>
                  <div className="flex justify-between"><span>Effective Fulfilment Cost</span><span className="font-mono text-[#DC2626] tabular-nums">−₹{econ.effectiveFulfilmentCost}</span></div>
                  <div className="flex justify-between"><span>Swiggy-Funded Discount</span><span className="font-mono text-[#DC2626] tabular-nums">−₹{econ.swiggyDiscountRupees}</span></div>
                  <div className="flex justify-between"><span>Payment Processing + Var.</span><span className="font-mono text-[#DC2626] tabular-nums">−₹{(econ.paymentProcessingCost + econ.otherVariableRupees).toFixed(2)}</span></div>
                  <div className="flex justify-between text-[#686B78] text-[11px] pt-1 border-t border-[#F2F2F5]">
                    <span>Memo: Restaurant-funded discount (excluded)</span>
                    <span className="font-mono tabular-nums">₹{econ.restaurantDiscountInfo}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8 CUSTOM BUSINESS METRICS */}
        {activeMod === 'metrics' && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display font-extrabold text-[20px]">Campus+ Product & Business Metrics</h2>
              <p className="text-[12px] text-[#686B78]">
                Observed demo transactions are clearly separated from simulated forecasts.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {metrics.map((m) => (
                <div
                  key={m.id}
                  onMouseEnter={() => setHoveredMetricId(m.id)}
                  onMouseLeave={() => setHoveredMetricId(null)}
                  onClick={() => setHoveredMetricId(hoveredMetricId === m.id ? null : m.id)}
                  className="bg-white rounded-2xl p-4 border border-[#E9E9EB] relative cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#686B78]">{m.name}</span>
                    <Info className="w-3.5 h-3.5 text-[#93959F] shrink-0" />
                  </div>
                  <p className="font-mono font-extrabold text-[22px] text-[#161616] tabular-nums mt-2">
                    {m.value}
                  </p>
                  <p className="text-[10px] font-bold mt-1" style={{ color: m.source === 'Observed' ? '#1BA672' : '#3868D9' }}>
                    {m.source}
                  </p>
                  {hoveredMetricId === m.id && (
                    <div className="mt-2.5 pt-2 border-t border-[#F2F2F5] text-[10.5px] text-[#686B78] space-y-1">
                      <p className="font-mono text-[#161616]">{m.formula}</p>
                      <p>{m.purpose}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-[11px] text-[#93959F] flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          All commercial assumptions and demand forecasts are illustrative competition simulations based on DTU.
        </p>
      </main>
    </div>
  );
};
