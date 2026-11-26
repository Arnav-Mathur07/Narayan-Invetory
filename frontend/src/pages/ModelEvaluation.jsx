import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Award,
  Layers,
  Info,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Store,
  Package,
  Activity,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { api } from '../services/api';

export default function ModelEvaluation() {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedStore, setSelectedStore] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(1);
  const [metrics, setMetrics] = useState([]);
  const [registeredModels, setRegisteredModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (selectedStore && selectedProduct) {
      loadMetrics();
    }
  }, [selectedStore, selectedProduct]);

  async function init() {
    try {
      const [sRes, pRes, mRes] = await Promise.all([
        api.getStores(),
        api.getProducts(),
        api.getRegisteredModels()
      ]);
      setStores(sRes);
      setProducts(pRes);
      setRegisteredModels(mRes);
      if (sRes.length > 0) setSelectedStore(sRes[0].store_id);
      if (pRes.length > 0) setSelectedProduct(pRes[0].product_id);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadMetrics() {
    try {
      setLoading(true);
      const data = await api.getModelPerformance(selectedStore, selectedProduct);
      setMetrics(data);
    } catch (err) {
      console.error('Error loading performance metrics:', err);
    } finally {
      setLoading(false);
    }
  }

  const bestModel = metrics.length > 0 ? metrics[0] : null;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-narayan-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-narayan-accent/15 text-narayan-accent border border-narayan-accent/30">
              ALGORITHMIC BENCHMARKING
            </span>
            <span className="text-xs text-narayan-textMuted font-mono">5-TIER TOURNAMENT</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <Cpu className="text-narayan-accent" size={26} />
            Model Backtesting & Evaluation
          </h1>
          <p className="text-xs text-narayan-textSecondary mt-1">
            Expanding-window chronological backtesting across 5 algorithmic tiers. Zero data leakage, strict temporal causality.
          </p>
        </div>

        {/* Store & Product Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(Number(e.target.value))}
              className="text-xs bg-narayan-surface text-narayan-text border border-narayan-border rounded-xl px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50 appearance-none font-medium cursor-pointer shadow-sm"
            >
              {stores.map((s) => (
                <option key={s.store_id} value={s.store_id} className="bg-narayan-bgSecondary text-white">
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-2.5 top-2.5 text-narayan-textMuted">▾</div>
          </div>

          <div className="relative">
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(Number(e.target.value))}
              className="text-xs bg-narayan-surface text-narayan-text border border-narayan-border rounded-xl px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50 appearance-none font-medium cursor-pointer shadow-sm"
            >
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id} className="bg-narayan-bgSecondary text-white">
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-2.5 top-2.5 text-narayan-textMuted">▾</div>
          </div>
        </div>
      </div>

      {/* Top Winning Model Banner */}
      {bestModel && (
        <div className="relative overflow-hidden rounded-2xl border border-narayan-accent/40 bg-gradient-to-r from-narayan-surface to-narayan-bgSecondary p-6 shadow-glow">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-narayan-accent/15 via-narayan-cyan/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                  <Award size={14} className="text-amber-400" /> Out-of-Sample Leader
                </span>
                <span className="text-xs text-narayan-textMuted font-mono">Autoselected for Live Replenishment</span>
              </div>
              <h2 className="text-2xl font-display font-bold text-white tracking-tight">
                {bestModel.model_name}
              </h2>
              <p className="text-xs text-narayan-textSecondary max-w-xl">
                Demonstrated the highest predictive stability and lowest volume-weighted absolute percentage error on 14-day chronological holdouts with near-zero systematic bias.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-narayan-bg/80 p-4 rounded-xl border border-narayan-border/80 shrink-0">
              <div className="text-center px-2">
                <div className="text-[10px] uppercase font-mono tracking-wider text-narayan-textMuted">WAPE</div>
                <div className="text-2xl font-display font-bold font-mono text-narayan-cyan">{bestModel.wape}%</div>
              </div>
              <div className="h-10 w-[1px] bg-narayan-border"></div>
              <div className="text-center px-2">
                <div className="text-[10px] uppercase font-mono tracking-wider text-narayan-textMuted">MAE</div>
                <div className="text-2xl font-display font-bold font-mono text-white">{bestModel.mae} <span className="text-xs text-narayan-textMuted font-sans">units</span></div>
              </div>
              <div className="h-10 w-[1px] bg-narayan-border"></div>
              <div className="text-center px-2">
                <div className="text-[10px] uppercase font-mono tracking-wider text-narayan-textMuted">RMSE</div>
                <div className="text-2xl font-display font-bold font-mono text-narayan-textSecondary">{bestModel.rmse}</div>
              </div>
              <div className="h-10 w-[1px] bg-narayan-border"></div>
              <div className="text-center px-2">
                <div className="text-[10px] uppercase font-mono tracking-wider text-narayan-textMuted">Bias (%)</div>
                <div className={`text-2xl font-display font-bold font-mono ${bestModel.bias_pct > 0 ? 'text-amber-400' : 'text-narayan-cyan'}`}>
                  {bestModel.bias_pct > 0 ? `+${bestModel.bias_pct}` : bestModel.bias_pct}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparative Charts & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Error Comparison Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                <BarChart3 size={18} className="text-narayan-cyan" />
                Error Metric Comparison
              </h3>
              <span className="text-[11px] font-mono text-narayan-textMuted">Lower is better</span>
            </div>
            <p className="text-xs text-narayan-textSecondary mb-6">
              Out-of-sample holdout errors across all 5 candidate model architectures.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1B2539" />
                  <XAxis
                    dataKey="model_type"
                    tick={{ fill: '#74829D', fontSize: 10, fontFamily: 'Fira Code' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fill: '#74829D', fontSize: 11, fontFamily: 'Fira Code' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#151C2E',
                      borderColor: '#263149',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                      fontFamily: 'Inter',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="wape" name="WAPE (%)" fill="#16C9E8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="mae" name="MAE (Units)" fill="#647CFF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rmse" name="RMSE" fill="#9B72FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-narayan-border/60 flex items-center justify-between text-xs text-narayan-textMuted">
            <span>Primary Metric: Volume-Weighted Absolute Percentage Error</span>
            <span className="font-mono text-narayan-cyan">Safe on Zero-Demand</span>
          </div>
        </div>

        {/* Detailed Leaderboard Table */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                <Sparkles size={18} className="text-amber-400" />
                Tournament Leaderboard
              </h3>
              <span className="text-[11px] font-mono text-narayan-textMuted">14-Day Holdout</span>
            </div>
            <p className="text-xs text-narayan-textSecondary mb-4">
              Sorted strictly by out-of-sample forecast accuracy.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-narayan-bgSecondary/80 text-narayan-textMuted border-b border-narayan-border font-mono text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Model</th>
                    <th className="py-2.5 px-3 font-semibold text-right">WAPE</th>
                    <th className="py-2.5 px-3 font-semibold text-right">MAE</th>
                    <th className="py-2.5 px-3 font-semibold text-right">RMSE</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Bias (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-narayan-border/40">
                  {metrics.map((m, idx) => (
                    <tr
                      key={idx}
                      className={idx === 0 ? 'bg-narayan-cyan/10 font-medium' : 'hover:bg-narayan-surface/60 transition-colors'}
                    >
                      <td className="py-3 px-3 text-white flex items-center gap-2 font-medium">
                        {idx === 0 ? (
                          <span className="w-2 h-2 rounded-full bg-narayan-cyan shadow-glow"></span>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-narayan-textMuted/40"></span>
                        )}
                        <span>{m.model_name}</span>
                        {idx === 0 && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-narayan-cyan/20 text-narayan-cyan border border-narayan-cyan/40">
                            BEST
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-narayan-cyan">
                        {m.wape}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-narayan-text">{m.mae}</td>
                      <td className="py-3 px-3 text-right font-mono text-narayan-textSecondary">{m.rmse}</td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-medium ${
                          m.bias_pct > 0 ? 'text-amber-400' : 'text-narayan-cyan'
                        }`}
                      >
                        {m.bias_pct > 0 ? `+${m.bias_pct}` : m.bias_pct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scientific Validation Guarantee */}
          <div className="mt-6 p-4 bg-narayan-bgSecondary/80 rounded-xl border border-narayan-border/80 text-[11px] text-narayan-textSecondary space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-white font-mono">
              <ShieldCheck size={14} className="text-narayan-success" />
              Temporal Causality & Zero Data Leakage
            </div>
            <p>
              In accordance with time-series machine learning standards, random train-test splitting is forbidden. All lag features and rolling aggregations are calculated strictly behind the forecast origin cutoff date to reflect actual production deployment conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
