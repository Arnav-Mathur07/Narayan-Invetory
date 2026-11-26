import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Truck,
  RotateCw,
  AlertCircle,
  Sparkles,
  MapPin,
  Filter,
  Check,
  X,
  Layers
} from 'lucide-react';
import { api } from '../services/api';
import NetworkTopologyCanvas from '../components/NetworkTopologyCanvas';

export default function Transfers() {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rebalancing, setRebalancing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    loadTransfers();
  }, []);

  async function loadTransfers() {
    try {
      setLoading(true);
      const data = await api.getTransferRecommendations();
      setTransfers(data);
    } catch (err) {
      console.error('Error loading transfer recommendations:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(transferId, newStatus) {
    try {
      await api.updateTransferStatus(transferId, newStatus);
      setTransfers((prev) =>
        prev.map((t) => (t.transfer_id === transferId ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      alert(`Failed to update transfer status: ${err.message}`);
    }
  }

  async function handleRegenerate() {
    try {
      setRebalancing(true);
      await api.generateTransfers();
      await loadTransfers();
    } catch (err) {
      alert(`Transfer rebalancing failed: ${err.message}`);
    } finally {
      setRebalancing(false);
    }
  }

  const filteredTransfers = transfers.filter((t) => {
    if (statusFilter === 'ALL') return true;
    return t.status.toUpperCase() === statusFilter;
  });

  const totalTransferUnits = transfers.reduce((acc, t) => acc + (t.suggested_transfer_qty || 0), 0);
  const advisoryCount = transfers.filter((t) => t.status === 'Advisory').length;
  const approvedCount = transfers.filter((t) => t.status === 'Approved').length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-narayan-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-narayan-cyan/15 text-narayan-cyan border border-narayan-cyan/30">
              NETWORK OPTIMIZATION
            </span>
            <span className="text-xs text-narayan-textMuted font-mono">MILP REBALANCER</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <ArrowLeftRight className="text-narayan-cyan" size={26} />
            Transfer Recommendations & Topology
          </h1>
          <p className="text-xs text-narayan-textSecondary mt-1">
            Inter-store stock rebalancing dynamically shifts surplus inventory to stockout-threatened nodes while enforcing mathematical origin safety thresholds.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleRegenerate}
            disabled={rebalancing}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-narayan-accent to-narayan-cyan hover:opacity-90 text-white rounded-xl text-xs font-semibold shadow-glow transition-all whitespace-nowrap disabled:opacity-50 cursor-pointer"
          >
            <RotateCw size={14} className={rebalancing ? 'animate-spin' : ''} />
            {rebalancing ? 'Solving Allocations...' : 'Rebalance Network'}
          </button>
        </div>
      </div>

      {/* Top Network Visual: Interactive Topology Canvas */}
      <NetworkTopologyCanvas />

      {/* Quick KPI Group */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Rebalance Opportunities
          </div>
          <div className="text-2xl font-display font-bold text-white font-mono">
            {transfers.length}
          </div>
          <div className="text-[11px] text-narayan-cyan mt-1 flex items-center gap-1">
            <Sparkles size={12} /> Active recommendations
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Total Transfer Volume
          </div>
          <div className="text-2xl font-display font-bold text-narayan-cyan font-mono">
            {totalTransferUnits.toLocaleString()} <span className="text-xs font-normal text-narayan-textSecondary">units</span>
          </div>
          <div className="text-[11px] text-narayan-textMuted mt-1">
            Across 5 distribution nodes
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Advisory Pending
          </div>
          <div className="text-2xl font-display font-bold text-narayan-warning font-mono">
            {advisoryCount}
          </div>
          <div className="text-[11px] text-narayan-textMuted mt-1">
            Awaiting logistics operator signoff
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Approved & In-Transit
          </div>
          <div className="text-2xl font-display font-bold text-narayan-success font-mono">
            {approvedCount}
          </div>
          <div className="text-[11px] text-narayan-success mt-1 flex items-center gap-1">
            <ShieldCheck size={12} /> Verified zero stockout risk
          </div>
        </div>
      </div>

      {/* Origin Safeguard Assurance Banner */}
      <div className="glass-panel bg-narayan-success/5 border border-narayan-success/30 rounded-xl p-4 flex items-center gap-3.5 text-xs text-narayan-textSecondary">
        <div className="p-2 rounded-lg bg-narayan-success/10 border border-narayan-success/20 text-narayan-success shrink-0">
          <ShieldCheck size={22} />
        </div>
        <div>
          <span className="font-semibold text-white">Source-Retention Safeguard Active:</span> Available transfer quantities are mathematically capped strictly at{' '}
          <code className="bg-narayan-bgSecondary px-2 py-0.5 rounded text-[11px] font-mono text-narayan-cyan border border-narayan-border">
            Available Surplus = max(0, IP_source - ROP_source - 0.5 × SS_source)
          </code>
          . Origin stores are guaranteed to retain sufficient stock to satisfy their own lead-time demand plus half safety buffer.
        </div>
      </div>

      {/* Transfers Data Table */}
      <div className="glass-panel rounded-2xl border border-narayan-border shadow-card-dark overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-narayan-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-white">Transfer Manifest</span>
            <span className="text-narayan-textMuted font-mono">({filteredTransfers.length} records)</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-narayan-textMuted uppercase font-mono mr-1">Status Filter:</span>
            {['ALL', 'ADVISORY', 'APPROVED', 'DISPATCHED'].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-medium transition-all ${
                  statusFilter === filter
                    ? 'bg-narayan-cyan/20 text-narayan-cyan border border-narayan-cyan/40 shadow-glow'
                    : 'text-narayan-textSecondary hover:text-white bg-narayan-surface hover:bg-narayan-surfaceElevated border border-narayan-border/60'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-narayan-bgSecondary/80 text-narayan-textMuted border-b border-narayan-border font-mono text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">SKU & Item</th>
                <th className="py-3 px-4 font-semibold">Source (Surplus Node)</th>
                <th className="py-3 px-4 font-semibold">Destination (Deficit Node)</th>
                <th className="py-3 px-3 font-semibold text-right">Transfer Qty</th>
                <th className="py-3 px-3 font-semibold text-center">Transit</th>
                <th className="py-3 px-4 font-semibold">Origin Protection</th>
                <th className="py-3 px-3 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-narayan-border/40">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-narayan-textMuted">
                    <div className="flex items-center justify-center gap-2">
                      <RotateCw size={16} className="animate-spin text-narayan-cyan" />
                      <span>Computing optimal multi-store reallocation graph...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredTransfers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-narayan-textMuted">
                    No cross-store transfer recommendations match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredTransfers.map((t) => (
                  <tr key={t.transfer_id} className="hover:bg-narayan-surface/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{t.product_name}</div>
                      <div className="text-[11px] text-narayan-cyan font-mono">{t.sku}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 font-medium text-narayan-text">
                        <MapPin size={13} className="text-narayan-cyan shrink-0" />
                        <span>{t.from_store_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 font-medium text-narayan-text">
                        <MapPin size={13} className="text-narayan-critical shrink-0" />
                        <span>{t.to_store_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-sm text-narayan-cyan">
                      {t.suggested_transfer_qty} <span className="text-[10px] text-narayan-textMuted font-normal">units</span>
                    </td>
                    <td className="py-3.5 px-3 text-center text-narayan-textSecondary font-mono">
                      ~{t.estimated_transit_days}d
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-narayan-success/15 text-narayan-success border border-narayan-success/30 font-mono">
                        <ShieldCheck size={12} /> {t.feasibility_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                          t.status === 'Approved'
                            ? 'bg-narayan-success/20 text-narayan-success border border-narayan-success/40'
                            : t.status === 'Dispatched'
                            ? 'bg-narayan-accent/20 text-narayan-accent border border-narayan-accent/40'
                            : 'bg-narayan-warning/20 text-narayan-warning border border-narayan-warning/40'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {t.status === 'Advisory' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleStatusUpdate(t.transfer_id, 'Approved')}
                            className="flex items-center gap-1 px-2.5 py-1 bg-narayan-cyan/20 hover:bg-narayan-cyan/30 text-narayan-cyan border border-narayan-cyan/40 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer"
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(t.transfer_id, 'Cancelled')}
                            className="flex items-center gap-1 px-2 py-1 bg-narayan-surface hover:bg-narayan-surfaceElevated text-narayan-textMuted hover:text-narayan-critical border border-narayan-border rounded-lg font-semibold text-[11px] transition-colors cursor-pointer"
                          >
                            <X size={12} /> Dismiss
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStatusUpdate(t.transfer_id, 'Advisory')}
                          className="text-[11px] text-narayan-accent hover:underline font-mono"
                        >
                          Reset
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
