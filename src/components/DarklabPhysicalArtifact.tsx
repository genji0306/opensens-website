import { useMemo, useState } from 'react';
import { Activity, Cpu, Droplets, Microscope, SlidersHorizontal, Waves, Workflow } from 'lucide-react';
import { cn } from '../lib/utils';

type NodeId = 'reservoirs' | 'pumps' | 'valves' | 'chip' | 'analytics' | 'ai';

type Node = {
  id: NodeId;
  label: string;
  caption: string;
  icon: typeof Droplets;
  step: string;
  accent: string;
  surface: string;
};

const NODES: Node[] = [
  { id: 'reservoirs', label: 'Reservoirs', caption: 'A / B feed', icon: Droplets, step: '01', accent: '#67e8f9', surface: 'from-[#20325e] to-[#324db2]' },
  { id: 'pumps', label: 'Pumps', caption: 'Meter flow', icon: Waves, step: '02', accent: '#22d3ee', surface: 'from-[#0f172a] to-[#1c2940]' },
  { id: 'valves', label: 'Valves', caption: 'Route / guard', icon: SlidersHorizontal, step: '03', accent: '#a78bfa', surface: 'from-[#101725] to-[#182338]' },
  { id: 'chip', label: 'Chip', caption: 'Mix / cut / react', icon: Workflow, step: '04', accent: '#67e8f9', surface: 'from-[#05080d] to-[#0d1320]' },
  { id: 'analytics', label: 'Analytics', caption: 'EIS / CV / DPV / EIT', icon: Microscope, step: '05', accent: '#f59e0b', surface: 'from-[#121622] to-[#1c2433]' },
  { id: 'ai', label: 'AI', caption: 'Normalize / decide', icon: Cpu, step: '06', accent: '#34d399', surface: 'from-[#071019] to-[#0f1a2e]' },
];

const COPY = {
  reservoirs: {
    title: 'Feed reservoirs',
    body: 'Two liquid inputs start the autonomous wet lane.',
    bullets: ['Independent inputs', 'Fast swap', 'Blue reservoir hardware'],
    badge: 'Inlet',
  },
  pumps: {
    title: 'Metering pumps',
    body: 'Flow is driven before it reaches the chip.',
    bullets: ['Peristaltic control', 'Stable dosing', 'Software setpoint'],
    badge: 'Flow',
  },
  valves: {
    title: 'Check valves',
    body: 'One-way routing protects the line.',
    bullets: ['No backflow', 'Route switch', 'Pressure guard'],
    badge: 'Guard',
  },
  chip: {
    title: 'Microfluidic chip',
    body: 'The core where droplets mix, split, and react.',
    bullets: ['Droplet cutting', 'Reaction chamber', 'Synthesis lane'],
    badge: 'Core',
  },
  analytics: {
    title: 'Analytics stack',
    body: 'Electrochemical and optical measurement.',
    bullets: ['EIS / CV / DPV', 'EIT', 'UV-Vis / Raman'],
    badge: 'Sense',
  },
  ai: {
    title: 'AI orchestrator',
    body: 'The loop closes with QC, reporting, and decisions.',
    bullets: ['Watch live', 'Normalize', 'Publish'],
    badge: 'Loop',
  },
} as const;

const ORDER = NODES.map((node) => node.id) as NodeId[];

export default function DarklabPhysicalArtifact() {
  const [activeNode, setActiveNode] = useState<NodeId>('chip');
  const detail = useMemo(() => COPY[activeNode], [activeNode]);

  return (
    <div className="space-y-5">
      <div className="rounded-[1.8rem] border border-white/10 bg-[#0a0f19] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-300">Darklab physical loop</div>
            <div className="mt-2 text-sm text-white/55">Reservoirs to AI, one autonomous run.</div>
          </div>
          <div className="rounded-full border border-cyan-300/15 bg-cyan-300/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-300">
            Live schematic
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-6">
          {NODES.map((node, index) => {
            const Icon = node.icon;
            const isActive = node.id === activeNode;

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveNode(node.id)}
                className={cn(
                  'group relative overflow-hidden rounded-[1.45rem] border px-4 py-4 text-left transition-all duration-200',
                  `bg-gradient-to-b ${node.surface}`,
                  isActive ? 'border-cyan-300 shadow-[0_0_0_1px_rgba(103,232,249,0.25),0_12px_24px_rgba(0,0,0,0.22)] scale-[1.01]' : 'border-white/10 hover:border-white/20 hover:-translate-y-0.5',
                  node.id === 'chip' ? 'min-h-[188px]' : 'min-h-[170px]',
                )}
              >
                <div className="absolute inset-x-0 top-0 h-1" style={{ background: node.accent }} />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/35">{node.step}</div>
                    <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.24em] text-white/65">{node.label}</div>
                  </div>
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 transition-transform group-hover:scale-105',
                      isActive ? 'text-cyan-300' : 'text-white/70',
                    )}
                  >
                    <Icon size={16} />
                  </div>
                </div>

                <div className={cn('mt-8 text-sm font-semibold leading-tight text-white', node.id === 'chip' && 'text-lg')}>
                  {node.caption}
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <div className={cn('h-2.5 w-2.5 rounded-full', isActive ? 'bg-cyan-300' : 'bg-white/30')} />
                  <div className="text-[10px] uppercase tracking-[0.24em] text-white/45">
                    {index === 0 ? 'Start' : index === NODES.length - 1 ? 'Close loop' : 'Step'}
                  </div>
                </div>

                {node.id === 'chip' && (
                  <div className="mt-6 rounded-2xl border border-cyan-300/15 bg-white/5 p-3">
                    <div className="flex items-center justify-between">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span key={i} className="h-4 w-4 rounded-full bg-[#000]/75" />
                      ))}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">
            {detail.badge}
          </div>
          <h3 className="mt-4 text-2xl font-bold">{detail.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/62">{detail.body}</p>

          <div className="mt-5 grid grid-cols-1 gap-2 md:grid-cols-3">
            {detail.bullets.map((bullet) => (
              <div key={bullet} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/80">
                <Activity size={14} className="text-cyan-300" />
                {bullet}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
          <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Process order</div>
          <div className="space-y-2">
            {ORDER.map((id) => {
              const node = NODES.find((item) => item.id === id)!;
              const Icon = node.icon;
              const active = id === activeNode;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveNode(id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors',
                    active ? 'border-cyan-300/60 bg-cyan-300/10' : 'border-white/10 bg-white/[0.04] hover:border-white/20',
                  )}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5">
                    <Icon size={14} className={active ? 'text-cyan-300' : 'text-white/55'} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-[0.22em] text-white/40">{node.step}</div>
                    <div className="truncate text-sm font-semibold">{node.label}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
