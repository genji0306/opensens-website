import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Server, Atom, MessageSquare } from 'lucide-react';
import SEOHead from '../components/SEOHead';

const projects = [
  {
    id: 'swarm',
    title: 'Agent Swarm',
    subtitle: 'Multi-Agent Research Orchestration',
    description: 'Autonomous 4-device Mac mini cluster running AI agents for literature research, experimental design, simulation, and report generation — governed by budget controls and approval gates.',
    path: '/projects/swarm',
    icon: <Bot size={28} />,
    accent: 'cyan',
    accentColor: '#06b6d4',
    metrics: [
      { label: 'AI Agents', value: '4' },
      { label: 'Skills', value: '14' },
      { label: 'Tests', value: '361' },
    ],
    tags: ['OpenClaw', 'LangGraph', 'Paperclip', 'Tailscale'],
  },
  {
    id: 'damd',
    title: 'DAMD',
    subtitle: 'Decentralized AI Micro Datacenter',
    description: 'Distributed compute platform for local AI inference on Apple Silicon and NVIDIA hardware with renewable energy integration — targeting Vietnam and Southeast Asia.',
    path: '/projects/damd',
    icon: <Server size={28} />,
    accent: 'emerald',
    accentColor: '#10b981',
    metrics: [
      { label: 'Services', value: '5' },
      { label: 'GIS Layers', value: '7' },
      { label: 'Tests', value: '212' },
    ],
    tags: ['FastAPI', 'Docker', 'Prometheus', 'Leaflet'],
  },
  {
    id: 'explorer',
    title: 'Academic Explorer',
    subtitle: 'Multi-Agent Material Discovery',
    description: 'Universal material discovery and sensor interaction prediction platform using AlphaFold-inspired iterative refinement — discovered 2,781 room-temperature superconductor candidates.',
    path: '/projects/explorer',
    icon: <Atom size={28} />,
    accent: 'violet',
    accentColor: '#8b5cf6',
    metrics: [
      { label: 'RTAP Candidates', value: '2,781' },
      { label: 'Score', value: '0.9577' },
      { label: 'Tests', value: '791' },
    ],
    tags: ['pymatgen', 'GNN', 'Dash', 'TensorFlow'],
  },
  {
    id: 'parallax',
    title: 'Parallax',
    subtitle: 'Multi-Perspective Research Exploration',
    description: '20 AI researcher agents engage in structured debates to surface novel research ideas from 8 academic data sources — with full stance tracking and idea scoring.',
    path: '/projects/parallax',
    icon: <MessageSquare size={28} />,
    accent: 'amber',
    accentColor: '#f59e0b',
    metrics: [
      { label: 'AI Agents', value: '20' },
      { label: 'Data Sources', value: '8' },
      { label: 'API Endpoints', value: '72+' },
    ],
    tags: ['Flask', 'Vue 3', 'D3.js', 'React Three Fiber'],
  },
];

const accentStyles: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-500', glow: 'shadow-cyan-500/10' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-500', glow: 'shadow-emerald-500/10' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/30', text: 'text-violet-500', glow: 'shadow-violet-500/10' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-500', glow: 'shadow-amber-500/10' },
};

export default function Projects() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="Research Projects"
        description="Darklab R&D portfolio — Agent Swarm, DAMD, Academic Explorer, and Parallax powering autonomous scientific research."
        path="/projects"
      />
      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-widest mb-6">
              R&D Portfolio
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
              Darklab <span className="text-brand-accent">Research Projects</span>
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed">
              Four interconnected platforms powering autonomous scientific research — from multi-agent orchestration to material discovery and decentralized compute.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Project Cards */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {projects.map((project, i) => {
              const styles = accentStyles[project.accent];
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Link
                    to={project.path}
                    className={`group block p-8 glass-panel rounded-3xl border border-brand-border hover:${styles.border} hover:shadow-2xl hover:${styles.glow} transition-all duration-500 h-full`}
                  >
                    {/* Icon + Title */}
                    <div className="flex items-start gap-4 mb-6">
                      <div className={`w-14 h-14 rounded-2xl ${styles.bg} flex items-center justify-center ${styles.text} group-hover:scale-110 transition-transform`}>
                        {project.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-1">{project.title}</h3>
                        <p className={`text-sm font-semibold ${styles.text}`}>{project.subtitle}</p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-brand-text/60 leading-relaxed mb-6">
                      {project.description}
                    </p>

                    {/* Metrics */}
                    <div className="flex gap-6 mb-6">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <div className="text-2xl font-bold font-mono">{m.value}</div>
                          <div className="text-xs text-brand-text/50 uppercase tracking-wider">{m.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.tags.map((tag) => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-brand-bg border border-brand-border text-xs font-medium text-brand-text/60">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* CTA */}
                    <div className={`inline-flex items-center gap-2 text-sm font-bold ${styles.text} group-hover:gap-3 transition-all`}>
                      Explore Project <ArrowRight size={16} />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">How They Connect</h2>
            <h3 className="text-4xl font-bold mb-4">Integrated Research Ecosystem</h3>
            <p className="text-brand-text/60">
              Each project operates independently but connects through shared infrastructure — OpenClaw orchestration, Paperclip governance, and the Darklab compute cluster.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Orchestration Layer',
                desc: 'Agent Swarm coordinates all research campaigns through OpenClaw WebSocket gateway with DRVP event streaming.',
                items: ['OpenClaw Gateway', 'DRVP Events', 'Campaign DAGs'],
              },
              {
                title: 'Compute Layer',
                desc: 'DAMD provides distributed inference on Apple Silicon, with Academic Explorer and Parallax consuming GPU time for discovery.',
                items: ['MLX Inference', 'MPS Training', 'Job Dispatch'],
              },
              {
                title: 'Governance Layer',
                desc: 'Paperclip enforces budgets, approval gates, and audit trails across all agents and research campaigns.',
                items: ['Budget Enforcement', 'Approval Gates', 'Cost Analytics'],
              },
            ].map((layer, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="p-8 bg-white rounded-3xl border border-brand-border"
              >
                <h4 className="text-xl font-bold mb-3">{layer.title}</h4>
                <p className="text-sm text-brand-text/60 mb-6">{layer.desc}</p>
                <ul className="space-y-2">
                  {layer.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-brand-text/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
