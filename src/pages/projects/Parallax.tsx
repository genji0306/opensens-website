import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, BookOpen, Users, Lightbulb, Database, Play, BarChart3 } from 'lucide-react';
import DebateTimeline from '../../components/DebateTimeline';
import SEOHead from '../../components/SEOHead';

const dataSources = [
  { name: 'arXiv', desc: 'Physics, CS, Math preprints' },
  { name: 'Semantic Scholar', desc: 'AI-powered academic search' },
  { name: 'OpenAlex', desc: 'Open scholarly metadata' },
  { name: 'bioRxiv', desc: 'Biology preprints' },
  { name: 'OpenReview', desc: 'Peer review platform' },
  { name: 'IEEE Xplore', desc: 'Engineering publications' },
  { name: 'ACM Digital Library', desc: 'Computing research' },
  { name: 'Springer Nature', desc: 'Multidisciplinary journals' },
];

const debatePhases = [
  { round: 1, title: 'Opening Statements', desc: 'Each agent presents initial perspective based on expertise area' },
  { round: 2, title: 'Cross-Examination', desc: 'Agents challenge each other with evidence and counter-arguments' },
  { round: 3, title: 'Deep Dive', desc: 'Focused analysis on most promising and controversial angles' },
  { round: 4, title: 'Synthesis', desc: 'Agents begin forming consensus positions and novel combinations' },
  { round: 5, title: 'Convergence', desc: 'Final stance alignment, research idea formulation, and scoring' },
];

const pipelineSteps = [
  { icon: <BookOpen size={20} />, title: 'Paper Ingestion', desc: 'Collect papers from 8 sources' },
  { icon: <Database size={20} />, title: 'Topic Mapping', desc: 'Extract themes and clusters' },
  { icon: <Users size={20} />, title: 'Agent Generation', desc: 'Create 20 specialized roles' },
  { icon: <MessageSquare size={20} />, title: '5-Round Debate', desc: '~100 turns with stance tracking' },
  { icon: <Lightbulb size={20} />, title: 'Idea Extraction', desc: 'Rank novel research proposals' },
  { icon: <BarChart3 size={20} />, title: 'AI-Scientist', desc: 'Experiment pipeline execution' },
];

export default function Parallax() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="Parallax"
        description="Multi-perspective research exploration with 20 AI agents debating across 5 rounds to surface novel research ideas from 8 academic databases."
        path="/projects/parallax"
      />
      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-brand-text/50 hover:text-brand-accent transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Projects
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold uppercase tracking-widest mb-6">
              <MessageSquare size={14} /> Parallax
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
              Multi-Perspective <span className="text-amber-500">Research Exploration</span>
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed mb-8">
              20 AI researcher agents engage in structured 5-round debates to surface novel research ideas — with full stance tracking, composite scoring, and automated experiment execution.
            </p>
            <a href="/demos/parallax/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-amber-500 text-white px-8 py-4 rounded-full font-semibold hover:bg-amber-600 transition-all hover:shadow-xl hover:shadow-amber-500/20">
              <MessageSquare size={20} /> Open Live Demo
            </a>
          </motion.div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-12 bg-white border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { value: '20', label: 'AI Agents' },
              { value: '5', label: 'Debate Rounds' },
              { value: '8', label: 'Data Sources' },
              { value: '72+', label: 'API Endpoints' },
              { value: '26', label: 'DB Tables' },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="text-center">
                <div className="text-3xl font-bold font-mono text-amber-500">{m.value}</div>
                <div className="text-xs text-brand-text/50 uppercase tracking-wider mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Pipeline</h2>
          <h3 className="text-4xl font-bold mb-12">Research Discovery Flow</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pipelineSteps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 bg-white rounded-2xl border border-brand-border"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
                    {step.icon}
                  </div>
                  <div className="text-xs font-bold text-amber-500">Step {i + 1}</div>
                </div>
                <h4 className="font-bold mb-2">{step.title}</h4>
                <p className="text-sm text-brand-text/60">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Round Debate */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Debate Engine</h2>
          <h3 className="text-4xl font-bold mb-12">5-Round Structured Debate</h3>

          <div className="space-y-4">
            {debatePhases.map((phase, i) => (
              <motion.div
                key={phase.round}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-6 p-6 bg-brand-bg rounded-2xl border border-brand-border"
              >
                <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {phase.round}
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">{phase.title}</h4>
                  <p className="text-sm text-brand-text/60">{phase.desc}</p>
                </div>
                <div className="ml-auto hidden md:block">
                  <div className="h-2 w-32 bg-brand-border rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(phase.round / 5) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full bg-amber-500 rounded-full"
                    />
                  </div>
                  <div className="text-xs text-brand-text/40 mt-1 text-right">
                    Stance range: -1.0 to +1.0
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Debate Replay */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Sample Debate</h2>
          <h3 className="text-4xl font-bold mb-4">EIT-ML Research Debate</h3>
          <p className="text-brand-text/60 mb-12 max-w-2xl">
            A sample debate replay showing how 20 AI agents converge from opposing positions to a novel research idea — with stance tracking from -1.0 (oppose) to +1.0 (support).
          </p>
          <DebateTimeline />
        </div>
      </section>

      {/* Data Sources */}
      <section className="py-24 bg-white border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Data Sources</h2>
          <h3 className="text-4xl font-bold mb-12">8 Academic Databases</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dataSources.map((source, i) => (
              <motion.div
                key={source.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="p-6 bg-white rounded-2xl border border-brand-border"
              >
                <h4 className="font-bold mb-2">{source.name}</h4>
                <p className="text-sm text-brand-text/60">{source.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* OSSR Demo Videos */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Demonstrations</h2>
          <h3 className="text-4xl font-bold mb-12">OSSR Research Outputs</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { src: '/media/videos/ossr-eit-ml.mp4', title: 'EIT with Machine Learning', desc: 'Electrical Impedance Tomography combined with ML inference for real-time imaging reconstruction.' },
              { src: '/media/videos/ossr-multifreq-eit.mp4', title: 'Multifrequency EIT in Material Science', desc: 'Multi-frequency impedance tomography applied to material characterization and analysis.' },
            ].map((video, i) => (
              <motion.div
                key={video.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="aspect-video rounded-2xl overflow-hidden border border-brand-border bg-black">
                  <video
                    src={video.src}
                    controls
                    className="w-full h-full"
                    preload="metadata"
                  />
                </div>
                <h4 className="font-bold mt-4 mb-1">{video.title}</h4>
                <p className="text-sm text-brand-text/60">{video.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Research Landscape Image */}
          <div className="mt-16">
            <h4 className="font-bold text-lg mb-6">Research Landscape</h4>
            <div className="rounded-3xl overflow-hidden border border-brand-border">
              <img
                src="/media/images/research-landscape.png"
                alt="Research Landscape"
                className="w-full"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Technology</h2>
          <h3 className="text-4xl font-bold mb-12">Platform Architecture</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'OSSR Engine',
                port: ':5002 Flask / :3001 Vue',
                items: ['72+ API endpoints', '26 SQLite tables', 'Vue 3 + Vite frontend', 'D3.js visualizations'],
              },
              {
                title: 'Agent Office',
                port: ':5180 React',
                items: ['3D debate visualization', 'React Three Fiber', 'Agent roster management', 'Debate replay timeline'],
              },
              {
                title: 'AI-Scientist Pipeline',
                port: 'Sakana AI Integration',
                items: ['Idea generation', 'Experiment execution', 'Paper writing', 'Peer review scoring'],
              },
            ].map((module, i) => (
              <motion.div
                key={module.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 bg-white rounded-3xl border border-brand-border"
              >
                <h4 className="font-bold text-lg mb-1">{module.title}</h4>
                <p className="text-xs font-mono text-brand-text/40 mb-6">{module.port}</p>
                <ul className="space-y-2">
                  {module.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-brand-text/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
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
