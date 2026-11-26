import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Play,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  BarChart2,
  Sliders,
  Cpu
} from 'lucide-react';
import {
  ComposedChart,
  Line,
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

export default function Forecasting() {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedStore, setSelectedStore] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(1);
  const [selectedHorizon, setSelectedHorizon] = useState(30);
  const [selectedModel, setSelectedModel] = useState('Auto_Best');

  const [forecasts, setForecasts] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [modelPerf, setModelPerf] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initSelectors();
  }, []);

  useEffect(() => {
    if (selectedStore && selectedProduct) {
      loadData();
    }
  }, [selectedStore, selectedProduct]);

  async function initSelectors() {
    try {
      const [storesRes, productsRes] = await Promise.all([
        api.getStores(),
        api.getProducts()
      ]);
      setStores(storesRes);
      setProducts(productsRes);
      if (storesRes.length > 0) setSelectedStore(storesRes[0].store_id);
      if (productsRes.length > 0) setSelectedProduct(productsRes[0].product_id);
    } catch (err) {
      console.error('Error initializing selectors:', err);
    }
  }

  async function loadData() {
    try {
      setLoading(true);
      const [forecastRes, trendsRes, perfRes] = await Promise.all([
        api.getForecasts(selectedStore, selectedProduct),
        api.getSalesTrends(selectedStore, selectedProduct, 45),
        api.getModelPerformance(selectedStore, selectedProduct)
      ]);
      setForecasts(forecastRes);
      setHistoricalData(trendsRes);
      setModelPerf(perfRes);
    } catch (err) {
      console.error('Error loading forecast data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    try {
      setIsGenerating(true);
      const newForecasts = await api.generateForecast({
        store_id: Number(selectedStore),
        product_id: Number(selectedProduct),
        horizon_days: Number(selectedHorizon),
        model_name: selectedModel
      });
      setForecasts(newForecasts);
      const perfRes = await api.getModelPerformance(selectedStore, selectedProduct);
      setModelPerf(perfRes);
    } catch (err) {
      alert(`Forecast generation failed: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  }

  const combinedChartData = [
    ...historicalData.map((d) => ({
      date: d.date,
      actual: d.actual_units,
      predicted: null,
      lower: null,
      upper: null
    })),
    ...forecasts.map((f) => ({
      date: f.forecast_date,
      actual: null,
      predicted: f.predicted_demand,
      lower: f.lower_bound,
      upper: f.upper_bound
    }))
  ];

  const currentProduct = products.find((p) => p.product_id === Number(selectedProduct));
  const currentStore = stores.find((s) => s.store_id === Number(selectedStore));

  return (
    <div className="space-y-6">
      {/* Parameter Control Studio Panel */}
      <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark space-y-4">
        <div className="flex items-center justify-between border-b border-narayan-border/80 pb-3">
          <div className="flex items-center gap-2 font-display font-bold text-white text-base">
            <Sparkles size={18} className="text-narayan-cyan" />
            Demand Forecasting Studio
          </div>
          <span className="text-xs text-narayan-textMuted font-mono">
            Granularity: Product-Store-Day
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Store Selector */}
          <div>
            <label className="block text-xs font-mono font-semibold text-narayan-textSecondary mb-1.5 uppercase">
              Target Store
            </label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              {stores.map((s) => (
                <option key={s.store_id} value={s.store_id}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
          </div>

          {/* Product Selector */}
          <div>
            <label className="block text-xs font-mono font-semibold text-narayan-textSecondary mb-1.5 uppercase">
              Product SKU
            </label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Horizon Selector */}
          <div>
            <label className="block text-xs font-mono font-semibold text-narayan-textSecondary mb-1.5 uppercase">
              Forecast Horizon
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[7, 30, 90].map((h) => (
                <button
                  key={h}
                  onClick={() => setSelectedHorizon(h)}
                  className={`py-2 text-xs rounded-xl font-mono font-semibold transition-all ${
                    selectedHorizon === h
                      ? 'bg-narayan-accent text-white shadow-glow-accent'
                      : 'bg-narayan-surface text-narayan-textSecondary hover:bg-narayan-surfaceSecondary hover:text-white border border-narayan-border'
                  }`}
                >
                  {h}D
                </button>
              ))}
            </div>
          </div>

          {/* Model Family Selector */}
          <div>
            <label className="block text-xs font-mono font-semibold text-narayan-textSecondary mb-1.5 uppercase">
              Model Portfolio
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="Auto_Best">Auto-Best (Lowest WAPE Holdout)</option>
              <option value="ML_Regressor">Gradient Boosted Trees (ML)</option>
              <option value="Holt_Winters">Holt-Winters Seasonal Smoothing</option>
              <option value="Seasonal_Naive">Seasonal Naive (7-Day Cycle)</option>
              <option value="Moving_Average">Moving Average (14-Day)</option>
              <option value="Naive">Naive (Last Value Baseline)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-narayan-accent to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl text-xs font-semibold shadow-glow-accent transition-all disabled:opacity-50"
          >
            <Play size={14} className={isGenerating ? 'animate-spin' : ''} />
            {isGenerating ? 'Computing Forecast Trajectory...' : 'Generate Neural Forecast'}
          </button>
        </div>
      </div>

      {/* Main Time-Series Forecast Visual */}
      <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-display font-bold text-white">
              Demand Trajectory: {currentProduct?.name} @ {currentStore?.name}
            </h3>
            <p className="text-xs text-narayan-textSecondary">
              Historical actuals (solid indigo) and forward {selectedHorizon}-day predicted mean with 95% empirical prediction bands.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-narayan-accent">
              <span className="w-2.5 h-2.5 rounded-full bg-narayan-accent"></span> Historical
            </span>
            <span className="flex items-center gap-1.5 text-narayan-cyan">
              <span className="w-2.5 h-2.5 rounded-full bg-narayan-cyan"></span> Predicted Mean
            </span>
            <span className="flex items-center gap-1.5 text-narayan-textMuted">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500/20 border border-indigo-500/40"></span> 95% Confidence Band
            </span>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={combinedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1B2539" />
              <XAxis dataKey="date" tick={{ fill: '#74829D', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#263149' }} />
              <YAxis tick={{ fill: '#74829D', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#263149' }} />
              <Tooltip
                formatter={(val, name) => [
                  val !== null ? `${val} units` : 'N/A',
                  name === 'actual' ? 'Actual Sales' : name === 'predicted' ? 'Predicted Demand' : name
                ]}
                contentStyle={{ backgroundColor: '#0D1220', borderColor: '#263149', borderRadius: '12px', fontSize: '12px', color: '#F8FAFC' }}
              />
              {/* Confidence Interval Band */}
              <Area type="monotone" dataKey="upper" stroke="none" fill="#647CFF" fillOpacity={0.15} />
              <Area type="monotone" dataKey="lower" stroke="none" fill="#080B14" fillOpacity={1} />
              {/* Actuals Line */}
              <Line type="monotone" dataKey="actual" stroke="#647CFF" strokeWidth={2.5} dot={false} />
              {/* Predicted Line */}
              <Line type="monotone" dataKey="predicted" stroke="#16C9E8" strokeWidth={2.5} strokeDasharray="4 4" dot={{ r: 3, fill: '#16C9E8' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Performance Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leaderboard Table */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark">
          <h3 className="text-sm font-display font-bold text-white mb-1">
            Chronological Validation Leaderboard
          </h3>
          <p className="text-xs text-narayan-textSecondary mb-4">
            Tested on 14-day holdout period. Ranked by lowest WAPE (Weighted Absolute Percentage Error).
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-narayan-surface text-narayan-textSecondary border-b border-narayan-border font-mono">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Model Family</th>
                  <th className="py-2.5 px-3 font-semibold text-right">WAPE</th>
                  <th className="py-2.5 px-3 font-semibold text-right">MAE</th>
                  <th className="py-2.5 px-3 font-semibold text-right">RMSE</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Bias</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-narayan-border/60">
                {modelPerf.map((m, idx) => (
                  <tr key={idx} className={idx === 0 ? 'bg-narayan-accent/10 font-medium' : 'hover:bg-narayan-surface/40'}>
                    <td className="py-2.5 px-3 flex items-center gap-2 text-white">
                      {idx === 0 && (
                        <span className="text-[9px] bg-narayan-accent text-white px-1.5 py-0.5 rounded font-mono font-bold shadow-glow-accent">
                          LEADER
                        </span>
                      )}
                      {m.model_name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-narayan-cyan">{m.wape}%</td>
                    <td className="py-2.5 px-3 text-right font-mono text-narayan-textSecondary">{m.mae}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-narayan-textSecondary">{m.rmse}</td>
                    <td className={`py-2.5 px-3 text-right font-mono font-semibold ${m.bias_pct > 0 ? 'text-narayan-warning' : 'text-narayan-cyan'}`}>
                      {m.bias_pct > 0 ? `+${m.bias_pct}` : m.bias_pct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* WAPE Bar Comparison Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-display font-bold text-white mb-1">Model Error Comparison</h3>
            <p className="text-xs text-narayan-textSecondary mb-4">WAPE and MAE error metrics across evaluated models</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelPerf} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1B2539" />
                  <XAxis dataKey="model_type" tick={{ fill: '#74829D', fontSize: 10 }} interval={0} angle={-15} textAnchor="end" axisLine={{ stroke: '#263149' }} />
                  <YAxis tick={{ fill: '#74829D', fontSize: 11 }} axisLine={{ stroke: '#263149' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0D1220', borderColor: '#263149', borderRadius: '12px', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="wape" name="WAPE (%)" fill="#647CFF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="mae" name="MAE (Units)" fill="#16C9E8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
