import { useState } from 'react';
import { motion } from 'motion/react';

interface Turn {
  id: number;
  round: number;
  agent: string;
  expertise: string;
  stance: number;
  snippet: string;
  color: string;
}

const SAMPLE_TURNS: Turn[] = [
  { id: 1, round: 1, agent: 'Dr. Chen', expertise: 'EIT Reconstruction', stance: 0.8, snippet: 'Deep learning has shown 10x speedup in EIT image reconstruction with comparable accuracy to iterative methods.', color: '#06b6d4' },
  { id: 2, round: 1, agent: 'Prof. Müller', expertise: 'Material Science', stance: 0.6, snippet: 'Multifrequency EIT can differentiate tissue types but requires careful calibration for reproducible results.', color: '#8b5cf6' },
  { id: 3, round: 1, agent: 'Dr. Patel', expertise: 'Signal Processing', stance: -0.3, snippet: 'Most ML approaches overfit to simulation data. Real-world electrode contact impedance is poorly modeled.', color: '#ef4444' },
  { id: 4, round: 2, agent: 'Dr. Kim', expertise: 'Biomedical Imaging', stance: 0.5, snippet: 'Physics-informed neural networks address Dr. Patel\'s concern by embedding Maxwell\'s equations as constraints.', color: '#22c55e' },
  { id: 5, round: 2, agent: 'Dr. Patel', expertise: 'Signal Processing', stance: -0.1, snippet: 'PINNs are promising but convergence is not guaranteed. We need better loss landscape understanding.', color: '#ef4444' },
  { id: 6, round: 3, agent: 'Prof. Liu', expertise: 'Optimization', stance: 0.7, snippet: 'Learned regularization outperforms hand-crafted priors. The key insight is training on domain-specific data.', color: '#f59e0b' },
  { id: 7, round: 3, agent: 'Dr. Chen', expertise: 'EIT Reconstruction', stance: 0.9, snippet: 'Combining transformer architectures with electrode-aware attention achieves SOTA on the EIDORS benchmark.', color: '#06b6d4' },
  { id: 8, round: 4, agent: 'Dr. Patel', expertise: 'Signal Processing', stance: 0.3, snippet: 'I concede that hybrid approaches work. But we must validate on hardware, not just simulation.', color: '#ef4444' },
  { id: 9, round: 4, agent: 'Prof. Müller', expertise: 'Material Science', stance: 0.8, snippet: 'The material characterization application is compelling — EIT-ML can enable non-destructive testing at scale.', color: '#8b5cf6' },
  { id: 10, round: 5, agent: 'All Agents', expertise: 'Consensus', stance: 0.65, snippet: 'Research Idea: Electrode-aware transformer with physics-informed loss for real-time multifrequency EIT reconstruction, validated on hardware phantoms.', color: '#10b981' },
];

function stanceColor(s: number): string {
  if (s > 0.5) return '#22c55e';
  if (s > 0) return '#f59e0b';
  return '#ef4444';
}

function stanceLabel(s: number): string {
  if (s > 0.5) return 'Strongly Support';
  if (s > 0) return 'Leaning Support';
  if (s > -0.5) return 'Skeptical';
  return 'Oppose';
}

export default function DebateTimeline() {
  const [activeRound, setActiveRound] = useState<number | null>(null);
  const filteredTurns = activeRound ? SAMPLE_TURNS.filter(t => t.round === activeRound) : SAMPLE_TURNS;

  return (
    <div className="bg-white rounded-3xl border border-brand-border overflow-hidden">
      {/* Round Filters */}
      <div className="flex items-center gap-2 px-6 py-4 border-b border-brand-border bg-brand-bg">
        <span className="text-[10px] text-brand-text/40 uppercase tracking-[2px] font-bold mr-2">Round</span>
        <button
          onClick={() => setActiveRound(null)}
          className={`text-xs px-3 py-1.5 rounded-lg transition-colors font-medium ${
            activeRound === null ? 'bg-amber-500 text-white' : 'bg-white border border-brand-border text-brand-text/60 hover:text-brand-text'
          }`}
        >
          All
        </button>
        {[1, 2, 3, 4, 5].map(r => (
          <button
            key={r}
            onClick={() => setActiveRound(activeRound === r ? null : r)}
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeRound === r ? 'bg-amber-500 text-white' : 'bg-white border border-brand-border text-brand-text/60 hover:text-brand-text'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="px-6 py-4 space-y-3 max-h-[480px] overflow-y-auto">
        {filteredTurns.map((turn, i) => (
          <motion.div
            key={turn.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className="flex gap-4 group"
          >
            {/* Timeline line + dot */}
            <div className="flex flex-col items-center shrink-0 w-6">
              <div className="w-3 h-3 rounded-full border-2 mt-1" style={{ borderColor: turn.color, background: `${turn.color}20` }} />
              {i < filteredTurns.length - 1 && <div className="w-[1px] flex-1 bg-brand-border mt-1" />}
            </div>

            {/* Content */}
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-3 mb-1.5">
                <span className="text-sm font-bold" style={{ color: turn.color }}>{turn.agent}</span>
                <span className="text-[10px] text-brand-text/40 px-2 py-0.5 bg-brand-bg rounded-full border border-brand-border">{turn.expertise}</span>
                <span className="text-[10px] text-brand-text/30 ml-auto">R{turn.round}</span>
              </div>
              <p className="text-sm text-brand-text/70 leading-relaxed mb-2">{turn.snippet}</p>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 bg-brand-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.abs(turn.stance) * 100}%`,
                      background: stanceColor(turn.stance),
                      marginLeft: turn.stance < 0 ? `${(1 - Math.abs(turn.stance)) * 100}%` : '0',
                    }}
                  />
                </div>
                <span className="text-[9px] font-bold" style={{ color: stanceColor(turn.stance) }}>
                  {turn.stance > 0 ? '+' : ''}{turn.stance.toFixed(1)} {stanceLabel(turn.stance)}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
