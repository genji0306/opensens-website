import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Atom, FlaskConical, Microscope, BarChart3, Layers, ChevronRight, X, Play, Maximize2, Minimize2 } from 'lucide-react';
import SEOHead from '../../components/SEOHead';

const agentPipeline = [
  { id: 'CS', name: 'Crystal Seed', desc: 'Pattern generator' },
  { id: 'Sin', name: 'Synthesis', desc: 'Property simulation' },
  { id: 'Ob', name: 'Observer', desc: 'Experiment scoring' },
  { id: 'P', name: 'Pressure', desc: 'Parameter scanner' },
  { id: 'CB', name: 'Crystal Builder', desc: 'Structure builder' },
  { id: 'GCD', name: 'Global Design', desc: 'Composition ranker' },
  { id: 'PB', name: 'GNN Predictor', desc: 'MEGNet + M3GNet' },
  { id: 'XC', name: 'XRD Bridge', desc: 'XtalNet models' },
  { id: 'V', name: 'Visualizer', desc: 'Crystal editor' },
  { id: 'E', name: 'Environment', desc: 'pH/ionic scanner' },
  { id: 'D', name: 'Detective', desc: 'Evidence fusion' },
];

const resultImages = [
  { src: '/media/images/rtap_convergence.png', title: 'RTAP Convergence', desc: 'Convergence target tracking across iterations' },
  { src: '/media/images/rtap_tc_violin.png', title: 'Tc Distribution', desc: 'Critical temperature violin plot by material family' },
  { src: '/media/images/rtap_top_candidates.png', title: 'Top Candidates', desc: 'Top 20 predicted room-temperature superconductor materials' },
  { src: '/media/images/rtap_tc_vs_lambda.png', title: 'Tc vs Coupling', desc: 'Critical temperature vs electron-phonon coupling strength' },
  { src: '/media/images/rtap_stability_tradeoff.png', title: 'Stability Trade-off', desc: 'Formation energy vs critical temperature trade-off analysis' },
  { src: '/media/images/rtap_radar.png', title: 'Radar Comparison', desc: 'Multi-dimensional radar comparison of top material families' },
  { src: '/media/images/rtap_mechanism_overview.png', title: 'Mechanism Overview', desc: 'Superconductivity mechanism distribution across candidates' },
  { src: '/media/images/rtap_dashboard.png', title: 'RTAP Dashboard', desc: 'Full exploration dashboard showing all discovery metrics' },
];

const resultVideos = [
  { src: '/media/videos/rtap_convergence_pulse.mp4', title: 'Convergence Pulse', poster: '/media/images/rtap_convergence_pulse_preview.png' },
  { src: '/media/videos/rtap_family_race.mp4', title: 'Family Race', poster: '/media/images/rtap_family_race_preview.png' },
  { src: '/media/videos/rtap_mechanism_wheel.mp4', title: 'Mechanism Wheel', poster: '/media/images/rtap_mechanism_wheel_preview.png' },
  { src: '/media/videos/rtap_radar_spin.mp4', title: 'Radar Spin', poster: '/media/images/rtap_radar_spin_preview.png' },
  { src: '/media/videos/rtap_stability_drift.mp4', title: 'Stability Drift', poster: '/media/images/rtap_stability_drift_preview.png' },
  { src: '/media/videos/rtap_countdown.mp4', title: 'Countdown', poster: '/media/images/rtap_countdown_preview.png' },
  { src: '/media/videos/rtap_emergence.mp4', title: 'Emergence', poster: '/media/images/rtap_emergence_preview.png' },
  { src: '/media/videos/rtap_tc_heatmap.mp4', title: 'Tc Heatmap', poster: '/media/images/rtap_tc_heatmap_preview.png' },
];

const biosensorPatterns = [
  'Enzyme', 'Aptamer', 'Antibody', 'DNA', 'MIP', 'Ionophore', 'Peptide', 'Lectin',
];

const v1v2Images = [
  { src: '/media/images/viz_01_convergence_curve.png', title: 'V1 Convergence Curve' },
  { src: '/media/images/viz_02_component_heatmap.png', title: 'Component Heatmap' },
  { src: '/media/images/viz_03_tc_distribution.png', title: 'Tc Distribution' },
  { src: '/media/images/viz_04_fix_round_waterfall.png', title: 'Fix Round Waterfall' },
  { src: '/media/images/viz_05_novel_candidates.png', title: 'Novel Candidates' },
  { src: '/media/images/viz_06_parameter_evolution.png', title: 'Parameter Evolution' },
  { src: '/media/images/viz_07_architecture.png', title: 'System Architecture' },
  { src: '/media/images/viz_08_tc_scatter.png', title: 'Tc Scatter Plot' },
];

const interactiveDemos = [
  { src: '/media/interactive/crystal_explorer_v2.html', title: 'Crystal Explorer v2', desc: 'Interactive 3D crystal structure viewer with symmetry analysis' },
  { src: '/media/interactive/opensens_dashboard.html', title: 'Opensens Dashboard', desc: 'Full exploration dashboard prototype with live metrics' },
  { src: '/media/interactive/agent_loop.html', title: 'Agent Loop Visualization', desc: 'Multi-agent discovery loop with real-time iteration tracking' },
];

export default function Explorer() {
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="Academic Explorer"
        description="Universal multi-agent material discovery platform — 2,781 room-temperature superconductor candidates with 0.9577 convergence score."
        path="/projects/explorer"
        image="/media/images/rtap_dashboard.png"
      />
      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-brand-text/50 hover:text-brand-accent transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Projects
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-500 text-xs font-bold uppercase tracking-widest mb-6">
              <Atom size={14} /> Academic Explorer
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
              Universal Multi-Agent <span className="text-violet-500">Material Discovery</span>
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed mb-8">
              AlphaFold-inspired iterative refinement across 11 specialized agents — discovering room-temperature superconductor candidates and predicting sensor interactions with 95%+ accuracy.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/demos/explorer/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-violet-500 text-white px-8 py-4 rounded-full font-semibold hover:bg-violet-600 transition-all hover:shadow-xl hover:shadow-violet-500/20 flex items-center justify-center gap-2"
              >
                <Play size={20} /> Open Live Demo
              </a>
              <button
                onClick={() => { const el = document.getElementById('demo-embed'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }}
                className="bg-white border border-brand-border text-brand-text px-8 py-4 rounded-full font-semibold hover:bg-brand-bg transition-all flex items-center justify-center gap-2"
              >
                View Inline Below
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Demo Embed */}
      <section id="demo-embed" className="py-12 bg-brand-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-violet-400">Interactive Demo</h2>
            <a
              href="/demos/explorer/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors"
            >
              <Maximize2 size={14} /> Full Screen
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <iframe
              src="/demos/explorer/"
              title="OAE Live Demo"
              className="w-full border-0"
              style={{ height: '700px' }}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-12 bg-white border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
            {[
              { value: '2,781', label: 'RTAP Candidates' },
              { value: '0.9577', label: 'Convergence Score' },
              { value: '313K', label: 'GCD Candidates' },
              { value: '14', label: 'Material Families' },
              { value: '791', label: 'Tests Passing' },
              { value: '11', label: 'AI Agents' },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="text-center">
                <div className="text-2xl md:text-3xl font-bold font-mono text-violet-500">{m.value}</div>
                <div className="text-xs text-brand-text/50 uppercase tracking-wider mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Agent Pipeline */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">Pipeline</h2>
          <h3 className="text-4xl font-bold mb-12">11-Agent Discovery Loop</h3>

          <div className="flex flex-wrap gap-4 items-center">
            {agentPipeline.map((agent, i) => (
              <div key={agent.id} className="flex items-center gap-3">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 bg-white rounded-2xl border border-brand-border min-w-[120px]"
                >
                  <div className="text-xs font-bold text-violet-500 mb-1">Agent {agent.id}</div>
                  <div className="text-sm font-bold">{agent.name}</div>
                  <div className="text-xs text-brand-text/50">{agent.desc}</div>
                </motion.div>
                {i < agentPipeline.length - 1 && (
                  <ChevronRight size={16} className="text-violet-500/40 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Discovery Results — Image Gallery */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">Results</h2>
          <h3 className="text-4xl font-bold mb-4">RTAP Discovery Showcase</h3>
          <p className="text-brand-text/60 mb-12 max-w-2xl">
            V3 exploration across 14 material families, 6 Tc mechanisms — achieving 0.9577 convergence score with 2,781 room-temperature superconductor candidates.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resultImages.map((img, i) => (
              <motion.div
                key={img.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group cursor-pointer"
                onClick={() => setLightbox({ src: img.src, title: img.title })}
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-brand-border bg-brand-bg mb-3">
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <h4 className="font-bold text-sm mb-1">{img.title}</h4>
                <p className="text-xs text-brand-text/50">{img.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Animations */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">Animations</h2>
          <h3 className="text-4xl font-bold mb-12">Discovery in Motion</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resultVideos.map((vid, i) => (
              <motion.div
                key={vid.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group"
              >
                <div className="aspect-square rounded-2xl overflow-hidden border border-brand-border bg-black relative">
                  <video
                    src={vid.src}
                    poster={vid.poster}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    playsInline
                    onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                    onMouseLeave={(e) => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-0 transition-opacity pointer-events-none">
                    <Play size={48} className="text-white" />
                  </div>
                </div>
                <h4 className="font-bold text-sm mt-3">{vid.title}</h4>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* V1/V2 Early Results */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">Early Results</h2>
          <h3 className="text-4xl font-bold mb-4">V1 &amp; V2 Discovery Progression</h3>
          <p className="text-brand-text/60 mb-12 max-w-2xl">
            Initial convergence runs achieving 0.9479 score across 11 iterations, establishing the multi-agent discovery framework before the V3 RTAP breakthrough.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {v1v2Images.map((img, i) => (
              <motion.div
                key={img.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="group cursor-pointer"
                onClick={() => setLightbox({ src: img.src, title: img.title })}
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-brand-border bg-brand-bg">
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <p className="text-xs text-brand-text/50 mt-2 font-medium">{img.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demos */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">Interactive</h2>
          <h3 className="text-4xl font-bold mb-4">Live Demos</h3>
          <p className="text-brand-text/60 mb-12 max-w-2xl">
            Explore the discovery tools directly in your browser — crystal structure viewers, agent loop visualizations, and the full exploration dashboard.
          </p>

          <div className="space-y-8">
            {interactiveDemos.map((demo, i) => (
              <motion.div
                key={demo.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold">{demo.title}</h4>
                    <p className="text-sm text-brand-text/50">{demo.desc}</p>
                  </div>
                  <a
                    href={demo.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-bold text-violet-500 hover:text-violet-400 transition-colors"
                  >
                    <Maximize2 size={14} /> Open Full Screen
                  </a>
                </div>
                <div className="rounded-2xl overflow-hidden border border-brand-border bg-white shadow-lg">
                  <iframe
                    src={demo.src}
                    title={demo.title}
                    className="w-full border-0"
                    style={{ height: '500px' }}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sensor Discovery */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-violet-500 mb-4">v2 Beta</h2>
              <h3 className="text-4xl font-bold mb-6">Sensor Interaction Prediction</h3>
              <p className="text-brand-text/60 mb-8 leading-relaxed">
                8 biosensor recognition patterns modeled on nano-gold electrodes (SPE), with multi-technique evidence fusion across CV, EIS, DPV, CA, SWV, and OCP.
              </p>
              <div className="flex flex-wrap gap-3">
                {biosensorPatterns.map((pattern) => (
                  <span key={pattern} className="px-4 py-2 bg-violet-500/10 text-violet-500 rounded-full text-sm font-bold border border-violet-500/20">
                    {pattern}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-8 bg-brand-bg rounded-3xl border border-brand-border">
              <h4 className="font-bold mb-6 flex items-center gap-2"><FlaskConical size={20} className="text-violet-500" /> Convergence Metrics</h4>
              <div className="space-y-4">
                {[
                  { metric: 'Sensitivity', score: 0.96 },
                  { metric: 'Selectivity', score: 0.94 },
                  { metric: 'Reproducibility', score: 0.92 },
                  { metric: 'Response Time', score: 0.91 },
                  { metric: 'Stability', score: 0.89 },
                  { metric: 'Limit of Detection', score: 0.95 },
                ].map((item) => (
                  <div key={item.metric}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{item.metric}</span>
                      <span className="font-mono text-violet-500">{item.score.toFixed(2)}</span>
                    </div>
                    <div className="h-2 bg-brand-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.score * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full bg-violet-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <div className="relative max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setLightbox(null)} className="absolute -top-12 right-0 text-white/60 hover:text-white">
              <X size={32} />
            </button>
            <img src={lightbox.src} alt={lightbox.title} className="w-full rounded-2xl" />
            <p className="text-white text-center mt-4 font-bold">{lightbox.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
