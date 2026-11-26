import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Filter,
  Search,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  ArrowUpDown,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

export default function Inventory({ initialRiskFilter = '' }) {
  const [items, setItems] = useState([]);
  const [stores, setStores] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRisk, setSelectedRisk] = useState(initialRiskFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    loadInventory();
  }, [selectedStore, selectedCategory, selectedRisk]);

  async function loadFilters() {
    try {
      const [sRes, cRes] = await Promise.all([
        api.getStores(),
        api.getCategories()
      ]);
      setStores(sRes);
      setCategories(cRes);
    } catch (err) {
      console.error('Error loading filters:', err);
    }
  }

  async function loadInventory() {
    try {
      setLoading(true);
      const data = await api.getInventoryStatus(
        selectedStore || null,
        selectedCategory || null,
        selectedRisk || null
      );
      setItems(data);
    } catch (err) {
      console.error('Error loading inventory status:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.product_name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.store_name.toLowerCase().includes(q)
    );
  });

  function getBadge(risk) {
    switch (risk) {
      case 'Critical Stockout Risk':
        return 'bg-narayan-critical/20 text-narayan-critical border-narayan-critical/40';
      case 'Low Stock':
        return 'bg-narayan-warning/20 text-narayan-warning border-narayan-warning/40';
      case 'Excess Inventory':
        return 'bg-narayan-cyan/20 text-narayan-cyan border-narayan-cyan/40';
      default:
        return 'bg-narayan-success/20 text-narayan-success border-narayan-success/40';
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-display font-bold text-white text-base">
            <Boxes size={18} className="text-narayan-cyan" />
            Inventory Command Center
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-2.5 text-narayan-textMuted" />
            <input
              type="text"
              placeholder="Search SKU, product, store..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-narayan-surface border border-narayan-border rounded-xl text-white placeholder-narayan-textMuted focus:outline-none focus:border-narayan-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-narayan-border/80">
          {/* Store Filter */}
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-narayan-textMuted mb-1">
              Store Location
            </label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="">All Stores (5)</option>
              {stores.map((s) => (
                <option key={s.store_id} value={s.store_id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-narayan-textMuted mb-1">
              Product Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="">All Categories (4)</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Risk Level Filter */}
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-narayan-textMuted mb-1">
              Health & Risk State
            </label>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="w-full text-xs bg-narayan-surface border border-narayan-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-narayan-accent"
            >
              <option value="">All Risk States</option>
              <option value="Critical Stockout Risk">Critical Stockout Risk</option>
              <option value="Low Stock">Low Stock (Breached ROP)</option>
              <option value="Healthy Inventory">Healthy Inventory</option>
              <option value="Excess Inventory">Excess Inventory</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Command Table */}
      <div className="glass-panel rounded-2xl border border-narayan-border shadow-card-dark overflow-hidden">
        <div className="p-4 border-b border-narayan-border/80 flex items-center justify-between text-xs text-narayan-textSecondary">
          <span>Active Nodes: <strong className="text-white font-mono">{filteredItems.length}</strong> positions</span>
          <span className="font-mono text-[11px] text-narayan-textMuted">Formula: IP = On-Hand + On-Order - Backorders</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-narayan-surface text-narayan-textSecondary border-b border-narayan-border font-mono">
              <tr>
                <th className="py-3 px-4 font-semibold">SKU & Item</th>
                <th className="py-3 px-4 font-semibold">Fulfillment Node</th>
                <th className="py-3 px-3 font-semibold text-right">On-Hand</th>
                <th className="py-3 px-3 font-semibold text-right">On-Order</th>
                <th className="py-3 px-3 font-semibold text-right">Position (IP)</th>
                <th className="py-3 px-3 font-semibold text-right">Lead Demand</th>
                <th className="py-3 px-3 font-semibold text-right">Safety Stock</th>
                <th className="py-3 px-3 font-semibold text-right text-narayan-cyan">ROP</th>
                <th className="py-3 px-3 font-semibold text-right">Days Supply</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-narayan-border/60">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-narayan-textMuted font-mono">
                    Loading inventory telemetry...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-narayan-textMuted">
                    No inventory records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-narayan-surface/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{item.product_name}</div>
                      <div className="text-[11px] text-narayan-textMuted font-mono">{item.sku} • {item.category_name}</div>
                    </td>
                    <td className="py-3 px-4 text-narayan-textSecondary">
                      {item.store_name}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-medium text-white">
                      {item.on_hand_stock}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-narayan-textMuted">
                      {item.on_order_stock > 0 ? `+${item.on_order_stock}` : '0'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {item.inventory_position}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-narayan-textSecondary">
                      {Math.round(item.forecasted_lead_demand)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-narayan-textSecondary">
                      {Math.round(item.safety_stock)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-narayan-cyan">
                      {Math.round(item.reorder_point)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-white">
                      {item.days_of_supply}d
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${getBadge(item.risk_level)}`}>
                        {item.risk_level}
                      </span>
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
