import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Server, MapPin, Cpu, BarChart3, Shield, Globe, Zap, DollarSign, Leaf } from 'lucide-react';
import GISMap from '../../components/GISMap';
import SEOHead from '../../components/SEOHead';

const services = [
  { name: 'Coordinator', port: '8200', desc: 'Node registry, job dispatch, reputation system, event streaming', icon: <Server size={20} /> },
  { name: 'Node Agent', port: '8100', desc: 'Task execution: echo, shell, inference, benchmark, autoresearch', icon: <Cpu size={20} /> },
  { name: 'Marketplace', port: '8300', desc: 'User API, capacity queries, feasibility analysis', icon: <DollarSign size={20} /> },
  { name: 'Mapping', port: '8400', desc: 'GIS site scoring (7-layer algorithm), Leaflet interactive map', icon: <MapPin size={20} /> },
  { name: 'Dashboard', port: '8500', desc: '7-tab web UI with live SSE updates', icon: <BarChart3 size={20} /> },
];

const gisLayers = [
  'Solar Irradiance',
  'Grid Proximity',
  'Flood Risk',
  'Land Cost',
  'Fiber Connectivity',
  'Cooling Efficiency',
  'Population Density',
];

const scenarios = [
  { name: 'Mac Mini Cluster', nodes: '10x M4', power: '300W', roi: '18 months' },
  { name: 'Mac Studio Fleet', nodes: '4x M4 Max', power: '600W', roi: '14 months' },
  { name: 'Hybrid Apple+NVIDIA', nodes: 'Mixed', power: '2.4kW', roi: '12 months' },
  { name: 'Solar-Powered Edge', nodes: '6x M4', power: 'Off-grid', roi: '24 months' },
  { name: 'Urban Co-location', nodes: '20x M4', power: 'Shared', roi: '10 months' },
  { name: 'University Partnership', nodes: 'DGX + M4', power: 'Campus', roi: '8 months' },
];

export default function DAMD() {
  return (
    <div className="flex flex-col w-full">
      <SEOHead
        title="DAMD"
        description="Decentralized AI Micro Datacenter — distributed compute on Apple Silicon and NVIDIA with renewable energy for Vietnam and Southeast Asia."
        path="/projects/damd"
      />
      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 technical-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-brand-text/50 hover:text-brand-accent transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Projects
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold uppercase tracking-widest mb-6">
              <Server size={14} /> DAMD
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
              Decentralized AI <span className="text-emerald-500">Micro Datacenter</span>
            </h1>
            <p className="text-xl text-brand-text/60 leading-relaxed mb-8">
              Distributed compute platform for local AI inference on Apple Silicon and NVIDIA hardware — with renewable energy integration targeting Vietnam and Southeast Asia.
            </p>
            <a href="/demos/damd/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-emerald-500 text-white px-8 py-4 rounded-full font-semibold hover:bg-emerald-600 transition-all hover:shadow-xl hover:shadow-emerald-500/20">
              <Server size={20} /> Open Live Demo
            </a>
          </motion.div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-12 bg-white border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { value: '5', label: 'Microservices' },
              { value: '7', label: 'GIS Layers' },
              { value: '212', label: 'Tests Passing' },
              { value: '10K', label: 'Lines of Code' },
              { value: '6', label: 'Financial Scenarios' },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="text-center">
                <div className="text-3xl font-bold font-mono text-emerald-500">{m.value}</div>
                <div className="text-xs text-brand-text/50 uppercase tracking-wider mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Service Architecture */}
      <section className="py-24 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-500 mb-4">Architecture</h2>
          <h3 className="text-4xl font-bold mb-12">5 Microservices</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc, i) => (
              <motion.div
                key={svc.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 bg-white rounded-2xl border border-brand-border"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                    {svc.icon}
                  </div>
                  <div>
                    <h4 className="font-bold">{svc.name}</h4>
                    <span className="text-xs font-mono text-brand-text/40">:{svc.port}</span>
                  </div>
                </div>
                <p className="text-sm text-brand-text/60">{svc.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* GIS Site Scoring */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-500 mb-4">Site Selection</h2>
              <h3 className="text-4xl font-bold mb-6">7-Layer GIS Scoring</h3>
              <p className="text-brand-text/60 mb-8 leading-relaxed">
                The Mapping service uses a weighted 7-layer algorithm to score potential datacenter sites in the Hanoi metropolitan area — evaluating solar potential, grid access, flood risk, and more.
              </p>
              <div className="space-y-3">
                {gisLayers.map((layer, i) => (
                  <div key={layer} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 text-xs font-bold">
                      {i + 1}
                    </div>
                    <span className="font-medium">{layer}</span>
                  </div>
                ))}
              </div>
            </div>
            <GISMap />
          </div>
        </div>
      </section>

      {/* Financial Scenarios */}
      <section className="py-24 bg-brand-bg border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-500 mb-4">Financial Model</h2>
          <h3 className="text-4xl font-bold mb-12">6 Deployment Scenarios</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenarios.map((s, i) => (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 bg-white rounded-2xl border border-brand-border"
              >
                <h4 className="font-bold mb-4">{s.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-brand-text/40">Nodes</span>
                    <span className="font-mono">{s.nodes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-text/40">Power</span>
                    <span className="font-mono">{s.power}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-text/40">Target ROI</span>
                    <span className="font-mono text-emerald-500 font-bold">{s.roi}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Hardware Support + Tech */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-brand-bg rounded-3xl border border-brand-border">
              <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><Cpu size={20} className="text-emerald-500" /> Supported Hardware</h4>
              <div className="space-y-3">
                {[
                  { name: 'Mac mini M4', type: 'Apple Silicon', inference: 'MLX' },
                  { name: 'Mac Studio M4 Max', type: 'Apple Silicon', inference: 'MLX' },
                  { name: 'NVIDIA DGX', type: 'CUDA GPU', inference: 'TensorRT' },
                  { name: 'Linux + CUDA', type: 'NVIDIA GPU', inference: 'PyTorch' },
                ].map((hw) => (
                  <div key={hw.name} className="flex items-center justify-between p-3 bg-white rounded-xl text-sm">
                    <span className="font-medium">{hw.name}</span>
                    <span className="font-mono text-xs text-brand-text/50">{hw.inference}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 bg-brand-bg rounded-3xl border border-brand-border">
              <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><Leaf size={20} className="text-emerald-500" /> Sustainability</h4>
              <p className="text-sm text-brand-text/60 mb-6">DAMD integrates renewable energy assessment into site selection, optimizing for solar potential and grid carbon intensity.</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Solar Scoring', desc: 'GHI irradiance data' },
                  { label: 'Grid Carbon', desc: 'CO2 per kWh tracking' },
                  { label: 'Power Budget', desc: 'Per-node watt limits' },
                  { label: 'Cooling Load', desc: 'Ambient temp factor' },
                ].map((item) => (
                  <div key={item.label} className="p-3 bg-white rounded-xl">
                    <div className="text-sm font-bold mb-1">{item.label}</div>
                    <div className="text-xs text-brand-text/50">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
