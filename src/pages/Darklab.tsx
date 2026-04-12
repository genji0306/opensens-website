import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Activity, Beaker, Cpu, Microscope } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import DarklabPhysicalArtifact from '../components/DarklabPhysicalArtifact';
import DarklabStreamShell from '../components/DarklabStreamShell';

export default function Darklab() {
  return (
    <div className="flex min-h-screen flex-col bg-[#040813] text-white">
      <SEOHead title="Darklab" description="Darklab physical loop." path="/darklab" />

      <section className="relative overflow-hidden pt-32 pb-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),transparent_35%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.16),transparent_30%),linear-gradient(180deg,rgba(4,8,19,0.98),rgba(4,8,19,0.96))]" />
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:42px_42px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-cyan-300">
            <ArrowLeft size={16} /> Back
          </Link>

          <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1.02fr_0.98fr] items-start">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-300 animate-pulse" />
                Physical lab
              </div>
              <h1 className="mb-5 text-5xl font-bold leading-[1.02] lg:text-7xl">
                OpenSens Darklab.
                <span className="block text-cyan-300">The autonomous physical lab.</span>
              </h1>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/65">
                Operated by AI. Wet process, synthesis, analytics, and reporting are linked in one physical loop.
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

              <div className="mt-10 flex items-center gap-2 text-sm text-white/45">
                <Activity size={16} className="text-emerald-300" />
                Autonomous physical AI across wet, chip, sensing, and reporting
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.05 }}>
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">
                  Real-time physical AI
                </div>
                <blockquote className="text-2xl font-semibold leading-snug text-white">
                  Intelligence should not only predict. It should sense, decide, and act in the physical world in real time.
                </blockquote>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60">
                  Darklab is the working demo of that idea: a bench that closes the loop from liquid handling to analysis and reporting.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Wet', icon: Beaker, text: 'Liquid handling' },
                    { label: 'Sense', icon: Microscope, text: 'Electrochemical + optical' },
                    { label: 'AI', icon: Cpu, text: 'Close the loop' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                        <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-cyan-300">
                          <Icon size={18} />
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.24em] text-white/40">{item.label}</div>
                        <div className="mt-1 text-sm text-white/75">{item.text}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-6 bg-[#040813]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DarklabPhysicalArtifact />
        </div>
      </section>

      <section id="stream" className="border-t border-white/8 bg-[#071120] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            <Activity size={14} /> Live stream
          </div>
          <DarklabStreamShell
            title="Darklab Live"
            subtitle="Stream endpoint comes later."
            poster="/media/images/rtap_dashboard.png"
          />
        </div>
      </section>
    </div>
  );
}
