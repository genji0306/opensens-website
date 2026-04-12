import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, BookOpen, Users, Lightbulb, Database, Play, BarChart3 } from 'lucide-react';
import DebateTimeline from '../../components/DebateTimeline';
import SEOHead from '../../components/SEOHead';

const dataSources = [
  { name: 'Methodological', desc: 'Method design and reproducibility checks' },
  { name: 'Novelty', desc: 'Originality and scope of contribution' },
  { name: 'Domain', desc: 'Field fit and technical realism' },
  { name: 'Statistician', desc: 'Quantitative rigor and calibration' },
  { name: 'Harsh Editor', desc: 'Clarity, structure, and readability' },
];

const debatePhases = [
  { round: 1, title: 'Pipeline', desc: 'Search, map, debate, and validate the source material' },
  { round: 2, title: 'Knowledge', desc: 'Claims and evidence are ranked by novelty and score' },
  { round: 3, title: 'Transcript', desc: 'Turns show stance evolution across the debate' },
  { round: 4, title: 'Review', desc: 'Review rounds surface strengths and weaknesses' },
  { round: 5, title: 'Packaging', desc: 'Paper rehab and grant hunt complete the loop' },
];

const pipelineSteps = [
  { icon: <BookOpen size={20} />, title: 'Search', desc: 'Collect and triage source material' },
  { icon: <Database size={20} />, title: 'Map', desc: 'Cluster claims and evidence' },
  { icon: <Users size={20} />, title: 'Debate', desc: 'Run structured perspective exchange' },
  { icon: <MessageSquare size={20} />, title: 'Validate', desc: 'Check the evidence chain' },
  { icon: <Lightbulb size={20} />, title: 'Ideas', desc: 'Rank candidate concepts' },
  { icon: <BarChart3 size={20} />, title: 'Draft', desc: 'Rewrite into manuscript form' },
];

export default function Parallax() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="Parallax"
        description="Normalized Parallax demo surface for the pipeline DAG, knowledge engine, debate transcript, review board, paper lab, and grant hunt."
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
              Pipeline, Knowledge, <span className="text-amber-500">Review</span>, and Grant Hunt
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed mb-8">
              A refreshed static demo built from the Parallax V2 export: pipeline DAG, claim graph, transcript, review board, paper rehab, and grant packaging.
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
              { value: '3', label: 'Claims' },
              { value: '4', label: 'Transcript Turns' },
              { value: '5', label: 'Review Rounds' },
              { value: '3', label: 'Paper Lab Rounds' },
              { value: '5', label: 'Grant Stages' },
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
          <h3 className="text-4xl font-bold mb-12">Pipeline DAG and stage view</h3>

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

      {/* Debate Transcript */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Debate Transcript</h2>
          <h3 className="text-4xl font-bold mb-12">Claim synthesis and stance evolution</h3>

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

      {/* Knowledge Engine */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Knowledge Engine</h2>
          <h3 className="text-4xl font-bold mb-4">Claim graph and evidence synthesis</h3>
          <p className="text-brand-text/60 mb-12 max-w-2xl">
            Claims are surfaced from the normalized manifest and can be inspected by novelty, score, and evidence depth.
          </p>
          <DebateTimeline />
        </div>
      </section>

      {/* Review Board */}
      <section className="py-24 bg-white border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Review Board</h2>
          <h3 className="text-4xl font-bold mb-12">Archetypes and review rounds</h3>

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

      {/* Paper Lab */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Paper Lab</h2>
          <h3 className="text-4xl font-bold mb-12">Paper rehab and editing outputs</h3>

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

      {/* Grant Hunt */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">Grant Hunt</h2>
          <h3 className="text-4xl font-bold mb-12">Opportunity matching and packaging</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Parallax Engine',
                port: 'Manifest-driven static export',
                items: ['Pipeline DAG', 'Claim graph', 'Transcript replay', 'Review board'],
              },
              {
                title: 'Agent Office',
                port: 'Review and transcript views',
                items: ['Stance tracking', 'Evidence cards', 'Reviewer archetypes', 'Paper lab panels'],
              },
              {
                title: 'AI-Scientist Pipeline',
                port: 'Grant hunt and packaging',
                items: ['Opportunity matching', 'Milestone planning', 'Budget sketch', 'Package assembly'],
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
