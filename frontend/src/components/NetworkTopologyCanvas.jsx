import React, { useState } from 'react';
import {
  MapPin,
  ArrowRight,
  ShieldCheck,
  Package,
  Boxes,
  Truck,
  Sparkles,
  Info
} from 'lucide-react';

const NODES = [
  { id: 1, code: 'STR-NYC', name: 'Midtown Flagship', city: 'New York, NY', x: 580, y: 130, status: 'critical', onHand: 4210, demand30d: 14200, state: 'Shortage (ANC Headphones Pro)' },
  { id: 2, code: 'STR-BOS', name: 'Back Bay Hub', city: 'Boston, MA', x: 670, y: 90, status: 'healthy', onHand: 5120, demand30d: 9800, state: 'Balanced Operations' },
  { id: 3, code: 'STR-CHI', name: 'Downtown Loop', city: 'Chicago, IL', x: 420, y: 150, status: 'low', onHand: 4890, demand30d: 11900, state: 'Low Stock (Denim)' },
  { id: 4, code: 'STR-ATX', name: 'Austin Tech Ridge', city: 'Austin, TX', x: 340, y: 310, status: 'surplus', onHand: 7850, demand30d: 8400, state: 'Surplus (+84 Units Headphone)' },
  { id: 5, code: 'STR-SEA', name: 'Pike Market Pavilion', city: 'Seattle, WA', x: 120, y: 70, status: 'surplus', onHand: 6700, demand30d: 9400, state: 'Surplus (Blenders & Kitchen)' },
];

const TRANSFER_EDGES = [
  { from: 4, to: 1, qty: 84, sku: 'SKU-ELC-01', item: 'ANC Wireless Headphones Pro', transit: '3d', reason: 'Rebalancing excess Austin inventory to avert NYC flagship stockout' },
  { from: 4, to: 1, qty: 144, sku: 'SKU-ELC-02', item: '100W GaN Fast Charger Hub', transit: '3d', reason: 'High-volume transfer from Texas outlet to Manhattan' },
  { from: 5, to: 3, qty: 36, sku: 'SKU-KIT-03', item: 'High-Torque Nutrient Blender', transit: '2d', reason: 'Surplus rebalance from Seattle to Chicago' },
  { from: 2, to: 1, qty: 6, sku: 'SKU-ELC-01', item: 'ANC Wireless Headphones Pro', transit: '2d', reason: 'Inter-state express courier replenishment' },
];

export default function NetworkTopologyCanvas({ onSelectTransfer }) {
  const [selectedNode, setSelectedNode] = useState(NODES[0]);
  const [hoveredEdge, setHoveredEdge] = useState(null);

  function getNodeColor(status) {
    switch (status) {
      case 'critical':
        return { fill: '#F05B72', glow: 'rgba(240, 91, 114, 0.6)', border: '#F05B72', badge: 'bg-narayan-critical/20 text-narayan-critical border-narayan-critical/40' };
      case 'low':
        return { fill: '#F5B942', glow: 'rgba(245, 185, 66, 0.6)', border: '#F5B942', badge: 'bg-narayan-warning/20 text-narayan-warning border-narayan-warning/40' };
      case 'surplus':
        return { fill: '#16C9E8', glow: 'rgba(22, 201, 232, 0.6)', border: '#16C9E8', badge: 'bg-narayan-cyan/20 text-narayan-cyan border-narayan-cyan/40' };
      default:
        return { fill: '#18C995', glow: 'rgba(24, 201, 149, 0.6)', border: '#18C995', badge: 'bg-narayan-success/20 text-narayan-success border-narayan-success/40' };
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Interactive Topology Canvas */}
      <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-narayan-border shadow-card-dark relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4 z-10">
          <div>
            <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
              <Sparkles size={18} className="text-narayan-cyan" />
              Inter-Store Network Topology & Transfer Flux
            </h3>
            <p className="text-xs text-narayan-textSecondary">
              Real-time map of store fulfillment nodes with active rebalancing flow vectors. Click nodes for local inventory diagnostics.
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-narayan-critical">
              <span className="w-2.5 h-2.5 rounded-full bg-narayan-critical animate-ping"></span> Shortage
            </span>
            <span className="flex items-center gap-1.5 text-narayan-cyan">
              <span className="w-2.5 h-2.5 rounded-full bg-narayan-cyan"></span> Surplus
            </span>
            <span className="flex items-center gap-1.5 text-narayan-success">
              <span className="w-2.5 h-2.5 rounded-full bg-narayan-success"></span> Healthy
            </span>
          </div>
        </div>

        {/* SVG Visualization Canvas */}
        <div className="relative w-full h-[380px] bg-narayan-bgSecondary/60 rounded-xl border border-narayan-border/80 overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 800 400" className="w-full h-full select-none">
            <defs>
              <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#16C9E8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#F05B72" stopOpacity="0.8" />
              </linearGradient>
              <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Background Grid Lines */}
            <g stroke="#1B2539" strokeWidth="0.8" strokeDasharray="3 3">
              <line x1="0" y1="100" x2="800" y2="100" />
              <line x1="0" y1="200" x2="800" y2="200" />
              <line x1="0" y1="300" x2="800" y2="300" />
              <line x1="200" y1="0" x2="200" y2="400" />
              <line x1="400" y1="0" x2="400" y2="400" />
              <line x1="600" y1="0" x2="600" y2="400" />
            </g>

            {/* Transfer Flow Lines (Vectors) */}
            {TRANSFER_EDGES.map((edge, i) => {
              const src = NODES.find((n) => n.id === edge.from);
              const dst = NODES.find((n) => n.id === edge.to);
              if (!src || !dst) return null;

              // Quadratic curve control point
              const midX = (src.x + dst.x) / 2;
              const midY = (src.y + dst.y) / 2 - 35;
              const pathD = `M ${src.x} ${src.y} Q ${midX} ${midY} ${dst.x} ${dst.y}`;

              const isHovered = hoveredEdge === i;

              return (
                <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredEdge(i)} onMouseLeave={() => setHoveredEdge(null)}>
                  {/* Outer glow stroke */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#16C9E8"
                    strokeWidth={isHovered ? 4 : 2}
                    strokeOpacity={isHovered ? 0.9 : 0.4}
                    strokeDasharray="6 4"
                    className="transition-all"
                  />
                  {/* Moving pulse dot along the path */}
                  <circle r={isHovered ? 4 : 3} fill="#647CFF">
                    <animateMotion path={pathD} dur={`${2 + i * 0.5}s`} repeatCount="indefinite" />
                  </circle>
                </g>
              );
            })}

            {/* Store Nodes */}
            {NODES.map((node) => {
              const colors = getNodeColor(node.status);
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  className="cursor-pointer group"
                  onClick={() => setSelectedNode(node)}
                >
                  {/* Ping Animation Ring on Critical / Surplus nodes */}
                  {node.status === 'critical' && (
                    <circle cx={node.x} cy={node.y} r="18" fill="none" stroke="#F05B72" strokeWidth="1" strokeOpacity="0.6">
                      <animate attributeName="r" from="14" to="26" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.8" to="0" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* Outer selection border */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="16"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Core Node Circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="10"
                    fill={colors.fill}
                    filter="url(#glowEffect)"
                    className="transition-transform group-hover:scale-125"
                  />

                  {/* Label Text */}
                  <text
                    x={node.x}
                    y={node.y + 24}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="11"
                    fontFamily="Space Grotesk"
                    fontWeight="700"
                    className="pointer-events-none drop-shadow-md"
                  >
                    {node.code}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 36}
                    textAnchor="middle"
                    fill="#74829D"
                    fontSize="9"
                    fontFamily="Fira Code"
                    className="pointer-events-none"
                  >
                    {node.city.split(',')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="pt-3 text-[11px] font-mono text-narayan-textMuted flex items-center justify-between">
          <span>Active Transfers: <strong>4 Optimal Corridors</strong></span>
          <span>Safeguard Protection: <strong>ENFORCED</strong></span>
        </div>
      </div>

      {/* Node Detail Inspector Panel */}
      <div className="glass-panel-elevated rounded-2xl p-6 border border-narayan-borderLight/60 shadow-card-dark flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between border-b border-narayan-border pb-3 mb-4">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-narayan-cyan" />
              <span className="font-display font-bold text-white text-sm">Store Node Diagnostics</span>
            </div>
            {selectedNode && (
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${getNodeColor(selectedNode.status).badge}`}>
                {selectedNode.status}
              </span>
            )}
          </div>

          {selectedNode ? (
            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-display font-bold text-white text-base">{selectedNode.name}</h4>
                <div className="text-narayan-textMuted font-mono text-[11px]">{selectedNode.code} • {selectedNode.city}</div>
              </div>

              <div className="p-3 rounded-xl bg-narayan-bgSecondary/80 border border-narayan-border space-y-2">
                <div className="text-[11px] font-semibold text-narayan-textSecondary">Operational Summary:</div>
                <div className="text-white font-medium">{selectedNode.state}</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center font-mono">
                <div className="p-3 bg-narayan-bgSecondary rounded-lg border border-narayan-border">
                  <div className="text-[10px] text-narayan-textMuted uppercase">On-Hand Stock</div>
                  <div className="text-base font-bold text-white mt-0.5">{selectedNode.onHand.toLocaleString()}</div>
                </div>
                <div className="p-3 bg-narayan-bgSecondary rounded-lg border border-narayan-border">
                  <div className="text-[10px] text-narayan-textMuted uppercase">30D Demand</div>
                  <div className="text-base font-bold text-narayan-cyan mt-0.5">{selectedNode.demand30d.toLocaleString()}</div>
                </div>
              </div>

              {/* Recommended Rebalances for this Node */}
              <div className="space-y-2 pt-2 border-t border-narayan-border">
                <div className="text-[11px] font-semibold text-narayan-textSecondary flex items-center gap-1.5">
                  <Truck size={14} className="text-narayan-accent" /> Active Corridors Involving This Node:
                </div>
                {TRANSFER_EDGES.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id).map((edge, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-narayan-surface border border-narayan-border text-[11px] space-y-1">
                    <div className="flex items-center justify-between text-white font-semibold">
                      <span>{edge.item}</span>
                      <span className="text-narayan-cyan font-mono">+{edge.qty} units</span>
                    </div>
                    <div className="text-narayan-textMuted text-[10px]">{edge.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-narayan-textMuted text-xs">
              Select any node on the map to inspect real-time stock levels.
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-narayan-border text-[11px] text-narayan-textSecondary flex items-center gap-2">
          <ShieldCheck size={16} className="text-narayan-success shrink-0" />
          <span>Zero stockout risk guaranteed at origin stores during rebalances.</span>
        </div>
      </div>
    </div>
  );
}
