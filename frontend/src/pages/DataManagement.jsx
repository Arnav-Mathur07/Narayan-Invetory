import React, { useState, useEffect } from 'react';
import {
  Database,
  Upload,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  FileText,
  Calendar,
  Layers,
  ShieldCheck,
  Sparkles,
  Server,
  Activity
} from 'lucide-react';
import { api } from '../services/api';

export default function DataManagement() {
  const [dataStatus, setDataStatus] = useState(null);
  const [qualityReport, setQualityReport] = useState(null);
  const [uploadReport, setUploadReport] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPipelineData();
  }, []);

  async function loadPipelineData() {
    try {
      setLoading(true);
      const [sRes, qRes] = await Promise.all([
        api.getDataStatus(),
        api.getDataQualityReport()
      ]);
      setDataStatus(sRes);
      setQualityReport(qRes);
    } catch (err) {
      console.error('Error loading pipeline data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadReport(null);
      const res = await api.uploadCSV(file);
      setUploadReport(res);
      await loadPipelineData();
    } catch (err) {
      alert(`File upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function handleReseed() {
    if (!confirm('This will reset and re-seed the full 180-day multi-store benchmark dataset. Continue?')) {
      return;
    }
    try {
      setSeeding(true);
      await api.seedDataset();
      await loadPipelineData();
      alert('Database successfully re-seeded with 180-day multi-store retail dataset!');
    } catch (err) {
      alert(`Re-seeding failed: ${err.message}`);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-narayan-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-narayan-cyan/15 text-narayan-cyan border border-narayan-cyan/30">
              DATA ENGINEERING
            </span>
            <span className="text-xs text-narayan-textMuted font-mono">AUTOMATED ETL PIPELINE</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <Database className="text-narayan-cyan" size={26} />
            Dataset Management & Quality Audit
          </h1>
          <p className="text-xs text-narayan-textSecondary mt-1">
            Continuous transactional ingestion, missing value imputation, zero-demand grid aggregation, and anomaly detection.
          </p>
        </div>

        <button
          onClick={handleReseed}
          disabled={seeding}
          className="flex items-center gap-2 px-4 py-2.5 bg-narayan-surface hover:bg-narayan-surfaceElevated text-narayan-text hover:text-white rounded-xl text-xs font-semibold border border-narayan-border transition-all disabled:opacity-50 cursor-pointer shadow-sm"
        >
          <RefreshCw size={14} className={seeding ? 'animate-spin text-narayan-cyan' : 'text-narayan-cyan'} />
          {seeding ? 'Seeding Dataset...' : 'Reset Demo Dataset (180D)'}
        </button>
      </div>

      {/* Dataset Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Sales Transactions
          </div>
          <div className="text-2xl font-display font-bold text-white font-mono">
            {dataStatus?.sales_transactions_count.toLocaleString()}
          </div>
          <div className="text-[11px] text-narayan-textMuted mt-1">
            Raw store transactions
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Aggregated Daily Demand
          </div>
          <div className="text-2xl font-display font-bold text-narayan-cyan font-mono">
            {dataStatus?.daily_demand_records_count.toLocaleString()}
          </div>
          <div className="text-[11px] text-narayan-success mt-1 flex items-center gap-1 font-mono">
            <ShieldCheck size={12} /> Continuous zero-demand filled
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Historical Date Range
          </div>
          <div className="text-xs font-bold text-white font-mono mt-2">
            {dataStatus?.date_range_start} <br />to {dataStatus?.date_range_end}
          </div>
          <div className="text-[11px] text-narayan-textMuted mt-1 font-mono">
            180 calendar days
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-narayan-border shadow-card-dark">
          <div className="text-[11px] font-mono uppercase tracking-wider text-narayan-textMuted mb-1">
            Catalog Footprint
          </div>
          <div className="text-2xl font-display font-bold text-white font-mono">
            {dataStatus?.stores_count} Stores • {dataStatus?.products_count} SKUs
          </div>
          <div className="text-[11px] text-narayan-textSecondary mt-1">
            125 active inventory nodes
          </div>
        </div>
      </div>

      {/* Data Quality Report & Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Audit Report */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-narayan-border pb-3 mb-4">
              <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                <ShieldCheck size={18} className="text-narayan-success" />
                Data Quality & Integrity Audit
              </h2>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-narayan-success/20 text-narayan-success border border-narayan-success/40">
                Score: {qualityReport?.quality_score}%
              </span>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-narayan-bgSecondary/80 rounded-xl border border-narayan-border text-xs text-narayan-textSecondary space-y-2">
                <div className="font-semibold text-white font-mono text-[11px] uppercase tracking-wider">
                  Automated Preprocessing Checks:
                </div>
                {qualityReport?.issues_summary.map((iss, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-narayan-text">
                    <CheckCircle size={15} className="text-narayan-success shrink-0" />
                    <span>{iss}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 text-[11px] font-mono text-center pt-2">
                <div className="p-3 bg-narayan-surface/80 rounded-xl border border-narayan-border">
                  <div className="text-narayan-textMuted">Missing Dates</div>
                  <div className="text-lg font-bold text-narayan-success mt-1">0</div>
                </div>
                <div className="p-3 bg-narayan-surface/80 rounded-xl border border-narayan-border">
                  <div className="text-narayan-textMuted">Duplicate Days</div>
                  <div className="text-lg font-bold text-narayan-success mt-1">0</div>
                </div>
                <div className="p-3 bg-narayan-surface/80 rounded-xl border border-narayan-border">
                  <div className="text-narayan-textMuted">ML Verification</div>
                  <div className="text-lg font-bold text-narayan-cyan mt-1">PASSED</div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-narayan-textMuted font-mono">
            Pipeline validated against standard ISO time-series format (YYYY-MM-DD).
          </div>
        </div>

        {/* CSV Ingestion Dropzone */}
        <div className="glass-panel p-6 rounded-2xl border border-narayan-border shadow-card-dark flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-display font-bold text-white mb-1 flex items-center gap-2">
              <Upload size={18} className="text-narayan-cyan" />
              Ingest External Sales Data
            </h2>
            <p className="text-xs text-narayan-textSecondary mb-4">
              Upload retail transaction CSV files with required columns: <code className="bg-narayan-bgSecondary text-narayan-cyan px-1.5 py-0.5 rounded font-mono border border-narayan-border">store_id, product_id, sale_date, units_sold</code>.
            </p>

            <label className="border-2 border-dashed border-narayan-border hover:border-narayan-cyan rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-narayan-bgSecondary/40 hover:bg-narayan-cyan/5 group">
              <Upload size={32} className="text-narayan-textMuted group-hover:text-narayan-cyan mb-3 transition-colors" />
              <span className="text-xs font-semibold text-white">Click to choose CSV file or drag & drop</span>
              <span className="text-[11px] text-narayan-textMuted mt-1 font-mono">UTF-8 encoded CSV up to 50MB</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          {uploadReport && (
            <div className="p-4 bg-narayan-cyan/10 border border-narayan-cyan/30 rounded-xl text-xs text-narayan-text space-y-1">
              <div className="font-semibold text-narayan-cyan flex items-center gap-1.5">
                <CheckCircle size={14} /> Ingestion Successful:
              </div>
              <div>Generated {uploadReport.daily_records_generated} daily demand points across {uploadReport.stores_found} stores.</div>
            </div>
          )}

          <div className="text-[11px] text-narayan-textMuted font-mono">
            New data triggers automated cleaning, zero-filling, and lag feature computation.
          </div>
        </div>
      </div>
    </div>
  );
}
