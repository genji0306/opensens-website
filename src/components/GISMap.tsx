import { useState } from 'react';
import { motion } from 'motion/react';

interface Site {
  id: string;
  name: string;
  x: number;
  y: number;
  score: number;
  solar: number;
  grid: number;
  flood: number;
  fiber: number;
}

const sites: Site[] = [
  { id: 's1', name: 'Hoa Lac Hi-Tech Park', x: 120, y: 140, score: 92, solar: 95, grid: 98, flood: 88, fiber: 96 },
  { id: 's2', name: 'Dong Anh Industrial', x: 230, y: 80, score: 87, solar: 88, grid: 90, flood: 82, fiber: 92 },
  { id: 's3', name: 'Bac Ninh Tech Zone', x: 310, y: 110, score: 84, solar: 86, grid: 85, flood: 80, fiber: 88 },
  { id: 's4', name: 'Hung Yen Corridor', x: 280, y: 200, score: 78, solar: 82, grid: 75, flood: 72, fiber: 84 },
  { id: 's5', name: 'Ha Dong District', x: 170, y: 210, score: 75, solar: 78, grid: 88, flood: 65, fiber: 90 },
  { id: 's6', name: 'Thanh Xuan Center', x: 200, y: 160, score: 70, solar: 72, grid: 95, flood: 55, fiber: 98 },
];

const layers = [
  { key: 'solar', label: 'Solar', color: '#f59e0b' },
  { key: 'grid', label: 'Grid', color: '#06b6d4' },
  { key: 'flood', label: 'Flood Risk', color: '#ef4444' },
  { key: 'fiber', label: 'Fiber', color: '#8b5cf6' },
];

function scoreColor(score: number): string {
  if (score >= 85) return '#22c55e';
  if (score >= 75) return '#f59e0b';
  return '#ef4444';
}

export default function GISMap() {
  const [selected, setSelected] = useState<Site | null>(null);
  const [activeLayer, setActiveLayer] = useState<string | null>(null);

  return (
    <div className="bg-[#0a1628] rounded-3xl border border-[#1e293b] overflow-hidden">
      {/* Map Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-[#64748b] tracking-[2px] uppercase font-bold" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            Hanoi Metro — GIS Site Scoring
          </span>
        </div>
        <div className="flex gap-1">
          {layers.map(l => (
            <button
              key={l.key}
              onClick={() => setActiveLayer(activeLayer === l.key ? null : l.key)}
              className="text-[9px] px-2 py-1 rounded transition-colors"
              style={{
                background: activeLayer === l.key ? `${l.color}20` : 'transparent',
                color: activeLayer === l.key ? l.color : '#64748b',
                border: `1px solid ${activeLayer === l.key ? `${l.color}40` : '#1e293b'}`,
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative" style={{ aspectRatio: '16/10' }}>
        <svg viewBox="0 0 400 260" className="w-full h-full">
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="400" height="260" fill="url(#grid)" />

          {/* Red River rough shape */}
          <motion.path
            d="M 50 120 Q 120 100 180 130 Q 240 160 300 140 Q 350 125 400 150"
            fill="none"
            stroke="#1e3a5f"
            strokeWidth="12"
            strokeLinecap="round"
            strokeOpacity="0.3"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          />
          <text x="350" y="165" fill="#1e3a5f" fontSize="7" fontStyle="italic" opacity="0.5">Red River</text>

          {/* Hanoi center indicator */}
          <circle cx="200" cy="155" r="35" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 3" />
          <text x="200" y="198" textAnchor="middle" fill="#334155" fontSize="8" fontWeight="600" letterSpacing="2">HANOI</text>

          {/* Sites */}
          {sites.map((site, i) => {
            const isSelected = selected?.id === site.id;
            const displayScore = activeLayer
              ? site[activeLayer as keyof Site] as number
              : site.score;
            const color = scoreColor(displayScore);
            const radius = isSelected ? 18 : 12;

            return (
              <g
                key={site.id}
                onClick={() => setSelected(isSelected ? null : site)}
                style={{ cursor: 'pointer' }}
              >
                {/* Pulse ring */}
                <motion.circle
                  cx={site.x}
                  cy={site.y}
                  r={radius + 6}
                  fill="none"
                  stroke={color}
                  strokeWidth="1"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isSelected ? { opacity: [0.4, 0], scale: [1, 1.5] } : { opacity: 0 }}
                  transition={isSelected ? { duration: 1.5, repeat: Infinity } : {}}
                />

                {/* Score circle */}
                <motion.circle
                  cx={site.x}
                  cy={site.y}
                  r={radius}
                  fill={`${color}15`}
                  stroke={color}
                  strokeWidth={isSelected ? 2 : 1.5}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, type: 'spring' }}
                />

                {/* Score number */}
                <text
                  x={site.x}
                  y={site.y + 3.5}
                  textAnchor="middle"
                  fill={color}
                  fontSize={isSelected ? '11' : '9'}
                  fontWeight="bold"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {displayScore}
                </text>

                {/* Label */}
                {isSelected && (
                  <motion.g initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
                    <rect
                      x={site.x - 60}
                      y={site.y - 35}
                      width="120"
                      height="16"
                      rx="4"
                      fill="#0f172a"
                      stroke="#1e293b"
                    />
                    <text
                      x={site.x}
                      y={site.y - 24}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="7"
                      fontWeight="600"
                    >
                      {site.name}
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Selected site detail panel */}
        {selected && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute bottom-3 right-3 bg-[#0f172a]/95 backdrop-blur border border-[#1e293b] rounded-xl p-3 w-48"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <div className="text-[10px] text-emerald-400 font-bold mb-2">{selected.name}</div>
            <div className="space-y-1.5">
              {[
                { label: 'Overall', value: selected.score },
                { label: 'Solar', value: selected.solar },
                { label: 'Grid', value: selected.grid },
                { label: 'Flood Safe', value: selected.flood },
                { label: 'Fiber', value: selected.fiber },
              ].map(row => (
                <div key={row.label} className="flex items-center gap-2">
                  <span className="text-[8px] text-[#64748b] w-14">{row.label}</span>
                  <div className="flex-1 h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.value}%` }}
                      className="h-full rounded-full"
                      style={{ background: scoreColor(row.value) }}
                    />
                  </div>
                  <span className="text-[8px] font-bold w-6 text-right" style={{ color: scoreColor(row.value) }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
