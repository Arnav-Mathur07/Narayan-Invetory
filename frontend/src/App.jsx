import React, { useState } from 'react';
import NarayanShell from './components/NarayanShell';
import Dashboard from './pages/Dashboard';
import Forecasting from './pages/Forecasting';
import Inventory from './pages/Inventory';
import Replenishment from './pages/Replenishment';
import Transfers from './pages/Transfers';
import ModelEvaluation from './pages/ModelEvaluation';
import DataManagement from './pages/DataManagement';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  function handleRefresh() {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  }

  function renderPage() {
    switch (activeTab) {
      case 'overview':
      case 'dashboard':
        return <Dashboard key={refreshKey} onNavigate={setActiveTab} />;

      case 'forecasting':
      case 'forecast-history':
        return <Forecasting key={refreshKey} />;

      case 'model-comparison':
      case 'model-evaluation':
      case 'models':
        return <ModelEvaluation key={refreshKey} />;

      case 'inventory':
        return <Inventory key={refreshKey} />;

      case 'stockout-risks':
        return <Inventory key={refreshKey} initialRiskFilter="CRITICAL" />;

      case 'replenishment':
        return <Replenishment key={refreshKey} />;

      case 'network-intelligence':
      case 'transfers':
        return <Transfers key={refreshKey} />;

      case 'performance-analytics':
        return <Dashboard key={refreshKey} onNavigate={setActiveTab} />;

      case 'data-management':
      case 'data-quality':
      case 'data':
        return <DataManagement key={refreshKey} />;

      case 'settings':
        return <SettingsPage key={refreshKey} />;

      default:
        return <Dashboard key={refreshKey} onNavigate={setActiveTab} />;
    }
  }

  return (
    <NarayanShell
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onRefresh={handleRefresh}
      isRefreshing={isRefreshing}
    >
      {renderPage()}
    </NarayanShell>
  );
}
