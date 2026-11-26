import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  XCircle,
  Download,
  Info,
  RefreshCw,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';

export default function Replenishment() {
  const [recommendations, setRecommendations] = useState([]);
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [expandedRecId, setExpandedRecId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);

  useEffect(() => {
    loadStores();
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [selectedStore, selectedStatus]);

  async function loadStores() {
    try {
      const sRes = await api.getStores();
      setStores(sRes);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadRecommendations() {
    try {
      setLoading(true);
      const data = await api.getRecommendations(
        selectedStore || null,
        null,
        selectedStatus || null
      );
      const needOrder = data.filter((d) => d.suggested_order_qty > 0);
      setRecommendations(needOrder);
    } catch (err) {
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(recId, newStatus) {
    try {
      await api.updateRecommendationStatus(recId, newStatus);
      setRecommendations((prev) =>
        prev.map((r) => (r.rec_id === recId ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  }

  async function handleReoptimize() {
    try {
      setOptimizing(true);
      await api.triggerOptimization(0.95);
      await loadRecommendations();
    } catch (err) {
      alert(`Re-optimization failed: ${err.message}`);
    } finally {
      setOptimizing(false);
    }
  }

  function exportCSV() {
    if (recommendations.length === 0) return;
    const headers = [
      'Rec_ID',
      'Store',
      'SKU',
      'Product',
      'On_Hand',
      'Inventory_Position',
      'Lead_Demand',
      'Safety_Stock',
      'ROP',
      'Suggested_Order_Qty',
      'Risk_Level',
      'Status'
    ];
    const rows = recommendations.map((r) => [
      r.rec_id,
      `"${r.store_name}"`,
      r.sku,
      `"${r.product_name}"`,
      r.on_hand_stock,
      r.inventory_position,
      r.forecasted_lead_demand,
      r.safety_stock,
      r.reorder_point,
      r.suggested_order_qty,
      r.risk_level,
      r.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `narayan_replenishment_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6">
      {/* Action Header & Filters */}
      <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
              <Truck size={18} className="text-narayan-accent" />
              Replenishment Intelligence Queue
            </h3>
            <p className="text-xs text-narayan-textSecondary">
              Prescriptive purchase orders computed from demand during lead time and cycle service levels, respecting supplier pack sizes and MOQs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-narayan-surface hover:bg-narayan-surfaceSecondary text-narayan-textSecondary hover:text-white rounded-xl text-xs font-semibold border border-narayan-border transition-colors"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={handleReoptimize}
              disabled={optimizing}
              className="flex items-center gap-1.5 px-4 py-2 bg-narayan-accent hover:bg-narayan-accentHover text-white rounded-xl text-xs font-semibold shadow-glow-accent transition-all disabled:opacity-50"
            >
              <RefreshCw size={14} className={optimizing ? 'animate-spin' : ''} />
              {optimizing ? 'Recalculating...' : 'Re-Run Optimization'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-narayan-border/80">
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-narayan-textMuted mb-1">
              Store Filter
            </label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="">All Stores</option>
              {stores.map((s) => (
                <option key={s.store_id} value={s.store_id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-narayan-textMuted mb-1">
              Approval Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="">All Statuses</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-panel rounded-2xl border border-narayan-border shadow-card-dark overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-narayan-surface text-narayan-textSecondary border-b border-narayan-border font-mono">
              <tr>
                <th className="py-3 px-4 font-semibold">SKU & Item</th>
                <th className="py-3 px-4 font-semibold">Fulfillment Node</th>
                <th className="py-3 px-3 font-semibold text-right">Position (IP)</th>
                <th className="py-3 px-3 font-semibold text-right">Lead Demand</th>
                <th className="py-3 px-3 font-semibold text-right">Reorder Point</th>
                <th className="py-3 px-3 font-semibold text-right text-narayan-cyan">Suggested Qty</th>
                <th className="py-3 px-3 font-semibold text-center">Urgency</th>
                <th className="py-3 px-3 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-narayan-border/60">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-narayan-textMuted font-mono">
                    Loading recommendation matrix...
                  </td>
                </tr>
              ) : recommendations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-narayan-textMuted">
                    No active inventory positions currently require replenishment orders.
                  </td>
                </tr>
              ) : (
                recommendations.map((rec) => {
                  const isExpanded = expandedRecId === rec.rec_id;
                  let details = {};
                  try {
                    details = JSON.parse(rec.calculation_details_json || '{}');
                  } catch (e) {}

                  return (
                    <React.Fragment key={rec.rec_id}>
                      <tr className="hover:bg-narayan-surface/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{rec.product_name}</div>
                          <div className="text-[11px] text-narayan-textMuted font-mono">{rec.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-narayan-textSecondary">
                          {rec.store_name}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-medium text-white">
                          {rec.inventory_position}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-narayan-textSecondary">
                          {Math.round(rec.forecasted_lead_demand)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-narayan-textSecondary">
                          {Math.round(rec.reorder_point)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-sm font-bold text-narayan-cyan">
                          +{rec.suggested_order_qty}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                              rec.risk_level === 'Critical Stockout Risk'
                                ? 'bg-narayan-critical/20 text-narayan-critical border-narayan-critical/40'
                                : 'bg-narayan-warning/20 text-narayan-warning border-narayan-warning/40'
                            }`}
                          >
                            {rec.risk_level === 'Critical Stockout Risk' ? 'Critical' : 'Low Stock'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                              rec.status === 'Approved'
                                ? 'bg-narayan-success/20 text-narayan-success border border-narayan-success/40'
                                : rec.status === 'Rejected'
                                ? 'bg-narayan-critical/20 text-narayan-critical border border-narayan-critical/40'
                                : 'bg-narayan-surface text-narayan-textSecondary'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setExpandedRecId(isExpanded ? null : rec.rec_id)}
                              className="p-1.5 text-narayan-textMuted hover:text-white rounded-lg hover:bg-narayan-surface transition-colors"
                              title="Toggle AI Audit Trail"
                            >
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </button>
                            {rec.status === 'Pending Approval' ? (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(rec.rec_id, 'Approved')}
                                  className="px-2.5 py-1 bg-narayan-success hover:bg-emerald-400 text-slate-950 rounded-lg font-bold text-[11px] shadow-glow-success transition-all"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(rec.rec_id, 'Rejected')}
                                  className="px-2.5 py-1 bg-narayan-surface hover:bg-narayan-surfaceSecondary text-narayan-textSecondary hover:text-white rounded-lg font-medium text-[11px] border border-narayan-border transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleStatusUpdate(rec.rec_id, 'Pending Approval')}
                                className="text-[11px] text-narayan-accent hover:underline font-mono"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Transparent AI Explanation Drawer */}
                      {isExpanded && (
                        <tr className="bg-narayan-surface/60 border-b border-narayan-border">
                          <td colSpan={9} className="p-5">
                            <div className="space-y-3 text-xs text-narayan-textSecondary max-w-4xl">
                              <div className="flex items-center gap-2 font-display font-bold text-white text-sm">
                                <Sparkles size={16} className="text-narayan-cyan" />
                                Prescriptive AI Audit Trail & Decision Rationale
                              </div>
                              <p className="leading-relaxed bg-narayan-bgSecondary/90 p-4 rounded-xl border border-narayan-border text-narayan-text font-sans">
                                {rec.explanation_text}
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px] font-mono">
                                <div className="bg-narayan-bgSecondary p-2.5 rounded-lg border border-narayan-border">
                                  <div className="text-narayan-textMuted text-[10px]">Service Level Target</div>
                                  <div className="text-white font-bold">{details.service_level * 100}% (Z={details.z_score})</div>
                                </div>
                                <div className="bg-narayan-bgSecondary p-2.5 rounded-lg border border-narayan-border">
                                  <div className="text-narayan-textMuted text-[10px]">Safety Cushion (SS)</div>
                                  <div className="text-narayan-cyan font-bold">{details.safety_stock} units</div>
                                </div>
                                <div className="bg-narayan-bgSecondary p-2.5 rounded-lg border border-narayan-border">
                                  <div className="text-narayan-textMuted text-[10px]">Pack Size Multiplier</div>
                                  <div className="text-white font-bold">{details.pack_size} units / box</div>
                                </div>
                                <div className="bg-narayan-bgSecondary p-2.5 rounded-lg border border-narayan-border">
                                  <div className="text-narayan-textMuted text-[10px]">Supplier Minimum MOQ</div>
                                  <div className="text-white font-bold">{details.min_order_qty} units</div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
