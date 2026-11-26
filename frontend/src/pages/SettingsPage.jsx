import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  CheckCircle,
  Percent,
  Calendar,
  Clock,
  DollarSign,
  ShieldAlert,
  Sparkles,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';

export default function SettingsPage() {
  const [config, setConfig] = useState({
    service_level: 0.95,
    default_horizon_days: 30,
    default_lead_time_days: 7,
    holding_cost_rate: 0.20,
    stockout_penalty_rate: 0.50
  });
  const [savedToast, setSavedToast] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const data = await api.getSettings();
      setConfig(data);
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      setSaving(true);
      const updated = await api.updateSettings(config);
      setConfig(updated);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } catch (err) {
      alert(`Failed to save settings: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  // Calculate approximate normal Z-score for display
  function getZScore(sl) {
    const zMap = {
      0.90: '1.28',
      0.91: '1.34',
      0.92: '1.41',
      0.93: '1.48',
      0.94: '1.55',
      0.95: '1.645',
      0.96: '1.75',
      0.97: '1.88',
      0.98: '2.05',
      0.99: '2.33'
    };
    const rounded = Math.round(sl * 100) / 100;
    return zMap[rounded] || (sl >= 0.99 ? '2.33' : '1.645');
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-narayan-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-narayan-accent/15 text-narayan-accent border border-narayan-accent/30">
              PLATFORM GOVERNANCE
            </span>
            <span className="text-xs text-narayan-textMuted font-mono">SUPPLY CHAIN HYPERPARAMETERS</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <Settings className="text-narayan-accent" size={26} />
            Supply Chain Governance & Policy
          </h1>
          <p className="text-xs text-narayan-textSecondary mt-1">
            Configure safety stock confidence intervals, replenishment horizon defaults, and financial holding cost rates.
          </p>
        </div>

        {savedToast && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-narayan-success/20 text-narayan-success border border-narayan-success/40 rounded-xl text-xs font-semibold animate-fade-in font-mono">
            <CheckCircle size={14} /> Saved to Database
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="glass-panel p-7 rounded-2xl border border-narayan-border shadow-card-dark space-y-7">
        {/* Service Level Slider */}
        <div className="space-y-3 pb-6 border-b border-narayan-border/60">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-white flex items-center gap-2">
              <Percent size={16} className="text-narayan-cyan" />
              Target Cycle Service Level (Non-Stockout Probability)
            </label>
            <span className="text-xs font-mono font-bold text-narayan-cyan bg-narayan-cyan/15 px-2.5 py-1 rounded-lg border border-narayan-cyan/30">
              {Math.round(config.service_level * 100)}% (Z = {getZScore(config.service_level)})
            </span>
          </div>
          <p className="text-xs text-narayan-textSecondary leading-relaxed">
            Determines the standard normal distribution inverse multiplier Z in the safety stock equation: SS = Z × √(L̄ · σd² + d̄² · σL²). Higher service levels protect against stockout risk at the cost of higher working capital.
          </p>
          <input
            type="range"
            min="0.90"
            max="0.99"
            step="0.01"
            value={config.service_level}
            onChange={(e) => setConfig({ ...config, service_level: parseFloat(e.target.value) })}
            className="w-full accent-narayan-cyan cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-narayan-textMuted font-mono">
            <span>90% (Z=1.28 • Lean Working Capital)</span>
            <span className="text-narayan-cyan">95% (Z=1.645 • Recommended Retail Baseline)</span>
            <span>99% (Z=2.33 • High Fulfillment Priority)</span>
          </div>
        </div>

        {/* Horizons & Lead Times */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-narayan-border/60">
          <div>
            <label className="block text-xs font-semibold text-white mb-1 flex items-center gap-2">
              <Calendar size={16} className="text-narayan-textSecondary" /> Default Forecast Horizon
            </label>
            <p className="text-xs text-narayan-textSecondary mb-2">Planning horizon window for multi-step recursive forecasting.</p>
            <select
              value={config.default_horizon_days}
              onChange={(e) => setConfig({ ...config, default_horizon_days: parseInt(e.target.value) })}
              className="w-full text-xs bg-narayan-surface text-narayan-text border border-narayan-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50 font-medium cursor-pointer"
            >
              <option value={7} className="bg-narayan-bgSecondary">7 Days (Operational Weekly Cycle)</option>
              <option value={30} className="bg-narayan-bgSecondary">30 Days (Monthly Replenishment Cycle)</option>
              <option value={90} className="bg-narayan-bgSecondary">90 Days (Quarterly Strategic Planning)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-1 flex items-center gap-2">
              <Clock size={16} className="text-narayan-textSecondary" /> Default Supplier Lead Time (Days)
            </label>
            <p className="text-xs text-narayan-textSecondary mb-2">Fallback lead time duration if supplier metadata is unspecified.</p>
            <input
              type="number"
              min="1"
              max="30"
              value={config.default_lead_time_days}
              onChange={(e) => setConfig({ ...config, default_lead_time_days: parseInt(e.target.value) })}
              className="w-full text-xs bg-narayan-surface text-white font-mono border border-narayan-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50 font-medium"
            />
          </div>
        </div>

        {/* Cost Economics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-narayan-border/60">
          <div>
            <label className="block text-xs font-semibold text-white mb-1 flex items-center gap-2">
              <DollarSign size={16} className="text-narayan-textSecondary" /> Annual Inventory Holding Cost Rate
            </label>
            <p className="text-xs text-narayan-textSecondary mb-2">Cost of carrying capital, warehousing, and obsolescence per annum.</p>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.05"
                max="0.50"
                value={config.holding_cost_rate}
                onChange={(e) => setConfig({ ...config, holding_cost_rate: parseFloat(e.target.value) })}
                className="w-full text-xs bg-narayan-surface text-white font-mono border border-narayan-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-narayan-cyan font-mono font-medium">
                {Math.round(config.holding_cost_rate * 100)}% / yr
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-1 flex items-center gap-2">
              <ShieldAlert size={16} className="text-narayan-textSecondary" /> Stockout Penalty Rate
            </label>
            <p className="text-xs text-narayan-textSecondary mb-2">Estimated customer goodwill loss and penalty margin on lost sales.</p>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.10"
                max="1.00"
                value={config.stockout_penalty_rate}
                onChange={(e) => setConfig({ ...config, stockout_penalty_rate: parseFloat(e.target.value) })}
                className="w-full text-xs bg-narayan-surface text-white font-mono border border-narayan-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-narayan-accent/50"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-narayan-critical font-mono font-medium">
                {Math.round(config.stockout_penalty_rate * 100)}% penalty
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="text-[11px] text-narayan-textMuted font-mono flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-narayan-success" />
            Parameters persist in backend SQLite/PostgreSQL store
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-narayan-accent to-narayan-cyan hover:opacity-95 text-white rounded-xl text-xs font-semibold shadow-glow transition-all disabled:opacity-50 cursor-pointer"
          >
            <Save size={14} />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
}
