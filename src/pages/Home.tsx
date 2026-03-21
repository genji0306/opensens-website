import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Cpu, LineChart, Database, ArrowRight, Activity, Zap, Layers, Globe, Mail, Play, Pause } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import SEOHead from '../components/SEOHead';

const pillars = [
  {
    id: 'oeps',
    title: 'OEPS (Potentiostat)',
    description: 'Core electrochemical techniques, real-time control and plotting.',
    icon: <Zap className="text-brand-accent" />,
    link: '/demo'
  },
  {
    id: 'eit',
    title: 'EIT (Impedance Imaging)',
    description: 'Multi-electrode impedance acquisition enabling imaging workflows.',
    icon: <Layers className="text-brand-accent" />,
    link: '/demo'
  },
  {
    id: 'velo',
    title: 'Velo (Sensing Mobility)',
    description: 'Pedal-assist sensing modules and telemetry for pilot deployments.',
    icon: <Activity className="text-brand-accent" />,
    link: '/demo'
  },
  {
    id: 'noc',
    title: 'NOC Platform',
    description: 'Monitoring, reporting, and operational insight layer.',
    icon: <Globe className="text-brand-accent" />,
    link: '/demo'
  }
];

const featuredDemos = [
  { title: 'OpenSens Velo C2X', image: 'https://picsum.photos/seed/velo-h/600/400' },
  { title: 'OpenSens EIT', image: 'https://picsum.photos/seed/eit-h/600/400' },
  { title: 'OpenSens OEPS', image: 'https://picsum.photos/seed/oeps-h/600/400' },
  { title: 'OpenSens NOC', image: 'https://picsum.photos/seed/noc-h/600/400' }
];

const darklabProjects = [
  {
    title: 'Agent Swarm',
    desc: 'Multi-agent research orchestration on a 4-device Mac mini cluster.',
    metric: '361 tests',
    path: '/projects/swarm',
    accent: 'cyan',
  },
  {
    title: 'DAMD',
    desc: 'Decentralized AI micro datacenter for Apple Silicon inference.',
    metric: '5 services',
    path: '/projects/damd',
    accent: 'emerald',
  },
  {
    title: 'Academic Explorer',
    desc: 'Multi-agent material discovery — 2,781 superconductor candidates.',
    metric: '0.9577 score',
    path: '/projects/explorer',
    accent: 'violet',
  },
  {
    title: 'Parallax',
    desc: '20 AI agents debate to surface novel research ideas.',
    metric: '8 sources',
    path: '/projects/parallax',
    accent: 'amber',
  },
];

const accentMap: Record<string, string> = {
  cyan: 'border-cyan-500/30 hover:shadow-cyan-500/10',
  emerald: 'border-emerald-500/30 hover:shadow-emerald-500/10',
  violet: 'border-violet-500/30 hover:shadow-violet-500/10',
  amber: 'border-amber-500/30 hover:shadow-amber-500/10',
};

const accentTextMap: Record<string, string> = {
  cyan: 'text-cyan-500',
  emerald: 'text-emerald-500',
  violet: 'text-violet-500',
  amber: 'text-amber-500',
};

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="OpenSens"
        description="Advanced Sensing Platform for Physical AI. Modular hardware integrated with real-time analytics for research and industry."
        path="/"
      />
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-widest mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
                </span>
                OpenSens — Advanced Sensing Platform for Physical AI
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] mb-6">
                Modular Sensing Hardware <span className="text-brand-accent">Integrated</span> with AI Analytics
              </h1>
              <p className="text-xl text-brand-text/60 leading-relaxed mb-10 max-w-xl">
                We develop electrochemical instrumentation, multi-electrode impedance imaging systems (EIT/EIS), and sensing-enabled mobility modules—connected to a data platform for analysis, reporting, and automation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/demo"
                  className="bg-brand-text text-white px-8 py-4 rounded-full font-semibold hover:bg-brand-text/90 transition-all hover:shadow-xl hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  Explore Demo Projects
                  <ArrowRight size={20} />
                </Link>
                <Link
                  to="/mall"
                  className="bg-white border border-brand-border text-brand-text px-8 py-4 rounded-full font-semibold hover:bg-brand-bg transition-all hover:shadow-lg flex items-center justify-center gap-2"
                >
                  See Hardware Catalog
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap gap-4">
                {[
                  { icon: <Cpu size={16} />, text: 'Modular hardware (OEPS, EIT, sensing kits)' },
                  { icon: <LineChart size={16} />, text: 'Real-time acquisition + visualization' },
                  { icon: <Database size={16} />, text: 'AI-supported interpretation + workflows' }
                ].map((chip, i) => (
                  <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-brand-border text-xs font-medium text-brand-text/70 shadow-sm">
                    {chip.icon}
                    {chip.text}
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative aspect-square max-w-lg mx-auto">
                {/* Abstract System Diagram */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full border-2 border-dashed border-brand-border rounded-full animate-[spin_60s_linear_infinite]" />
                  <div className="absolute w-3/4 h-3/4 border-2 border-dashed border-brand-border rounded-full animate-[spin_40s_linear_infinite_reverse]" />
                </div>
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-8 relative">
                    {[
                      { label: 'Sensors', icon: <Activity />, pos: 'top-0 left-0' },
                      { label: 'Edge Device', icon: <Cpu />, pos: 'top-0 right-0' },
                      { label: 'Cloud', icon: <Globe />, pos: 'bottom-0 left-0' },
                      { label: 'Insights', icon: <Database />, pos: 'bottom-0 right-0' }
                    ].map((node, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.1 }}
                        className="w-24 h-24 glass-panel rounded-2xl flex flex-col items-center justify-center gap-2 p-4 shadow-xl border-brand-accent/20"
                      >
                        <div className="text-brand-accent">{node.icon}</div>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{node.label}</span>
                      </motion.div>
                    ))}
                    
                    {/* Animated Lines */}
                    <svg className="absolute inset-0 w-full h-full -z-10 pointer-events-none" viewBox="0 0 200 200">
                      <motion.path
                        d="M 50 50 L 150 50 L 150 150 L 50 150 Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        className="text-brand-accent/30"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 4, repeat: Infinity }}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">What is OpenSens?</h2>
            <p className="text-3xl font-semibold leading-tight mb-8">
              OpenSens is an Open Innovation Studio focusing on future sensing and energy efficiency. We combine modular hardware with advanced analytics to bridge the gap between research-to-market deployment.
            </p>
            <p className="text-lg text-brand-text/60 leading-relaxed">
              Our platform enables researchers and engineers to rapidly prototype, validate, and deploy sensing solutions across diverse fields—from electrochemical characterization to urban mobility telemetry. By integrating high-fidelity acquisition with AI-supported interpretation, we provide the full stack needed for the next generation of physical AI.
            </p>
          </div>
        </div>
      </section>

      {/* Darklab Video Showcase */}
      <section className="py-24 bg-brand-text text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/20 border border-brand-accent/30 text-brand-accent text-xs font-bold uppercase tracking-widest mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
                </span>
                Darklab — Self-Driving Laboratory
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
                Meet <span className="text-brand-accent">Darklab</span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-6">
                Darklab is a distributed AI-driven laboratory automation platform — a 4-device Mac mini cluster running autonomous agents for literature research, experimental design, simulation, and scientific report generation.
              </p>
              <p className="text-white/40 text-sm leading-relaxed mb-8">
                Powered by Claude OPUS, Gemini, GPT-4o, and Perplexity — governed by Paperclip AI with budget controls and approval gates. From hypothesis to publication, fully autonomous.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/darklab"
                  className="bg-brand-accent text-white px-8 py-4 rounded-full font-semibold hover:bg-brand-accent/90 transition-all hover:shadow-xl flex items-center justify-center gap-2"
                >
                  Explore Darklab <ArrowRight size={20} />
                </Link>
                <Link
                  to="/projects"
                  className="border border-white/20 text-white px-8 py-4 rounded-full font-semibold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                  View All Projects
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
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
              <div className="absolute -bottom-4 -right-4 px-4 py-2 bg-brand-accent rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg">
                AutoChemistry Demo
              </div>
            </motion.div>
          </div>

          {/* Research Highlights Strip */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { src: '/media/images/rtap_convergence.png', label: 'Convergence Tracking' },
              { src: '/media/images/rtap_top_candidates.png', label: 'Top Candidates' },
              { src: '/media/images/rtap_radar.png', label: 'Multi-Dim Analysis' },
              { src: '/media/images/rtap_dashboard.png', label: 'RTAP Dashboard' },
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
                    <img
                      src={img.src}
                      alt={img.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <span className="text-xs text-white/40 font-medium">{img.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Darklab Projects Grid */}
      <section className="py-24 bg-white border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">R&D Portfolio</h2>
              <h3 className="text-4xl font-bold">Darklab Research Projects</h3>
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

      {/* Pillars Section */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {pillars.map((pillar, i) => (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-8 glass-panel rounded-3xl hover:shadow-2xl hover:shadow-brand-accent/5 transition-all duration-500 border-brand-border hover:border-brand-accent/30"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-bg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {pillar.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3">{pillar.title}</h3>
                <p className="text-brand-text/60 mb-6 leading-relaxed">{pillar.description}</p>
                <Link to={pillar.link} className="inline-flex items-center gap-2 text-sm font-bold text-brand-accent hover:gap-3 transition-all">
                  Learn more <ChevronRight size={16} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Demos */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Featured Projects</h2>
              <h3 className="text-4xl font-bold">Reference Implementations</h3>
            </div>
            <Link to="/demo" className="hidden md:flex items-center gap-2 font-bold text-brand-text/60 hover:text-brand-text transition-colors">
              View All Projects <ArrowRight size={20} />
            </Link>
          </div>
        </div>
        
        <div className="flex gap-6 px-4 sm:px-6 lg:px-8 overflow-x-auto pb-8 no-scrollbar">
          {featuredDemos.map((demo, i) => (
            <Link
              key={i}
              to="/demo"
              className="min-w-[300px] md:min-w-[400px] group relative aspect-[4/3] rounded-3xl overflow-hidden shadow-lg"
            >
              <img
                src={demo.image}
                alt={demo.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
              <div className="absolute bottom-0 left-0 p-8">
                <h4 className="text-xl font-bold text-white mb-2">{demo.title}</h4>
                <span className="text-white/60 text-sm font-medium flex items-center gap-2">
                  View Demo <ChevronRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-24 bg-brand-bg border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Who it's for</h2>
              <h3 className="text-4xl font-bold mb-8">Tailored for Deep-Tech Innovation</h3>
              <div className="space-y-6">
                {[
                  { title: 'Research Labs', desc: 'High-fidelity instrumentation for electrochemical and imaging research.' },
                  { title: 'Industrial R&D', desc: 'Rapid prototyping of sensing-enabled products and quality control.' },
                  { title: 'Biomedical Prototyping', desc: 'Non-invasive impedance imaging for clinical diagnostics.' },
                  { title: 'Mobility & Energy', desc: 'Distributed telemetry for urban pilot deployments and grid monitoring.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-accent mt-2 shrink-0" />
                    <div>
                      <h4 className="font-bold mb-1">{item.title}</h4>
                      <p className="text-sm text-brand-text/60">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-10 rounded-3xl border border-brand-border shadow-sm">
              <h3 className="text-2xl font-bold mb-8">Example Use Cases</h3>
              <ul className="space-y-4">
                {[
                  'Electrode characterization and calibration',
                  'Real-time impedance tomography imaging',
                  'Pedal-assist sensing for e-mobility',
                  'Distributed environmental monitoring',
                  'Automated experiment orchestration',
                  'High-throughput screening workflows'
                ].map((useCase, i) => (
                  <li key={i} className="flex items-center gap-3 text-brand-text/70">
                    <div className="w-5 h-5 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent">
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

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto glass-panel rounded-[2rem] overflow-hidden border-brand-border shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-12 bg-brand-text text-white">
                <h2 className="text-3xl font-bold mb-6">Let's build the future of sensing.</h2>
                <p className="text-white/60 mb-12 leading-relaxed">
                  Interested in a demo, partnership, or purchasing hardware? Our team of engineers is ready to help you integrate OpenSens into your workflow.
                </p>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <Mail size={20} />
                    </div>
                    <span>contact@opensens.io</span>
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
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-60">Name</label>
                      <input type="text" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-60">Email</label>
                      <input type="email" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="john@org.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">Organization</label>
                    <input type="text" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors" placeholder="University / Company" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">Interest</label>
                    <select className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors appearance-none">
                      <option>Request a Demo</option>
                      <option>Partnership Inquiry</option>
                      <option>Hardware Purchase</option>
                      <option>Research Collaboration</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">Message</label>
                    <textarea className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors min-h-[100px]" placeholder="Tell us about your project..." />
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="consent" className="w-4 h-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent" />
                    <label htmlFor="consent" className="text-xs text-brand-text/60">I agree to the processing of my data for contact purposes.</label>
                  </div>
                  <button className="w-full bg-brand-accent text-white py-4 rounded-xl font-bold hover:bg-brand-accent/90 transition-all shadow-lg shadow-brand-accent/20">
                    Submit Request
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
