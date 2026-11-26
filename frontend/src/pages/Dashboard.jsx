import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  Boxes,
  AlertTriangle,
  Clock,
  ArrowRightLeft,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { api } from '../services/api';

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [healthData, setHealthData] = useState([]);
  const [salesTrends, setSalesTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);
      const [sumRes, healthRes, trendsRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getInventoryHealth(),
        api.getSalesTrends(null, null, 30)
      ]);
      setSummary(sumRes);
      setHealthData(healthRes);
      setSalesTrends(trendsRes);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-narayan-textSecondary space-y-3">
        <div className="animate-spin w-8 h-8 border-2 border-narayan-accent border-t-transparent rounded-full shadow-glow-accent"></div>
        <div className="font-mono text-xs tracking-wider uppercase text-narayan-textMuted">
          Streaming Neural Inventory Telemetry...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Critical Stockouts exist */}
      {summary && summary.critical_stockout_count > 0 && (
        <div className="bg-gradient-to-r from-narayan-critical/20 via-narayan-critical/10 to-transparent border border-narayan-critical/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glow-critical">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-narayan-critical/20 text-narayan-critical shrink-0">
              <AlertTriangle size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
                Operational Alert: {summary.critical_stockout_count} Imminent Stockout Breaches
              </h2>
              <p className="text-xs text-narayan-textSecondary mt-0.5">
                Runout projected within supplier lead times across Flagship & Downtown locations. Immediate expedited replenishment or inter-store transfer advised.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('replenishment')}
            className="px-4 py-2 bg-narayan-critical hover:bg-narayan-critical/90 text-white rounded-xl text-xs font-semibold shadow-glow-critical transition-all whitespace-nowrap"
          >
            Resolve Breaches &rarr;
          </button>
        </div>
      )}

      {/* Hero Header with Brand Tagline */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-narayan-border/60 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-narayan-cyan font-semibold flex items-center gap-1.5 mb-1">
            <Activity size={14} /> Real-Time Multi-Store Decision Matrix
          </div>
          <h2 className="text-2xl font-display font-bold text-white tracking-tight">
            Intelligence Command Overview
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-narayan-textMuted bg-narayan-surface px-3 py-1.5 rounded-lg border border-narayan-border">
          <span className="w-2 h-2 rounded-full bg-narayan-success animate-pulse"></span>
          <span>5 Stores Synchronized</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 30-Day Sales Units */}
        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark relative overflow-hidden group hover:border-narayan-accent/60 transition-all">
          <div className="flex items-center justify-between text-narayan-textMuted mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">30D Demand Volume</span>
            <TrendingUp size={18} className="text-narayan-accent group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-display font-bold text-white tabular-nums">
            {summary?.total_sales_units_30d.toLocaleString()} <span className="text-xs font-normal text-narayan-textMuted font-sans">units</span>
          </div>
          <div className="text-xs text-narayan-textSecondary mt-1 flex items-center gap-1">
            Revenue: <span className="font-mono font-semibold text-narayan-cyan">${summary?.total_revenue_30d.toLocaleString()}</span>
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-narayan-accent/5 rounded-full blur-2xl pointer-events-none"></div>
        </div>

        {/* Total Inventory Value */}
        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark relative overflow-hidden group hover:border-narayan-success/60 transition-all">
          <div className="flex items-center justify-between text-narayan-textMuted mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Inventory Valuation</span>
            <DollarSign size={18} className="text-narayan-success group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-display font-bold text-white tabular-nums font-mono">
            ${summary?.total_inventory_value.toLocaleString()}
          </div>
          <div className="text-xs text-narayan-textSecondary mt-1">
            Across <span className="font-semibold text-white">{summary?.total_inventory_units.toLocaleString()}</span> physical units
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-narayan-success/5 rounded-full blur-2xl pointer-events-none"></div>
        </div>

        {/* Inventory Risk Classification Breakdown */}
        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark relative overflow-hidden group hover:border-narayan-warning/60 transition-all">
          <div className="flex items-center justify-between text-narayan-textMuted mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Operational Health</span>
            <Layers size={18} className="text-narayan-warning group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-narayan-critical tabular-nums">{summary?.critical_stockout_count}</span>
            <span className="text-[10px] text-narayan-textMuted font-mono">critical</span>
            <span className="text-narayan-border">/</span>
            <span className="text-2xl font-display font-bold text-narayan-warning tabular-nums">{summary?.low_stock_count}</span>
            <span className="text-[10px] text-narayan-textMuted font-mono">low</span>
            <span className="text-narayan-border">/</span>
            <span className="text-2xl font-display font-bold text-narayan-cyan tabular-nums">{summary?.excess_stock_count}</span>
            <span className="text-[10px] text-narayan-textMuted font-mono">excess</span>
          </div>
          <div className="text-xs text-narayan-success font-medium mt-1">
            {summary?.healthy_stock_count} items operating at target levels
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-narayan-warning/5 rounded-full blur-2xl pointer-events-none"></div>
        </div>

        {/* Out-of-Sample Accuracy */}
        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark relative overflow-hidden group hover:border-narayan-violet/60 transition-all">
          <div className="flex items-center justify-between text-narayan-textMuted mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Top Forecasting Model</span>
            <Sparkles size={18} className="text-narayan-violet group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-display font-bold text-white tabular-nums font-mono">
            {summary?.best_model_wape}% <span className="text-xs font-normal text-narayan-textMuted font-sans">WAPE</span>
          </div>
          <div className="text-xs text-narayan-textSecondary mt-1 truncate" title={summary?.best_model_name}>
            Leader: <span className="font-semibold text-white">{summary?.best_model_name}</span>
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-narayan-violet/5 rounded-full blur-2xl pointer-events-none"></div>
        </div>
      </div>

      {/* Main Analytical Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales vs Forecast Area Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-display font-bold text-white">
                Historical Demand Velocity & Predictive Trajectory
              </h3>
              <p className="text-xs text-narayan-textSecondary">
                30-day recorded sales history seamlessly bridged to forward multi-horizon predictions.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-narayan-accent">
                <span className="w-2.5 h-2.5 rounded-full bg-narayan-accent"></span> Actual Demand
              </span>
              <span className="flex items-center gap-1.5 text-narayan-cyan">
                <span className="w-2.5 h-2.5 rounded-full bg-narayan-cyan"></span> Forecast Trajectory
              </span>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="narayanActualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#647CFF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#647CFF" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="narayanPredGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16C9E8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#16C9E8" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1B2539" />
                <XAxis dataKey="date" tick={{ fill: '#74829D', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#263149' }} />
                <YAxis tick={{ fill: '#74829D', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#263149' }} />
                <Tooltip
                  formatter={(val, name) => [
                    val !== null ? `${val} units` : 'N/A',
                    name === 'actual_units' ? 'Actual Demand' : 'Predicted Demand'
                  ]}
                  contentStyle={{ backgroundColor: '#0D1220', borderColor: '#263149', borderRadius: '12px', fontSize: '12px', color: '#F8FAFC' }}
                />
                <Area type="monotone" dataKey="actual_units" stroke="#647CFF" strokeWidth={2.5} fillOpacity={1} fill="url(#narayanActualGrad)" />
                <Area type="monotone" dataKey="predicted_units" stroke="#16C9E8" strokeWidth={2.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#narayanPredGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Risk Distribution Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-display font-bold text-white mb-1">
              Inventory State Distribution
            </h3>
            <p className="text-xs text-narayan-textSecondary mb-4">
              Real-time portfolio proportion across risk classifications.
            </p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={healthData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1B2539" horizontal={false} />
                  <XAxis type="number" unit="%" tick={{ fill: '#74829D', fontSize: 11 }} axisLine={{ stroke: '#263149' }} />
                  <YAxis type="category" dataKey="risk_level" width={110} tick={{ fill: '#A8B4CC', fontSize: 10 }} axisLine={{ stroke: '#263149' }} />
                  <Tooltip
                    formatter={(val, name, item) => [`${val}% (${item.payload.count} SKUs)`, 'Share']}
                    contentStyle={{ backgroundColor: '#0D1220', borderColor: '#263149', borderRadius: '12px', fontSize: '12px', color: '#F8FAFC' }}
                  />
                  <Bar dataKey="percentage" fill="#647CFF" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="pt-3 border-t border-narayan-border flex items-center justify-between text-xs text-narayan-textSecondary">
            <span className="font-mono text-[11px]">Target Healthy &gt; 80%</span>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-narayan-cyan hover:text-white font-medium flex items-center gap-1 transition-colors"
            >
              Inventory Command &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Action Center Workspaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Replenishment Queue Action Center */}
        <div className="glass-panel-elevated p-6 rounded-2xl border border-narayan-border hover:border-narayan-accent/50 shadow-card-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-narayan-accent uppercase tracking-wider">
              <Clock size={16} /> REPLENISHMENT ACTION MATRIX
            </div>
            <div className="text-lg font-display font-bold text-white">
              {summary?.pending_reorders_count} Purchase Orders Pending
            </div>
            <p className="text-xs text-narayan-textSecondary max-w-md">
              Order quantities computed via statistical safety stock and adjusted to supplier pack sizes and MOQs.
            </p>
          </div>
          <button
            onClick={() => onNavigate('replenishment')}
            className="px-5 py-2.5 bg-narayan-accent hover:bg-narayan-accentHover text-white rounded-xl text-xs font-semibold shadow-glow-accent transition-all whitespace-nowrap self-start sm:self-center"
          >
            Review Orders
          </button>
        </div>

        {/* Multi-Store Allocation Rebalancing Action Center */}
        <div className="glass-panel-elevated p-6 rounded-2xl border border-narayan-border hover:border-narayan-cyan/50 shadow-card-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-narayan-cyan uppercase tracking-wider">
              <ArrowRightLeft size={16} /> MULTI-STORE STOCK TRANSFERS
            </div>
            <div className="text-lg font-display font-bold text-white">
              {summary?.potential_transfers_count} Inter-Store Rebalances
            </div>
            <p className="text-xs text-narayan-textSecondary max-w-md">
              Reallocate idle surplus to deficit stores without compromising origin store safety thresholds.
            </p>
          </div>
          <button
            onClick={() => onNavigate('transfers')}
            className="px-5 py-2.5 bg-gradient-to-r from-narayan-cyan to-blue-500 hover:from-cyan-400 hover:to-blue-600 text-slate-950 font-bold rounded-xl text-xs shadow-glow-cyan transition-all whitespace-nowrap self-start sm:self-center"
          >
            Inspect Topology
          </button>
        </div>
      </div>
    </div>
  );
}
