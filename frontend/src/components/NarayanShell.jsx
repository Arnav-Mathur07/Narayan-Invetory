import React, { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  BarChart3,
  History,
  Boxes,
  Truck,
  AlertTriangle,
  Network,
  ArrowLeftRight,
  LineChart,
  Cpu,
  Database,
  CheckCircle2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  RefreshCw,
  Store,
  Layers,
  Sparkles,
  Command,
  Activity
} from 'lucide-react';
import NarayanLogo from './NarayanLogo';

export const NAVIGATION_SECTIONS = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'overview', label: 'Intelligence Overview', icon: LayoutDashboard }
    ]
  },
  {
    title: 'FORECASTING',
    items: [
      { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp },
      { id: 'model-comparison', label: 'Model Comparison', icon: BarChart3 },
      { id: 'forecast-history', label: 'Forecast History', icon: History }
    ]
  },
  {
    title: 'INVENTORY',
    items: [
      { id: 'inventory', label: 'Inventory Command', icon: Boxes },
      { id: 'replenishment', label: 'Replenishment', icon: Truck },
      { id: 'stockout-risks', label: 'Stockout Risks', icon: AlertTriangle }
    ]
  },
  {
    title: 'NETWORK',
    items: [
      { id: 'network-intelligence', label: 'Multi-Store Intelligence', icon: Network },
      { id: 'transfers', label: 'Transfer Recommendations', icon: ArrowLeftRight }
    ]
  },
  {
    title: 'ANALYTICS',
    items: [
      { id: 'performance-analytics', label: 'Performance Analytics', icon: LineChart },
      { id: 'model-evaluation', label: 'Model Evaluation', icon: Cpu }
    ]
  },
  {
    title: 'DATA',
    items: [
      { id: 'data-management', label: 'Dataset Management', icon: Database },
      { id: 'data-quality', label: 'Data Quality', icon: CheckCircle2 }
    ]
  },
  {
    title: 'SYSTEM',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings }
    ]
  }
];

export default function NarayanShell({
  activeTab,
  setActiveTab,
  onRefresh,
  isRefreshing,
  notificationsCount = 3,
  children
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  // Find active item for breadcrumb
  let activeSectionTitle = 'OVERVIEW';
  let activeItemLabel = 'Intelligence Overview';

  for (const sec of NAVIGATION_SECTIONS) {
    const found = sec.items.find((i) => i.id === activeTab);
    if (found) {
      activeSectionTitle = sec.title;
      activeItemLabel = found.label;
      break;
    }
  }

  return (
    <div className="flex h-screen bg-narayan-bg text-narayan-text overflow-hidden font-sans">
      {/* Cinematic Sidebar */}
      <aside
        className={`bg-narayan-bgSecondary border-r border-narayan-border flex flex-col justify-between transition-all duration-300 z-30 select-none ${
          collapsed ? 'w-20' : 'w-72'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-narayan-border/80 shrink-0">
            <NarayanLogo
              size={collapsed ? 'sm' : 'md'}
              showText={!collapsed}
              showTagline={!collapsed}
            />
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-narayan-textMuted hover:text-white hover:bg-narayan-surface border border-transparent hover:border-narayan-border transition-colors"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Navigation Scroll Area */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {NAVIGATION_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-1">
                {!collapsed && (
                  <div className="px-3 pb-1 text-[10px] font-mono font-bold tracking-wider text-narayan-textMuted/70 uppercase">
                    {section.title}
                  </div>
                )}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group relative ${
                        isActive
                          ? 'bg-gradient-to-r from-narayan-accent/20 to-narayan-accent/5 text-white border border-narayan-accent/40 shadow-glow-accent'
                          : 'text-narayan-textSecondary hover:text-white hover:bg-narayan-surface/60 border border-transparent'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={`shrink-0 transition-transform group-hover:scale-105 ${
                          isActive ? 'text-narayan-cyan' : 'text-narayan-textMuted'
                        }`}
                      />
                      {!collapsed && (
                        <span className="truncate tracking-tight">{item.label}</span>
                      )}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-narayan-cyan rounded-r-full shadow-glow-cyan" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* User Profile & Engine Status in Footer */}
          <div className="p-3 border-t border-narayan-border/80 bg-narayan-bg/40 shrink-0">
            {!collapsed ? (
              <div className="flex items-center gap-3 p-2 rounded-lg bg-narayan-surface/40 border border-narayan-border/60">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-narayan-accent to-narayan-cyan flex items-center justify-center font-bold text-xs text-white shadow-glow-accent shrink-0 font-display">
                  NI
                </div>
                <div className="leading-tight overflow-hidden">
                  <div className="text-xs font-semibold text-white truncate">Enterprise Admin</div>
                  <div className="text-[10px] text-narayan-textMuted font-mono">Operations Console</div>
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-narayan-accent to-narayan-cyan flex items-center justify-center font-bold text-xs text-white">
                  NI
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Workspace Viewport */}
      <div className="flex-1 flex flex-col overflow-hidden bg-narayan-bg bg-grid-pattern">
        {/* Top Operational Navigation Bar */}
        <header className="h-16 bg-narayan-bgSecondary/90 backdrop-blur-md border-b border-narayan-border px-6 flex items-center justify-between shrink-0 z-20">
          {/* Breadcrumb Path */}
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-mono text-narayan-textMuted uppercase text-[11px] font-semibold tracking-wider">
              {activeSectionTitle}
            </span>
            <span className="text-narayan-border">/</span>
            <span className="font-display font-semibold text-white text-sm tracking-tight">
              {activeItemLabel}
            </span>
          </div>

          {/* Action Center: Search, Store Status, Notifications, Refresh */}
          <div className="flex items-center gap-3">
            {/* Quick Filter Search Input */}
            <div className="relative hidden md:block">
              <Search size={14} className="absolute left-3 top-2.5 text-narayan-textMuted" />
              <input
                type="text"
                placeholder="Search across stores, SKUs..."
                className="w-56 pl-9 pr-3 py-1.5 text-xs bg-narayan-surface border border-narayan-border rounded-lg text-narayan-text placeholder-narayan-textMuted focus:outline-none focus:border-narayan-accent focus:ring-1 focus:ring-narayan-accent"
              />
            </div>

            {/* Multi-Store Status Tag */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-narayan-surface border border-narayan-border text-xs text-narayan-textSecondary">
              <Store size={14} className="text-narayan-cyan" />
              <span className="font-mono font-medium text-white">5 Active Stores</span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg bg-narayan-surface hover:bg-narayan-surfaceSecondary text-narayan-textSecondary hover:text-white border border-narayan-border transition-colors relative"
                title="Notifications"
              >
                <Bell size={16} />
                {notificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-narayan-critical animate-pulse"></span>
                )}
              </button>

              {/* Notification Popover Drawer */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-narayan-surface border border-narayan-border rounded-xl shadow-card-dark p-4 space-y-3 z-50">
                  <div className="flex items-center justify-between border-b border-narayan-border/80 pb-2">
                    <span className="text-xs font-semibold text-white">Operational Alerts</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-narayan-critical/20 text-narayan-critical font-bold">
                      {notificationsCount} Critical
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-narayan-bgSecondary border border-narayan-critical/30 space-y-1">
                      <div className="font-semibold text-narayan-critical flex items-center gap-1.5">
                        <AlertTriangle size={14} /> Stockout: Midtown Flagship
                      </div>
                      <p className="text-[11px] text-narayan-textSecondary">
                        ANC Headphones Pro has only 4 days of forward supply remaining.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-narayan-bgSecondary border border-narayan-warning/30 space-y-1">
                      <div className="font-semibold text-narayan-warning flex items-center gap-1.5">
                        <Truck size={14} /> 15 Replenishments Pending
                      </div>
                      <p className="text-[11px] text-narayan-textSecondary">
                        Reorder points breached across 4 retail locations.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Refresh / Sync Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-narayan-accent hover:bg-narayan-accentHover text-white text-xs font-semibold shadow-glow-accent transition-all disabled:opacity-50"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
            </button>
          </div>
        </header>

        {/* Content Body Viewport */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
