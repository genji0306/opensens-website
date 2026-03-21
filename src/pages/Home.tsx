import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Cpu, ArrowRight, Activity, Zap, Layers, Globe, Mail, Play, FlaskConical, Microscope, Beaker, Atom, Bot, Server, MessageSquare, CheckCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import SEOHead from '../components/SEOHead';
import { loadContent } from '../lib/content-store';

/* ─── Pilot Pipelines (from darklab-data.ts) ─── */
const pilots = [
  {
    id: 'biomedicine',
    title: 'Biomedicine Manufacturing',
    desc: 'Continuous synthesis and optimization of lipid/polymer nanoparticles with closed-loop AI control.',
    stages: ['Precursor Loading', 'Microfluidic Synthesis', 'Inline UV-Vis', 'OEPS Potentiostat', 'AI Optimization', 'Quality Verification'],
    metrics: [
      { label: 'Target Particle Size', value: '98 nm' },
      { label: 'Uniformity (PDI)', value: '95%' },
      { label: 'Throughput', value: '12 mL/min' },
    ],
    icon: <Beaker size={24} />,
    accent: 'emerald',
  },
  {
    id: 'hea',
    title: 'High Entropy Alloy Discovery',
    desc: 'Combinatorial synthesis and AI-driven phase mapping of multi-element alloys for next-gen materials.',
    stages: ['5-Metal Mixing', 'Droplet Library Gen', 'Laser Synthesis', 'Raman/SECM', 'AI Phase Mapping', 'Output Collection'],
    metrics: [
      { label: 'Compositions Tested', value: '96' },
      { label: 'Single-Phase Hits', value: '14' },
      { label: 'Synthesis Temp', value: '1,200 °C' },
    ],
    icon: <Atom size={24} />,
    accent: 'violet',
  },
  {
    id: 'superconductor',
    title: 'Type-II Superconductor Discovery',
    desc: 'Automated search for high-Tc superconducting phases via active learning and cryogenic screening.',
    stages: ['Microfluidic Mixing', 'Droplet Segmentation', 'Electrodeposition', 'Laser Annealing', 'Transport Screening', 'AI Phase Search'],
    metrics: [
      { label: 'Critical Temp (Tc)', value: '12.5 K' },
      { label: 'Samples Screened', value: '250' },
      { label: 'Phase Purity', value: '99%' },
    ],
    icon: <Zap size={24} />,
    accent: 'cyan',
  },
];

const pilotAccent: Record<string, { bg: string; border: string; text: string }> = {
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-500' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/30', text: 'text-violet-500' },
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-500' },
};

/* ─── R&D Projects (audience-facing metrics) ─── */
const darklabProjects = [
  {
    title: 'Agent Swarm',
    desc: 'Autonomous research orchestration — 4 AI agents run experiments, write papers, and manage budgets 24/7.',
    metric: '4 agents, 24/7',
    path: '/projects/swarm',
    accent: 'cyan',
    icon: <Bot size={20} />,
  },
  {
    title: 'DAMD',
    desc: 'Decentralized AI compute across Vietnam — site-scored for solar, connectivity, and demand.',
    metric: '6 sites across Vietnam',
    path: '/projects/damd',
    accent: 'emerald',
    icon: <Server size={20} />,
  },
  {
    title: 'Academic Explorer',
    desc: '11 AI agents discovered 2,781 room-temperature superconductor candidates with 95%+ accuracy.',
    metric: '2,781 candidates',
    path: '/projects/explorer',
    accent: 'violet',
    icon: <Atom size={20} />,
  },
  {
    title: 'Parallax',
    desc: '20 AI researchers debate across 8 academic databases to surface novel research directions.',
    metric: '20 agents, 8 databases',
    path: '/projects/parallax',
    accent: 'amber',
    icon: <MessageSquare size={20} />,
  },
];

const accentMap: Record<string, string> = {
  cyan: 'border-cyan-500/30 hover:shadow-cyan-500/10',
  emerald: 'border-emerald-500/30 hover:shadow-emerald-500/10',
  violet: 'border-violet-500/30 hover:shadow-violet-500/10',
  amber: 'border-amber-500/30 hover:shadow-amber-500/10',
};
const accentTextMap: Record<string, string> = {
  cyan: 'text-cyan-500', emerald: 'text-emerald-500', violet: 'text-violet-500', amber: 'text-amber-500',
};
const accentBgMap: Record<string, string> = {
  cyan: 'bg-cyan-500/10', emerald: 'bg-emerald-500/10', violet: 'bg-violet-500/10', amber: 'bg-amber-500/10',
};

/* ─── Hardware Platform ─── */
const hardware = [
  {
    id: 'oeps',
    title: 'OEPS Potentiostat',
    description: 'High-precision electrochemical workstation with 10nV resolution. Powers the Biomedicine and Superconductor pilot pipelines.',
    icon: <Zap className="text-brand-accent" />,
    link: '/darklab',
  },
  {
    id: 'eit',
    title: 'EIT Impedance Imaging',
    description: '16-32 channel impedance tomography. Combined with ML for real-time non-invasive imaging reconstruction.',
    icon: <Layers className="text-brand-accent" />,
    link: '/projects/parallax',
  },
  {
    id: 'velo',
    title: 'Velo Sensing Mobility',
    description: 'CAN-bus pedal-assist telemetry modules for urban mobility pilot deployments and energy monitoring.',
    icon: <Activity className="text-brand-accent" />,
    link: '/demo',
  },
  {
    id: 'noc',
    title: 'NOC Operations Platform',
    description: 'Enterprise-grade monitoring, reporting, and governance layer connecting all hardware nodes.',
    icon: <Globe className="text-brand-accent" />,
    link: '/demo',
  },
];

/* ─── Live Demos (real screenshots) ─── */
const liveDemos = [
  { title: 'Crystal Structure Discovery', desc: '3D viewer with 19 real crystal structures', image: '/media/images/rtap_dashboard.png', link: '/demos/explorer/' },
  { title: 'AI Research Debate', desc: '20 agents debating EIT-ML across 5 rounds', image: '/media/images/research-landscape.png', link: '/demos/parallax/' },
  { title: 'Material Discovery Results', desc: 'Convergence tracking, Tc distribution, radar analysis', image: '/media/images/rtap_top_candidates.png', link: '/projects/explorer' },
  { title: 'GIS Site Scoring', desc: '6 Vietnam sites scored across 7 dimensions', image: '/media/images/rtap_radar.png', link: '/demos/damd/' },
];

export default function Home() {
  const cms = useMemo(() => loadContent(), []);
  const [contactForm, setContactForm] = useState({ name: '', email: '', org: '', interest: 'Biomedicine Manufacturing Pilot', message: '', consent: false });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.consent || !contactForm.name || !contactForm.email) return;

    setFormSubmitting(true);

    // Compose mailto fallback (works without backend)
    const subject = encodeURIComponent(`[Pilot Program] ${contactForm.interest} — ${contactForm.org || 'Unknown Org'}`);
    const body = encodeURIComponent(
      `Name: ${contactForm.name}\nEmail: ${contactForm.email}\nOrganization: ${contactForm.org}\nInterest: ${contactForm.interest}\n\n${contactForm.message}`
    );

    // Open mailto link
    window.open(`mailto:pilot@opensens.io?subject=${subject}&body=${body}`, '_self');

    // Show success state after brief delay
    setTimeout(() => {
      setFormSubmitting(false);
      setFormSubmitted(true);
    }, 500);
  };

  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="OpenSens — AI-Driven Laboratory Automation"
        description="Self-driving laboratories that autonomously design, run, and publish experiments. Open-source sensing hardware + multi-agent AI."
        path="/"
      />

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative pt-32 pb-20 lg:pt-44 lg:pb-28 overflow-hidden bg-brand-text text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-cyan-900/30 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/20 border border-brand-accent/30 text-brand-accent text-xs font-bold uppercase tracking-widest mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
                </span>
                Darklab — Self-Driving Laboratory
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold leading-[1.05] mb-6">
                {cms.home.heroTitle.includes('Automation')
                  ? <>{cms.home.heroTitle.split('Automation')[0]}<span className="text-brand-accent">Automation</span>{cms.home.heroTitle.split('Automation')[1]}</>
                  : cms.home.heroTitle
                }
              </h1>
              <p className="text-xl text-white/60 leading-relaxed mb-4 max-w-xl">
                {cms.home.heroSub}
              </p>
              <p className="text-sm text-white/35 leading-relaxed mb-10 max-w-xl">
                3 pilot pipelines running. 2,781 superconductor candidates discovered. 102 crystal structures validated. All autonomous.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/darklab"
                  className="bg-brand-accent text-white px-8 py-4 rounded-full font-semibold hover:bg-brand-accent/90 transition-all hover:shadow-xl hover:shadow-brand-accent/20 hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  <Play size={20} /> {cms.home.ctaPrimary}
                </Link>
                <Link
                  to="/projects"
                  className="border border-white/20 text-white px-8 py-4 rounded-full font-semibold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                  {cms.home.ctaSecondary}
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-brand-accent/10">
                <video
                  className="w-full h-full object-cover"
                  src="/media/videos/darklab-autochemistry.mp4"
                  poster="/media/images/viz_07_architecture.png"
                  controls
                  preload="metadata"
                  playsInline
                />
              </div>
              <div className="absolute -bottom-3 -right-3 px-4 py-2 bg-brand-accent rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg">
                AutoChemistry Demo
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PROOF BAR ═══════════════ */}
      <section className="py-6 bg-white border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { value: '3', label: 'Pilot Pipelines' },
              { value: '2,781', label: 'Superconductor Candidates' },
              { value: '102', label: 'Crystal Structures' },
              { value: '24/7', label: 'Autonomous Operation' },
              { value: '4', label: 'AI Agent Clusters' },
            ].map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="text-center py-4"
              >
                <div className="text-2xl md:text-3xl font-bold font-mono text-brand-accent">{m.value}</div>
                <div className="text-[10px] text-brand-text/40 uppercase tracking-[2px] mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHAT IS OPENSENS ═══════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">What is OpenSens?</h2>
            <p className="text-3xl font-semibold leading-tight mb-8">
              We build self-driving laboratories. Our Darklab platform combines open-source sensing hardware with multi-agent AI to autonomously design, run, and publish experiments.
            </p>
            <p className="text-lg text-brand-text/60 leading-relaxed">
              OpenSens bridges the gap between research and production — modular electrochemical workstations, impedance imaging systems, and microfluidic modules, all orchestrated by AI agents that optimize in real-time. Built for manufacturability in Southeast Asia.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════ PILOT PIPELINES ═══════════════ */}
      <section className="py-24 bg-brand-bg border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Active Pilot Pipelines</h2>
              <h3 className="text-4xl font-bold">What Darklab Runs Today</h3>
            </div>
            <Link to="/darklab" className="hidden md:flex items-center gap-2 font-bold text-brand-text/60 hover:text-brand-text transition-colors">
              Run Interactive Demo <ArrowRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {pilots.map((pilot, i) => {
              const a = pilotAccent[pilot.accent];
              return (
                <motion.div
                  key={pilot.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    to="/darklab"
                    className={cn('group block p-8 bg-white rounded-3xl border border-brand-border hover:shadow-2xl transition-all duration-500 h-full', `hover:${a.border}`)}
                  >
                    <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mb-6', a.bg, a.text)}>
                      {pilot.icon}
                    </div>
                    <h4 className="text-xl font-bold mb-2">{pilot.title}</h4>
                    <p className="text-sm text-brand-text/60 leading-relaxed mb-6">{pilot.desc}</p>

                    {/* Pipeline stages */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {pilot.stages.map((stage, j) => (
                        <span key={j} className="px-2 py-0.5 rounded bg-brand-bg border border-brand-border text-[10px] font-medium text-brand-text/50">
                          {stage}
                        </span>
                      ))}
                    </div>

                    {/* Target metrics */}
                    <div className="space-y-2 pt-4 border-t border-brand-border">
                      {pilot.metrics.map((m) => (
                        <div key={m.label} className="flex justify-between text-xs">
                          <span className="text-brand-text/40">{m.label}</span>
                          <span className={cn('font-mono font-bold', a.text)}>{m.value}</span>
                        </div>
                      ))}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ R&D PROJECTS ═══════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">R&D Portfolio</h2>
              <h3 className="text-4xl font-bold">Research Projects</h3>
            </div>
            <Link to="/projects" className="hidden md:flex items-center gap-2 font-bold text-brand-text/60 hover:text-brand-text transition-colors">
              View All <ArrowRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {darklabProjects.map((project, i) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={project.path}
                  className={cn(
                    'group block p-6 rounded-2xl border border-brand-border hover:shadow-2xl transition-all duration-500 h-full',
                    accentMap[project.accent]
                  )}
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', accentBgMap[project.accent], accentTextMap[project.accent])}>
                    {project.icon}
                  </div>
                  <h4 className="text-lg font-bold mb-2">{project.title}</h4>
                  <p className="text-sm text-brand-text/60 mb-4 leading-relaxed">{project.desc}</p>
                  <div className={cn('text-sm font-mono font-bold mb-4', accentTextMap[project.accent])}>
                    {project.metric}
                  </div>
                  <span className={cn('inline-flex items-center gap-1 text-xs font-bold group-hover:gap-2 transition-all', accentTextMap[project.accent])}>
                    Explore <ChevronRight size={14} />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ HARDWARE PLATFORM ═══════════════ */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Hardware Platform</h2>
            <h3 className="text-4xl font-bold mb-4">Modular Sensing Instruments</h3>
            <p className="text-brand-text/60">Open-source hardware nodes that plug into Darklab pipelines. Each module handles a specific measurement domain — combine them for your application.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {hardware.map((hw, i) => (
              <motion.div
                key={hw.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-8 glass-panel rounded-3xl hover:shadow-2xl hover:shadow-brand-accent/5 transition-all duration-500 border-brand-border hover:border-brand-accent/30"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-bg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {hw.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3">{hw.title}</h3>
                <p className="text-brand-text/60 mb-6 leading-relaxed">{hw.description}</p>
                <Link to={hw.link} className="inline-flex items-center gap-2 text-sm font-bold text-brand-accent hover:gap-3 transition-all">
                  See in action <ChevronRight size={16} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ LIVE DEMOS (real screenshots) ═══════════════ */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Try It Now</h2>
              <h3 className="text-4xl font-bold">Live Interactive Demos</h3>
            </div>
            <Link to="/projects" className="hidden md:flex items-center gap-2 font-bold text-brand-text/60 hover:text-brand-text transition-colors">
              All Projects <ArrowRight size={20} />
            </Link>
          </div>
        </div>

        <div className="flex gap-6 px-4 sm:px-6 lg:px-8 overflow-x-auto pb-8" style={{ scrollbarWidth: 'none' }}>
          {liveDemos.map((demo, i) => (
            <a
              key={i}
              href={demo.link}
              target={demo.link.startsWith('/demos') ? '_blank' : undefined}
              rel={demo.link.startsWith('/demos') ? 'noopener noreferrer' : undefined}
              className="min-w-[300px] md:min-w-[380px] group relative aspect-[4/3] rounded-3xl overflow-hidden shadow-lg"
            >
              <img
                src={demo.image}
                alt={demo.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
              <div className="absolute bottom-0 left-0 p-8">
                <h4 className="text-xl font-bold text-white mb-1">{demo.title}</h4>
                <p className="text-white/50 text-sm mb-2">{demo.desc}</p>
                <span className="text-brand-accent text-sm font-bold flex items-center gap-2">
                  {demo.link.startsWith('/demos') ? 'Open Demo' : 'View Project'} <ChevronRight size={16} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ═══════════════ RESEARCH HIGHLIGHTS ═══════════════ */}
      <section className="py-20 bg-brand-text text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-8 text-center">Discovery Results</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { src: '/media/images/rtap_convergence.png', label: 'Convergence Tracking' },
              { src: '/media/images/rtap_tc_violin.png', label: 'Tc Distribution' },
              { src: '/media/images/rtap_stability_tradeoff.png', label: 'Stability Trade-off' },
              { src: '/media/images/rtap_mechanism_overview.png', label: 'Mechanism Overview' },
            ].map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to="/projects/explorer" className="group block">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 mb-3">
                    <img src={img.src} alt={img.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  </div>
                  <span className="text-xs text-white/40 font-medium">{img.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHO IT'S FOR ═══════════════ */}
      <section className="py-24 bg-brand-bg border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Who it's for</h2>
              <h3 className="text-4xl font-bold mb-8">Built for Teams That Move Fast</h3>
              <div className="space-y-6">
                {[
                  { title: 'Research Labs', desc: 'Run the Biomedicine pilot — AI optimizes nanoparticle synthesis targeting 98nm size with 95% uniformity, 24/7.' },
                  { title: 'Materials Discovery', desc: 'Screen 96 alloy compositions in a single run. AI identifies single-phase hits and guides the next batch.' },
                  { title: 'Pharma & Biotech', desc: 'Closed-loop manufacturing with inline UV-Vis and electrochemical QC. Every batch characterized, every anomaly flagged.' },
                  { title: 'University Spin-outs', desc: 'Open hardware + open agents. Build your own pilot on accessible components designed for SE Asia manufacturing.' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-accent mt-2.5 shrink-0" />
                    <div>
                      <h4 className="font-bold mb-1">{item.title}</h4>
                      <p className="text-sm text-brand-text/60 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-10 rounded-3xl border border-brand-border shadow-sm">
              <h3 className="text-2xl font-bold mb-8">What You Can Do</h3>
              <ul className="space-y-4">
                {[
                  'Run autonomous nanoparticle synthesis overnight',
                  'Screen 250+ superconductor candidates per campaign',
                  'Map alloy phase diagrams with 96-well combinatorial libraries',
                  'Monitor experiments remotely via agent dashboards',
                  'Publish AI-drafted papers from experimental results',
                  'Deploy edge compute for inference on Apple Silicon',
                ].map((useCase, i) => (
                  <li key={i} className="flex items-center gap-3 text-brand-text/70">
                    <div className="w-5 h-5 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent shrink-0">
                      <ChevronRight size={12} />
                    </div>
                    {useCase}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CONTACT / PILOT PROGRAM ═══════════════ */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto glass-panel rounded-[2rem] overflow-hidden border-brand-border shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-12 bg-brand-text text-white">
                <h2 className="text-3xl font-bold mb-6">Join the Darklab Pilot Program</h2>
                <p className="text-white/60 mb-8 leading-relaxed">
                  We're onboarding research teams for our first 3 pilot pipelines. Apply to run autonomous experiments on our hardware — or bring your own.
                </p>
                <div className="space-y-4 mb-8">
                  {[
                    'Access to Biomedicine, Alloy, or Superconductor pipeline',
                    'Modular hardware shipped to your lab',
                    'AI agent orchestration included',
                    'Results published under your name',
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-white/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-accent shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <Mail size={20} />
                    </div>
                    <span>pilot@opensens.io</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <Globe size={20} />
                    </div>
                    <span>opensens.io</span>
                  </div>
                </div>
              </div>
              <div className="p-12">
                {formSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-12"
                  >
                    <div className="w-16 h-16 bg-brand-accent/10 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle size={32} className="text-brand-accent" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Application Sent</h3>
                    <p className="text-sm text-brand-text/60 mb-6 max-w-xs">
                      Your email client should have opened with a pre-filled message. We'll follow up within 48 hours.
                    </p>
                    <button
                      onClick={() => { setFormSubmitted(false); setContactForm({ name: '', email: '', org: '', interest: 'Biomedicine Manufacturing Pilot', message: '', consent: false }); }}
                      className="text-sm font-bold text-brand-accent hover:underline"
                    >
                      Submit another application
                    </button>
                  </motion.div>
                ) : (
                  <form className="space-y-5" onSubmit={handleContactSubmit}>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Name</label>
                        <input type="text" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="Dr. Jane Smith" required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">Email</label>
                        <input type="email" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="jane@university.edu" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-60">Organization</label>
                      <input type="text" value={contactForm.org} onChange={e => setContactForm({...contactForm, org: e.target.value})} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="University / Company / Lab" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-60">Pilot Interest</label>
                      <select value={contactForm.interest} onChange={e => setContactForm({...contactForm, interest: e.target.value})} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors appearance-none">
                        <option>Biomedicine Manufacturing Pilot</option>
                        <option>High Entropy Alloy Discovery Pilot</option>
                        <option>Superconductor Screening Pilot</option>
                        <option>Custom Pipeline — Bring Your Own Hardware</option>
                        <option>Partnership / Investment Inquiry</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-60">Tell us about your research</label>
                      <textarea value={contactForm.message} onChange={e => setContactForm({...contactForm, message: e.target.value})} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors min-h-[80px]" placeholder="What are you working on? What would autonomous experiments change for you?" />
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" id="consent" checked={contactForm.consent} onChange={e => setContactForm({...contactForm, consent: e.target.checked})} className="w-4 h-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent" />
                      <label htmlFor="consent" className="text-xs text-brand-text/60">I agree to be contacted about the Darklab Pilot Program.</label>
                    </div>
                    <button
                      type="submit"
                      disabled={!contactForm.consent || !contactForm.name || !contactForm.email || formSubmitting}
                      className={cn(
                        "w-full py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2",
                        contactForm.consent && contactForm.name && contactForm.email
                          ? "bg-brand-accent text-white hover:bg-brand-accent/90 shadow-brand-accent/20"
                          : "bg-brand-border text-brand-text/40 cursor-not-allowed shadow-none"
                      )}
                    >
                      {formSubmitting ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><Send size={18} /> Apply for Pilot Program</>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
