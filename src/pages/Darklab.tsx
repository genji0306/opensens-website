import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  AlertTriangle,
  Beaker,
  ChevronRight,
  Cpu,
  Droplets,
  FlaskConical,
  Gauge,
  Microscope,
  Play,
  ShieldAlert,
  Sparkles,
  ThermometerSun,
  Waves,
  Workflow,
} from 'lucide-react';
import SEOHead from '../components/SEOHead';

type StageKey = 'wet' | 'synthesis' | 'analytics' | 'report';

const FLOW = [
  {
    key: 'wet' as StageKey,
    label: 'Wet Process',
    subtitle: 'Peristaltic pump, mixing, droplet cutting',
    status: 'live',
    color: '#06b6d4',
    icon: Droplets,
    summary:
      'Liquid handling starts here. Pumps meter reagents, the mixer homogenizes the stream, and the droplet cutter turns the feed into repeatable reaction units.',
    bullets: ['Peristaltic pump speed control', 'Inline mixing and residence time tuning', 'Droplet cutting for repeatable micro-reactors'],
  },
  {
    key: 'synthesis' as StageKey,
    label: 'Synthesis',
    subtitle: 'Electroplating and laser forming',
    status: 'active',
    color: '#f59e0b',
    icon: Beaker,
    summary:
      'The generated droplets enter synthesis fixtures where plating, pulsed deposition, and laser forming create the physical samples we want to validate.',
    bullets: ['Electroplating / electrodeposition', 'Laser forming and thermal shaping', 'Closed-loop formation quality checks'],
  },
  {
    key: 'analytics' as StageKey,
    label: 'Analytics',
    subtitle: 'EIS, CV, DPV, EIT, UV-Vis, Raman',
    status: 'live',
    color: '#8b5cf6',
    icon: Microscope,
    summary:
      'Each specimen is interrogated by electrochemical and optical techniques to turn a physical sample into structured evidence.',
    bullets: ['EIS, CV, and DPV electrochemistry', 'EIT imaging for impedance maps', 'UV-Vis and Raman for optical / structural signatures'],
  },
  {
    key: 'report' as StageKey,
    label: 'Data + Report',
    subtitle: 'AI orchestrator and audit trail',
    status: 'finalizing',
    color: '#22c55e',
    icon: Cpu,
    summary:
      'The orchestrator normalizes all measurements, compares them against the protocol, and emits the run record, report, and next-step recommendation.',
    bullets: ['Data normalization and QC', 'Auto-generated run report', 'Next-step proposal and knowledge capture'],
  },
];

const INSTRUMENTS = [
  {
    name: 'Peristaltic Pumps',
    tag: 'wet',
    icon: Waves,
    description: 'Meter flow precisely and keep the wet lane stable across runs.',
  },
  {
    name: 'Micro Mixer',
    tag: 'wet',
    icon: Workflow,
    description: 'Homogenize reagent streams before droplet segmentation.',
  },
  {
    name: 'Droplet Cutter',
    tag: 'wet',
    icon: Droplets,
    description: 'Creates repeatable micro-reactors for downstream synthesis.',
  },
  {
    name: 'Electroplating Cell',
    tag: 'synthesis',
    icon: Beaker,
    description: 'Deposits the target material under governed current / voltage profiles.',
  },
  {
    name: 'Laser Former',
    tag: 'synthesis',
    icon: Sparkles,
    description: 'Shapes, anneals, or densifies the sample without manual intervention.',
  },
  {
    name: 'EIS / CV / DPV',
    tag: 'analytics',
    icon: Activity,
    description: 'Electrochemical readouts for impedance, kinetics, and redox behavior.',
  },
  {
    name: 'EIT Scanner',
    tag: 'analytics',
    icon: Gauge,
    description: 'Impedance tomography to inspect the sample or process signature.',
  },
  {
    name: 'UV-Vis / Raman',
    tag: 'analytics',
    icon: ThermometerSun,
    description: 'Optical evidence for structure, band response, and chemistry.',
  },
  {
    name: 'AI Orchestrator',
    tag: 'report',
    icon: Cpu,
    description: 'Combines results, writes the report, and selects the next move.',
  },
];

const RUN_STEPS = [
  { id: '01', title: 'Plan', detail: 'Select protocol, safety envelope, and sample target.', output: 'Research intent package' },
  { id: '02', title: 'Wet', detail: 'Pump, mix, and cut droplets into deterministic reaction units.', output: 'Flow telemetry + droplets' },
  { id: '03', title: 'Form', detail: 'Plate or laser-form the sample under controlled conditions.', output: 'Candidate material' },
  { id: '04', title: 'Measure', detail: 'Capture electrochemical and optical evidence in the same run.', output: 'EIS / CV / DPV / UV-Vis / Raman' },
  { id: '05', title: 'Decide', detail: 'Normalize the evidence and generate the report plus next-step proposal.', output: 'Run record + action plan' },
];

const SAFETY = [
  { title: 'Interlocks', detail: 'Emergency stop, dry-run validation, and temperature guards.' },
  { title: 'Provenance', detail: 'Every sample maps to a run record and a protocol version.' },
  { title: 'Observability', detail: 'Live telemetry for flow, current, optical feedback, and state transitions.' },
  { title: 'Audit', detail: 'Operator approvals, log export, and post-run review are mandatory.' },
];

const TELEMETRY = [
  { label: 'Active lanes', value: '4' },
  { label: 'Measurement families', value: '6' },
  { label: 'Run latency', value: '< 2 min' },
  { label: 'Report format', value: 'Auto-generated' },
];

const FOOTAGE = [
  {
    src: '/media/videos/darklab-autochemistry.mp4',
    title: 'Autonomous wet-lab execution',
    desc: 'A polished demo reel of the wet process, synthesis fixtures, and AI-guided execution loop.',
  },
  {
    src: '/media/videos/darklab-lab-footage.mov',
    title: 'Raw lab footage',
    desc: 'Long-form capture from the physical Darklab environment for engineering and operations review.',
  },
];

export default function Darklab() {
  const [activeStage, setActiveStage] = useState<StageKey>('wet');
  const [activeFootage, setActiveFootage] = useState(0);

  const selectedStage = useMemo(() => FLOW.find((stage) => stage.key === activeStage) ?? FLOW[0], [activeStage]);
  const StageDetailIcon = selectedStage.icon;
  const selectedFootage = FOOTAGE[activeFootage];

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#040813] text-white">
      <SEOHead
        title="Darklab"
        description="Real-time autonomous wet-electrochemical laboratory demo: wet process, synthesis, analytics, and AI orchestration."
        path="/darklab"
      />

      <section className="relative overflow-hidden pt-32 pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.18),transparent_35%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.16),transparent_30%),linear-gradient(180deg,rgba(4,8,19,0.98),rgba(4,8,19,0.96))]" />
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:42px_42px]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-cyan-300 transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Home
          </Link>

          <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-bold uppercase tracking-[0.25em] mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-60 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
                </span>
                Physical Lab Demo
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold leading-[1.02] mb-6">
                Real-Time Autonomous
                <span className="block text-cyan-300">Wet-Electrochemical Lab</span>
              </h1>

              <p className="text-lg lg:text-xl text-white/65 leading-relaxed max-w-2xl mb-8">
                Darklab is not a generic dashboard. It is the live demo surface for the physical lab loop:
                wet process, synthesis, analytics, and AI orchestration. The system turns liquid handling and
                measurement into one auditable campaign.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Link
                  to="/darklab/challenge"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white text-[#040813] font-semibold hover:bg-cyan-300 transition-colors"
                >
                  Analyze a Run <ArrowRight size={18} />
                </Link>
                <a
                  href="#footage"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border border-white/15 text-white/80 hover:text-white hover:border-cyan-300/40 transition-colors"
                >
                  <Play size={18} /> Watch Footage
                </a>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {TELEMETRY.map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-white/45 mb-2">{metric.label}</div>
                    <div className="text-xl font-bold text-cyan-300">{metric.value}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="relative"
            >
              <div className="rounded-[2rem] border border-white/10 bg-[#071120]/90 overflow-hidden shadow-2xl shadow-cyan-500/10">
                <div className="p-5 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.24em] text-cyan-300 mb-1">Live Run Status</div>
                    <div className="text-lg font-semibold">{selectedStage.label}</div>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-emerald-400/10 text-emerald-300 text-xs font-semibold uppercase tracking-[0.2em]">
                    {selectedStage.status}
                  </div>
                </div>

                <div className="p-5">
                  <video
                    key={selectedFootage.src}
                    className="w-full h-[280px] lg:h-[340px] object-cover rounded-2xl border border-white/10 bg-black"
                    src={selectedFootage.src}
                    controls
                    playsInline
                    preload="metadata"
                    poster="/media/images/rtap_dashboard.png"
                  />
                </div>

                <div className="px-5 pb-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {FLOW.map((stage) => {
                      const StageIcon = stage.icon;
                      const isActive = stage.key === activeStage;
                      return (
                        <button
                          key={stage.key}
                          onClick={() => setActiveStage(stage.key)}
                          className={`text-left rounded-2xl border p-4 transition-all duration-200 ${
                            isActive
                              ? 'border-cyan-300/60 bg-cyan-300/10 shadow-lg shadow-cyan-500/10'
                              : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: `${stage.color}22`, color: stage.color }}>
                              <StageIcon size={18} />
                            </span>
                            <div>
                              <div className="font-semibold">{stage.label}</div>
                              <div className="text-xs text-white/45">{stage.subtitle}</div>
                            </div>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: isActive ? '100%' : '48%', backgroundColor: stage.color }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#071120] border-y border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1.25fr] gap-10 items-start">
            <div>
              <div className="inline-flex items-center gap-2 text-cyan-300 text-xs uppercase tracking-[0.24em] font-semibold mb-4">
                <Workflow size={14} /> Lab Loop
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">One loop, four stages, auditable outputs</h2>
              <p className="text-white/62 leading-relaxed mb-6">
                The page is structured around the actual physical workflow: liquid handling, sample formation, measurement, and report generation.
                That matches the Darklab roadmap: intent, execution, reflection, and publication.
              </p>
              <div className="flex items-center gap-3 text-sm text-white/45">
                <ShieldAlert size={16} className="text-amber-300" />
                Safety and provenance are part of the interface, not hidden in the backend.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FLOW.map((stage, index) => {
                const StageIcon = stage.icon;
                return (
                  <motion.div
                    key={stage.key}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: `${stage.color}18`, color: stage.color }}>
                          <StageIcon size={20} />
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.24em] text-white/40 mb-1">{stage.label}</div>
                          <div className="text-lg font-semibold">{stage.subtitle}</div>
                        </div>
                      </div>
                      <div className="text-xs uppercase tracking-[0.2em]" style={{ color: stage.color }}>
                        {stage.status}
                      </div>
                    </div>
                    <p className="text-sm text-white/65 leading-relaxed mb-4">{stage.summary}</p>
                    <ul className="space-y-2">
                      {stage.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2 text-sm text-white/55">
                          <div className="mt-1.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: stage.color }} />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#040813]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-cyan-300 text-xs uppercase tracking-[0.24em] font-semibold mb-4">
                <Microscope size={14} /> Instrumentation
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold">Wet, synth, and analytics hardware</h2>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-white/45">
              <Activity size={16} className="text-emerald-300" />
              Real-time state transitions and data capture
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {INSTRUMENTS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 hover:border-cyan-300/30 hover:bg-cyan-300/[0.05] transition-all"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-300">
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.24em] text-white/40 mb-1">{item.tag}</div>
                      <div className="text-lg font-semibold">{item.name}</div>
                    </div>
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#071120] border-y border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.95fr] gap-10 items-start">
            <div>
              <div className="inline-flex items-center gap-2 text-cyan-300 text-xs uppercase tracking-[0.24em] font-semibold mb-4">
                <Cpu size={14} /> Orchestrator
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">AI orchestrator turns measurements into next steps</h2>
              <p className="text-white/62 leading-relaxed mb-8 max-w-2xl">
                The Darklab orchestrator collects flow telemetry, synthesis notes, electrochemical traces, and optical signatures,
                then emits a structured report with the next recommended action. That makes the lab a campaign machine, not just a collection of instruments.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {RUN_STEPS.map((step, index) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.06 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-5"
                  >
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-cyan-300 text-xs font-bold uppercase tracking-[0.24em]">{step.id}</span>
                        <div className="font-semibold">{step.title}</div>
                      </div>
                      <ChevronRight size={16} className="text-white/30" />
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed mb-3">{step.detail}</p>
                    <div className="text-xs uppercase tracking-[0.18em] text-white/40">{step.output}</div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-black/30 overflow-hidden">
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.24em] text-cyan-300 mb-1">Selected Stage</div>
                  <div className="text-xl font-semibold">{selectedStage.label}</div>
                </div>
                <div className="text-sm text-white/45">{selectedStage.subtitle}</div>
              </div>

              <div className="p-5 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#040813] p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <StageDetailIcon size={18} className="text-cyan-300" />
                    <div className="font-semibold">{selectedStage.summary}</div>
                  </div>
                  <div className="space-y-2">
                    {selectedStage.bullets.map((bullet) => (
                      <div key={bullet} className="flex items-start gap-2 text-sm text-white/60">
                        <Sparkles size={14} className="mt-1 shrink-0 text-amber-300" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {SAFETY.map((item) => (
                    <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle size={14} className="text-amber-300" />
                        <div className="font-semibold">{item.title}</div>
                      </div>
                      <p className="text-sm text-white/55 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="footage" className="py-24 bg-[#040813]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-cyan-300 text-xs uppercase tracking-[0.24em] font-semibold mb-4">
                <Play size={14} /> Footage
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold">Demo footage and raw lab capture</h2>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-white/45">
              <ShieldAlert size={16} className="text-amber-300" />
              Use this to demonstrate the physical loop, not a synthetic mock
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.8fr] gap-8">
            <div className="rounded-[2rem] border border-white/10 overflow-hidden bg-black shadow-2xl shadow-cyan-500/10">
              <video
                key={selectedFootage.src}
                src={selectedFootage.src}
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                <div className="text-[10px] uppercase tracking-[0.24em] text-cyan-300 mb-2">Selected Clip</div>
                <h3 className="text-2xl font-bold mb-3">{selectedFootage.title}</h3>
                <p className="text-white/60 leading-relaxed mb-6">{selectedFootage.desc}</p>
                <div className="flex flex-wrap gap-3">
                  {FOOTAGE.map((footage, index) => (
                    <button
                      key={footage.title}
                      onClick={() => setActiveFootage(index)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                        activeFootage === index
                          ? 'bg-cyan-300 text-[#040813]'
                          : 'bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {footage.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                <div className="text-[10px] uppercase tracking-[0.24em] text-cyan-300 mb-3">What the demo proves</div>
                <div className="space-y-3 text-sm text-white/62 leading-relaxed">
                  <div className="flex gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-cyan-300 shrink-0" />
                    A wet path can be controlled in software from liquid handling to droplet generation.
                  </div>
                  <div className="flex gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-amber-300 shrink-0" />
                    Synthesis can be coupled to measurement in the same campaign.
                  </div>
                  <div className="flex gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-emerald-300 shrink-0" />
                    The lab can auto-generate evidence, a report, and a next-step recommendation.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#071120] border-t border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-cyan-300 text-xs uppercase tracking-[0.24em] font-semibold mb-4">
              <FlaskConical size={14} /> Next Step
            </div>
            <h2 className="text-3xl font-bold mb-3">Pair the physical lab page with the challenge engine</h2>
            <p className="text-white/60 max-w-2xl">
              Use this page for the real lab story and keep the challenge analysis separate. One is a physical demo,
              the other is a problem-solving aid.
            </p>
          </div>

          <Link
            to="/darklab/challenge"
            className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white text-[#040813] font-semibold hover:bg-cyan-300 transition-colors"
          >
            Open Challenge Analysis <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
