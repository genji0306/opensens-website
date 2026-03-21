import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bot, Cpu, Shield, Workflow, Zap, MessageSquare, BarChart3, Eye, GitBranch } from 'lucide-react';
import ClusterDiagram from '../../components/ClusterDiagram';
import DRVPStream from '../../components/DRVPStream';
import SEOHead from '../../components/SEOHead';

const agents = [
  { name: 'Boss', role: 'Command & Control', hw: 'MacBook (any)', budget: 'N/A', color: 'bg-slate-500' },
  { name: 'Leader', role: 'Gateway + Orchestrator', hw: 'Mac mini M4 16GB', budget: '$50/day', color: 'bg-cyan-500' },
  { name: 'Academic', role: 'Research + Literature', hw: 'Mac mini M4 24GB', budget: '$30/day', color: 'bg-violet-500' },
  { name: 'Experiment', role: 'Simulation + Analysis', hw: 'Mac mini M4 24GB', budget: '$20/day', color: 'bg-emerald-500' },
];

const skills = {
  'Leader': ['darklab-leader', 'darklab-synthesis', 'darklab-media-gen', 'darklab-notebooklm'],
  'Academic': ['darklab-research', 'darklab-literature', 'darklab-doe', 'darklab-paper', 'darklab-perplexity'],
  'Experiment': ['darklab-simulation', 'darklab-analysis', 'darklab-synthetic', 'darklab-report-data', 'darklab-autoresearch'],
};

const drvpEvents = [
  'request.created', 'request.dispatched', 'llm.call.started', 'llm.call.completed',
  'skill.invoked', 'skill.completed', 'campaign.step.started', 'campaign.step.completed',
  'campaign.approval.required', 'budget.warning', 'budget.exceeded', 'campaign.completed',
];

export default function Swarm() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="Agent Swarm"
        description="Autonomous multi-agent research orchestration on a 4-device Mac mini cluster with 14 dispatch skills and Paperclip AI governance."
        path="/projects/swarm"
      />
      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-brand-text/50 hover:text-brand-accent transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Projects
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 text-xs font-bold uppercase tracking-widest mb-6">
              <Bot size={14} /> Agent Swarm
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
              Autonomous Multi-Agent <span className="text-cyan-500">Research Orchestration</span>
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed mb-8">
              A unified agentic research platform merging DarkLab cluster infrastructure with LangGraph swarm, OpenViking memory, and Paperclip governance — running on a 4-device Mac mini cluster.
            </p>
            <a href="/demos/swarm/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-cyan-500 text-white px-8 py-4 rounded-full font-semibold hover:bg-cyan-600 transition-all hover:shadow-xl hover:shadow-cyan-500/20">
              <Bot size={20} /> Open Live Demo
            </a>
          </motion.div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-12 bg-white border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { value: '4', label: 'AI Agents' },
              { value: '14', label: 'Dispatch Skills' },
              { value: '361', label: 'Tests Passing' },
              { value: '22', label: 'DRVP Event Types' },
              { value: '40K+', label: 'Lines of Code' },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="text-center">
                <div className="text-3xl font-bold font-mono text-cyan-500">{m.value}</div>
                <div className="text-xs text-brand-text/50 uppercase tracking-wider mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Device Architecture */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Architecture</h2>
          <h3 className="text-4xl font-bold mb-12">4-Device Cluster</h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            <ClusterDiagram />
            <div className="flex items-center">
              <div>
                <h4 className="font-bold text-lg mb-4">Distributed Mac Mini Cluster</h4>
                <p className="text-sm text-brand-text/60 leading-relaxed mb-4">
                  Four devices connected via Tailscale mesh VPN with OpenClaw WebSocket gateway on the Leader node. Boss monitors everything through the Paperclip dashboard.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyan-500" /> <span className="text-brand-text/70">Primary: OpenClaw WebSocket (:18789)</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-violet-500" /> <span className="text-brand-text/70">Secondary: Telegram groups (auditable)</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500" /> <span className="text-brand-text/70">Tertiary: Tailscale mesh (zero-config)</span></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {agents.map((agent, i) => (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 bg-white rounded-2xl border border-brand-border"
              >
                <div className={`w-10 h-10 ${agent.color} rounded-xl flex items-center justify-center text-white mb-4`}>
                  <Cpu size={20} />
                </div>
                <h4 className="text-lg font-bold mb-1">{agent.name}</h4>
                <p className="text-sm text-brand-text/60 mb-3">{agent.role}</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-brand-text/40">Hardware</span>
                    <span className="font-mono text-brand-text/70">{agent.hw}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-text/40">Budget</span>
                    <span className="font-mono text-brand-text/70">{agent.budget}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Workflow */}
          <div className="mt-12 p-8 bg-white rounded-3xl border border-brand-border">
            <h4 className="font-bold mb-6 flex items-center gap-2"><Workflow size={20} className="text-cyan-500" /> Research Campaign Workflow</h4>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {['Boss sends task via Telegram', 'Leader plans via Claude OPUS', 'Budget check (Paperclip)', 'Academic researches literature', 'Academic drafts experiment plan', 'Boss approval gate', 'Experiment runs simulation', 'Academic analyzes & drafts paper', 'Leader synthesizes deliverables', 'Boss receives results'].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="px-4 py-2 bg-brand-bg rounded-xl border border-brand-border font-medium">{step}</span>
                  {i < 9 && <span className="text-brand-accent font-bold">&rarr;</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Capabilities</h2>
          <h3 className="text-4xl font-bold mb-12">14 Dispatch Skills</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Object.entries(skills).map(([role, roleSkills], i) => (
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 bg-brand-bg rounded-2xl border border-brand-border"
              >
                <h4 className="font-bold text-lg mb-4">{role}</h4>
                <ul className="space-y-2">
                  {roleSkills.map((skill) => (
                    <li key={skill} className="flex items-center gap-2 text-sm">
                      <Zap size={14} className="text-cyan-500" />
                      <span className="font-mono text-brand-text/70">{skill}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Governance */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Governance</h2>
          <h3 className="text-4xl font-bold mb-12">Paperclip AI Oversight</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white rounded-3xl border border-brand-border">
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2"><Shield size={20} className="text-cyan-500" /> Budget Enforcement</h4>
              <p className="text-sm text-brand-text/60 mb-6">Per-agent daily limits with automatic pause when exceeded. Boss approval required to increase.</p>
              <div className="space-y-3">
                {[
                  { agent: 'Leader', monthly: '$1,500/mo', daily: '$50/day' },
                  { agent: 'Academic', monthly: '$900/mo', daily: '$30/day' },
                  { agent: 'Experiment', monthly: '$600/mo', daily: '$20/day' },
                ].map((b) => (
                  <div key={b.agent} className="flex items-center justify-between p-3 bg-brand-bg rounded-xl text-sm">
                    <span className="font-medium">{b.agent}</span>
                    <div className="flex gap-4 font-mono text-brand-text/60">
                      <span>{b.daily}</span>
                      <span className="text-brand-text/40">{b.monthly}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 bg-white rounded-3xl border border-brand-border">
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2"><Eye size={20} className="text-cyan-500" /> DRVP Event Stream</h4>
              <p className="text-sm text-brand-text/60 mb-6">22 event types streamed via Redis Pub/Sub to the Opensens Office dashboard in real-time.</p>
              <div className="flex flex-wrap gap-2">
                {drvpEvents.map((evt) => (
                  <span key={evt} className="px-2 py-1 bg-brand-bg rounded-lg border border-brand-border text-xs font-mono text-brand-text/60">
                    {evt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Live DRVP Stream */}
          <div className="mt-12">
            <h4 className="font-bold text-lg mb-4 flex items-center gap-2"><Eye size={20} className="text-cyan-500" /> Live Event Stream (Simulation)</h4>
            <DRVPStream />
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-accent mb-4">Technology</h2>
          <h3 className="text-4xl font-bold mb-12">Tech Stack</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'OpenClaw', cat: 'Orchestration' },
              { name: 'LangGraph', cat: 'Agents' },
              { name: 'Paperclip AI', cat: 'Governance' },
              { name: 'Redis', cat: 'Messaging' },
              { name: 'Tailscale', cat: 'Network' },
              { name: 'Ed25519', cat: 'Security' },
              { name: 'Claude OPUS', cat: 'AI' },
              { name: 'Gemini', cat: 'AI' },
              { name: 'GPT-4o', cat: 'AI' },
              { name: 'Perplexity', cat: 'Search' },
              { name: 'React 19', cat: 'Frontend' },
              { name: 'PostgreSQL', cat: 'Database' },
            ].map((tech) => (
              <div key={tech.name} className="p-4 bg-brand-bg rounded-xl border border-brand-border text-center">
                <div className="font-bold text-sm mb-1">{tech.name}</div>
                <div className="text-xs text-brand-text/40 uppercase tracking-wider">{tech.cat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
