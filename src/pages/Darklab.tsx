import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Beaker,
  Cpu,
  Droplets,
  FlaskConical,
  Gauge,
  Microscope,
  ShieldAlert,
  Sparkles,
  Waves,
  Workflow,
} from 'lucide-react';
import SEOHead from '../components/SEOHead';
import DarklabStreamShell from '../components/DarklabStreamShell';

type StageKey = 'wet' | 'synthesis' | 'analytics' | 'ai';

const STAGES = [
  {
    key: 'wet' as StageKey,
    label: 'Wet',
    icon: Droplets,
    color: '#22d3ee',
    text: 'pump / mix / cut',
  },
  {
    key: 'synthesis' as StageKey,
    label: 'Synthesis',
    icon: Beaker,
    color: '#f59e0b',
    text: 'plate / form / fix',
  },
  {
    key: 'analytics' as StageKey,
    label: 'Analytics',
    icon: Microscope,
    color: '#a78bfa',
    text: 'EIS / CV / DPV / EIT / UV-Vis / Raman',
  },
  {
    key: 'ai' as StageKey,
    label: 'AI',
    icon: Cpu,
    color: '#34d399',
    text: 'normalize / report / next step',
  },
] as const;

const SIGNALS = [
  { label: 'Flow', value: 'Live', icon: Waves },
  { label: 'Sensing', value: 'Inline', icon: Gauge },
  { label: 'Control', value: 'Closed loop', icon: Workflow },
  { label: 'Report', value: 'Auto', icon: Sparkles },
];

const RUN_MAP = {
  wet: ['Peristaltic pump', 'Mixing', 'Droplet cutting'],
  synthesis: ['Electroplating', 'Laser forming', 'Fixture lock'],
  analytics: ['EIS', 'CV / DPV', 'EIT / UV-Vis / Raman'],
  ai: ['QC', 'Report', 'Next action'],
} as const;

export default function Darklab() {
  const [activeStage, setActiveStage] = useState<StageKey>('wet');
  const selectedStage = useMemo(() => STAGES.find((stage) => stage.key === activeStage) ?? STAGES[0], [activeStage]);
  const StageIcon = selectedStage.icon;
  const runItems = RUN_MAP[activeStage];

  return (
    <div className="flex min-h-screen flex-col bg-[#040813] text-white">
      <SEOHead
        title="Darklab"
        description="Autonomous wet-electrochemical laboratory demo."
        path="/darklab"
      />

      <section className="relative overflow-hidden pt-32 pb-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),transparent_35%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.16),transparent_30%),linear-gradient(180deg,rgba(4,8,19,0.98),rgba(4,8,19,0.96))]" />
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:42px_42px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-cyan-300">
            <ArrowLeft size={16} /> Back
          </Link>

          <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1.02fr_0.98fr]">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-300 animate-pulse" />
                Physical lab
              </div>
              <h1 className="mb-5 text-5xl font-bold leading-[1.02] lg:text-7xl">
                AI runs the
                <span className="block text-cyan-300">Darklab bench.</span>
              </h1>
              <p className="mb-8 max-w-2xl text-lg leading-relaxed text-white/65">
                Wet process. Synthesis. Analytics. Report. One autonomous loop.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/darklab/challenge"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 font-semibold text-[#040813] transition-colors hover:bg-cyan-300"
                >
                  Analyze run <ArrowRight size={18} />
                </Link>
                <a
                  href="#stream"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-4 font-semibold text-white/80 transition-colors hover:border-cyan-300/40 hover:text-white"
                >
                  Live stream
                </a>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                {SIGNALS.map((signal) => {
                  const Icon = signal.icon;
                  return (
                    <div key={signal.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                      <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-cyan-300">
                        <Icon size={18} />
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.24em] text-white/40">{signal.label}</div>
                      <div className="mt-1 text-lg font-semibold">{signal.value}</div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.05 }}>
              <DarklabStreamShell
                title="Darklab Live"
                subtitle="Placeholder stream shell for the real OpenSens lab feed."
                poster="/media/images/rtap_dashboard.png"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/8 bg-[#071120] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            <Workflow size={14} /> Process
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
            {STAGES.map((stage, index) => {
              const Icon = stage.icon;
              const active = stage.key === activeStage;

              return (
                <motion.button
                  key={stage.key}
                  type="button"
                  onClick={() => setActiveStage(stage.key)}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className={`rounded-3xl border p-5 text-left transition-all ${
                    active ? 'border-cyan-300/60 bg-cyan-300/10' : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: `${stage.color}18`, color: stage.color }}>
                      <Icon size={20} />
                    </span>
                    <div>
                      <div className="text-lg font-semibold">{stage.label}</div>
                      <div className="text-xs uppercase tracking-[0.2em] text-white/40">{stage.text}</div>
                    </div>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: active ? '100%' : '46%', backgroundColor: stage.color }} />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#040813]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
                <Microscope size={14} /> Evidence
              </div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-300">
                  <StageIcon size={20} />
                </div>
                <div>
                  <div className="text-xl font-semibold">{selectedStage.label}</div>
                  <div className="text-sm text-white/55">{selectedStage.text}</div>
                </div>
              </div>
              <div className="space-y-3">
                {runItems.map((item) => (
                  <div key={item} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm">
                    <span>{item}</span>
                    <span className="text-cyan-300">•</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Waves, title: 'Wet lane', desc: 'Pump → mix → cut' },
                { icon: Beaker, title: 'Synthesis', desc: 'Plate or form' },
                { icon: Activity, title: 'Analytics', desc: 'EIS, CV, DPV, EIT' },
                { icon: Cpu, title: 'AI report', desc: 'Normalize and decide' },
              ].map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-5"
                  >
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-300">
                      <Icon size={20} />
                    </div>
                    <div className="text-lg font-semibold">{card.title}</div>
                    <div className="mt-1 text-sm text-white/55">{card.desc}</div>
                  </motion.div>
                );
              })}
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">
                  <ShieldAlert size={14} /> Safety + traceability
                </div>
                <div className="text-sm leading-relaxed text-white/60">
                  Every run carries interlocks, run IDs, operator logs, and a report trail.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/8 bg-[#071120] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
              <FlaskConical size={14} className="mr-2 inline" />
              Darklab
            </div>
            <div className="text-2xl font-bold">Autonomous wet lab.</div>
          </div>

          <Link
            to="/darklab/challenge"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-4 font-semibold text-[#040813] transition-colors hover:bg-cyan-300"
          >
            Challenge analysis <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
