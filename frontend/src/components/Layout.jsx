import React, { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Boxes,
  Truck,
  ArrowLeftRight,
  BarChart3,
  Database,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Store as StoreIcon
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp },
  { id: 'inventory', label: 'Inventory Management', icon: Boxes },
  { id: 'replenishment', label: 'Replenishment Queue', icon: Truck },
  { id: 'transfers', label: 'Multi-Store Allocation', icon: ArrowLeftRight },
  { id: 'models', label: 'Model Backtesting & Eval', icon: BarChart3 },
  { id: 'data', label: 'Data & Ingestion Pipeline', icon: Database },
  { id: 'settings', label: 'Settings & Governance', icon: Settings },
];

export default function Layout({ activeTab, setActiveTab, onRefresh, isRefreshing, children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`bg-slate-900 text-slate-200 transition-all duration-300 flex flex-col justify-between border-r border-slate-800 ${collapsed ? 'w-20' : 'w-64'}`}>
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20 shrink-0">
                IP
              </div>
              {!collapsed && (
                <div className="leading-tight">
                  <div className="font-semibold text-white tracking-tight text-sm">InventoryPulse</div>
                  <div className="text-[11px] text-slate-400 font-mono">Enterprise AI Optimizer</div>
                </div>
              )}
            </div>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Health / Footer in sidebar */}
        {!collapsed ? (
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[11px] text-slate-400">
            <div className="flex items-center gap-2 text-emerald-400 font-medium mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync Connected
            </div>
            <div className="font-mono text-slate-500 text-[10px]">WAL Engine • 5 Stores</div>
          </div>
        ) : (
          <div className="p-3 border-t border-slate-800 flex justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          </div>
        )}
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-base font-semibold text-slate-900 tracking-tight">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/60">
              <ShieldCheck size={14} /> Multi-Store Advisory
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              {isRefreshing ? 'Syncing...' : 'Refresh'}
            </button>
            <div className="h-4 w-[1px] bg-slate-200 mx-1"></div>
            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <StoreIcon size={16} className="text-slate-400" />
              <span>5 Active Stores</span>
            </div>
          </div>
        </header>

        {/* Main Page Body */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
