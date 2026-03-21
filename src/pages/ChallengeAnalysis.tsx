import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';

interface RiskItem {
  label: string;
  value: string;
  risk: 'green' | 'yellow' | 'red';
}

interface Section {
  id: string;
  label: string;
  icon: string;
  color: string;
  content: {
    title: string;
    body: string;
    items: RiskItem[];
  };
}

interface AgentStep {
  step: number;
  agent: string;
  action: string;
  output: string;
}

const SECTIONS: Section[] = [
  {
    id: 'problem',
    label: 'Problem Decomposition',
    icon: '\u2B21',
    color: '#00e5ff',
    content: {
      title: 'What This Challenge Actually Is',
      body: 'This is the nanoGPT speedrun / modded-nanogpt format popularized by Keller Jordan. The constraint space is extremely tight and well-understood by top competitors. Your job is to minimize validation loss on a fixed FineWeb 10B token sample within a 10-minute wall-clock budget on 8\u00D7H100 SXM5 (or equivalent).',
      items: [
        { label: 'Model Budget', value: '<16 MB = ~4M parameters at float32 (or ~8M at bfloat16 storage)', risk: 'green' },
        { label: 'Compute Budget', value: '8\u00D7H100 \u00D7 10 min \u2248 8 \u00D7 312 TFLOP/s \u00D7 600s \u2248 ~1.5 Exa-FLOP total', risk: 'yellow' },
        { label: 'Data', value: 'FineWeb fixed split \u2014 no curriculum tricks, no data filtering variance', risk: 'green' },
        { label: 'Metric', value: 'Held-out cross-entropy loss (lower = better, typically ~3.3 is competitive)', risk: 'red' },
      ]
    }
  },
  {
    id: 'constraints',
    label: 'Constraint Analysis',
    icon: '\u2B22',
    color: '#ff6b35',
    content: {
      title: 'The Real Bottlenecks',
      body: 'The 16MB param cap is the primary architectural constraint. At 4M params, you have roughly the compute of a GPT-2 small but far less capacity. The 10-minute wall-clock includes data loading, compilation, and evaluation \u2014 not just training steps. This forces extreme hardware efficiency.',
      items: [
        { label: 'Params \u2192 FLOP ratio', value: '~375B tokens/param is impossible; aim for ~1-2B tokens through the model', risk: 'red' },
        { label: 'Sequence Length', value: 'Longer context = more compute per token. 1024 tokens is typical sweet spot', risk: 'yellow' },
        { label: 'Batch Size', value: 'Must maximize MFU. Target >50% Model FLOP Utilization on H100s', risk: 'yellow' },
        { label: 'Compilation overhead', value: 'torch.compile() adds ~60-90s startup \u2014 must be worth it', risk: 'green' },
      ]
    }
  },
  {
    id: 'architecture',
    label: 'Architecture Decisions',
    icon: '\u2B1F',
    color: '#a855f7',
    content: {
      title: 'What Wins Here',
      body: 'SOTA for this challenge uses architectural innovations that punch above parameter count. The 2024-2025 leaderboard winners converged on: no biases, RoPE positional encoding, RMSNorm (not LayerNorm), SwiGLU/GeGLU activations, and vocabulary tricks.',
      items: [
        { label: 'Embedding Untying', value: 'Tie input/output embeddings saves ~10M params \u2014 critical at this scale', risk: 'green' },
        { label: 'Attention', value: 'Multi-head with FlashAttention2 kernel \u2014 mandatory for H100 throughput', risk: 'green' },
        { label: 'FFN Ratio', value: '4x hidden is standard; consider 8/3 ratio (SwiGLU) which uses params better', risk: 'yellow' },
        { label: 'Vocab Size', value: 'GPT-2 tokenizer (50257) is large for 4M params. Consider 8k-16k vocab', risk: 'red' },
      ]
    }
  },
  {
    id: 'training',
    label: 'Training Recipe',
    icon: '\u2B20',
    color: '#22c55e',
    content: {
      title: 'Optimizer & Schedule',
      body: 'The training recipe matters enormously. Muon optimizer (Nesterov + orthogonalization) has shown 2-3\u00D7 better sample efficiency than AdamW for small models in this exact setting. The LR schedule shape, warmup, and cooldown all interact with the 10-minute budget.',
      items: [
        { label: 'Optimizer', value: 'Muon (for weight matrices) + AdamW (for embeddings/norms/biases)', risk: 'green' },
        { label: 'LR Schedule', value: 'Linear warmup 300 steps \u2192 cosine decay to 0. No restart needed at this scale', risk: 'green' },
        { label: 'Batch Ramp', value: 'Start small batch (grad accum) \u2192 ramp up. Fills pipeline, improves early loss', risk: 'yellow' },
        { label: 'Precision', value: 'bfloat16 throughout. No fp8 \u2014 compiler support is fragile under time pressure', risk: 'green' },
      ]
    }
  },
  {
    id: 'distributed',
    label: '8\u00D7H100 Strategy',
    icon: '\u25C8',
    color: '#f59e0b',
    content: {
      title: 'Distributed Training at This Scale',
      body: 'With only 4-8M parameters, the model fits trivially in one GPU. Data Parallelism (DDP/FSDP) is the only viable strategy \u2014 model parallelism adds overhead that kills the budget. The challenge is maximizing effective batch size and minimizing communication overhead.',
      items: [
        { label: 'Strategy', value: 'DDP with gradient bucketing. FSDP adds overhead for <16MB models', risk: 'green' },
        { label: 'Effective Batch', value: '8 GPUs \u00D7 per-GPU batch \u2192 target 512K-1M tokens/step for stable training', risk: 'yellow' },
        { label: 'Communication', value: 'NVLink on H100s makes allreduce cheap. Overlap compute/comm with bucket_cap', risk: 'green' },
        { label: 'Startup', value: 'Pre-shard data, compile before timer starts if rules allow', risk: 'red' },
      ]
    }
  },
  {
    id: 'agents',
    label: 'Agent Orchestration Plan',
    icon: '\u25C9',
    color: '#ec4899',
    content: {
      title: 'Multi-Agent Loop Design',
      body: 'This challenge maps cleanly to a parallel agent loop: one agent tree for architecture search, one for hyperparameter optimization, one for kernel profiling, and a synthesis agent that integrates findings into a final submission. Each agent has a bounded search space and clear success metrics.',
      items: [
        { label: 'Agent-ARCH', value: 'Enumerate d_model \u00D7 n_heads \u00D7 n_layers within 16MB. Score by param efficiency', risk: 'green' },
        { label: 'Agent-HP', value: 'Bayesian search over LR, batch size, warmup steps. Use 1-min proxy runs', risk: 'yellow' },
        { label: 'Agent-KERNEL', value: 'Profile FlashAttn2 vs SDPA, fused RMSNorm, fused cross-entropy on target HW', risk: 'yellow' },
        { label: 'Agent-SYNTH', value: 'Integrates winning configs, runs full 10-min training, reports final val loss', risk: 'green' },
      ]
    }
  },
  {
    id: 'estimates',
    label: 'Loss Estimates',
    icon: '\u25C7',
    color: '#06b6d4',
    content: {
      title: 'What Loss Can You Achieve?',
      body: 'Based on public nanoGPT speedrun results and scaling law extrapolation: a naive GPT-2 style 4M param model with AdamW gets ~3.4 val loss. With architecture improvements (RoPE, SwiGLU, Muon) you can reach ~3.28-3.32. Top competitors on 8\u00D7H100 with these tricks hit ~3.25 or below.',
      items: [
        { label: 'Baseline (GPT-2 recipe)', value: '~3.40-3.45 \u2014 minimal optimization', risk: 'red' },
        { label: 'Good run (all tricks)', value: '~3.28-3.33 \u2014 competitive submission', risk: 'yellow' },
        { label: 'Top-tier target', value: '~3.22-3.26 \u2014 requires architecture + optimizer + schedule co-optimization', risk: 'green' },
        { label: 'Theoretical floor', value: '~3.10-3.15 \u2014 Chinchilla-optimal would need 10\u00D7 more compute', risk: 'red' },
      ]
    }
  }
];

const AGENT_LOOP: AgentStep[] = [
  { step: 1, agent: 'PLANNER', action: 'Parse constraint space, define search boundaries, emit task graph', output: 'Task DAG + param budget calculator' },
  { step: 2, agent: 'ARCH', action: 'Grid search d_model \u2208 {128,192,256,320}, layers \u2208 {4,6,8,12}, heads auto', output: 'Top-5 architectures by projected loss/param' },
  { step: 3, agent: 'HP', action: '1-minute proxy training runs on 1\u00D7H100 for LR \u2208 [1e-3, 6e-3], batch shapes', output: 'Optimal LR + warmup curve shape' },
  { step: 4, agent: 'KERNEL', action: 'Benchmark FlashAttn2, fused norms, Triton cross-entropy on target hardware', output: 'Expected MFU % + kernel selection' },
  { step: 5, agent: 'SYNTH', action: 'Assemble winning config, run full 10-min 8\u00D7H100 training with checkpointing', output: 'Final val loss + model checkpoint' },
  { step: 6, agent: 'EVAL', action: 'Independent evaluation on held-out FineWeb split, report confidence interval', output: 'Final submission metric' },
];

const RISK_COLORS: Record<string, string> = { green: '#22c55e', yellow: '#f59e0b', red: '#ef4444' };
const RISK_LABELS: Record<string, string> = { green: 'favorable', yellow: 'moderate', red: 'constraint' };
const RISK_ICONS: Record<string, string> = { green: '\u2713', yellow: '\u26A0', red: '\u2717' };

export default function ChallengeAnalysis() {
  const [active, setActive] = useState('problem');
  const [hoveredAgent, setHoveredAgent] = useState<number | null>(null);

  const section = SECTIONS.find(s => s.id === active)!;

  return (
    <div className="flex flex-col w-full bg-[#020409] min-h-screen text-[#c9d1d9]" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
      {/* Header */}
      <div className="border-b border-[#161b22] px-4 sm:px-8 py-5 flex items-center gap-4 bg-gradient-to-r from-[#0d1117] to-[#0d1420] mt-16">
        <Link to="/darklab" className="text-[#484f58] hover:text-[#00e5ff] transition-colors text-xs flex items-center gap-2">
          <ArrowLeft size={14} /> Darklab
        </Link>
        <div className="w-2.5 h-2.5 bg-[#00e5ff] rounded-full shadow-[0_0_12px_#00e5ff] animate-pulse" />
        <span className="text-[#00e5ff] text-[11px] tracking-[4px] uppercase">
          DARKLAB :: Challenge Analysis Engine
        </span>
        <div className="ml-auto text-[10px] text-[#484f58] tracking-[2px] hidden sm:block">
          &lt;16MB LM &middot; 8&times;H100 &middot; 10min &middot; FineWeb
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <div className="w-[220px] border-r border-[#161b22] py-4 flex-col gap-0.5 bg-[#0d1117] shrink-0 hidden md:flex">
          <div className="px-4 pb-3 text-[9px] text-[#484f58] tracking-[3px] uppercase">
            Analysis Modules
          </div>
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className="text-left transition-all duration-150 flex items-center gap-2.5 text-[11px] tracking-[1px]"
              style={{
                background: active === s.id ? '#161b22' : 'transparent',
                borderLeft: active === s.id ? `2px solid ${s.color}` : '2px solid transparent',
                color: active === s.id ? s.color : '#6e7681',
                padding: '10px 16px',
              }}
            >
              <span className="text-sm opacity-90">{s.icon}</span>
              {s.label}
            </button>
          ))}

          <div className="mt-auto pt-4 px-4 border-t border-[#161b22]">
            <div className="text-[9px] text-[#484f58] tracking-[2px] mb-2">QUICK VERDICT</div>
            <div className="text-[10px] text-[#22c55e] leading-relaxed">
              Achievable target:<br />
              <span className="text-[#00e5ff] text-[13px] font-bold">~3.28 val loss</span><br />
              <span className="text-[#484f58]">with full optimization</span>
            </div>
          </div>
        </div>

        {/* Mobile Module Selector */}
        <div className="md:hidden w-full border-b border-[#161b22] bg-[#0d1117] overflow-x-auto">
          <div className="flex gap-1 px-2 py-2">
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className="shrink-0 px-3 py-2 rounded-lg text-[10px] tracking-[1px] transition-colors"
                style={{
                  background: active === s.id ? '#161b22' : 'transparent',
                  color: active === s.id ? s.color : '#6e7681',
                  border: active === s.id ? `1px solid ${s.color}33` : '1px solid transparent',
                }}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {active !== 'agents' ? (
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl" style={{ color: section.color }}>{section.icon}</span>
                    <h2 className="text-base uppercase tracking-[2px] m-0" style={{ color: section.color }}>
                      {section.content.title}
                    </h2>
                  </div>
                  <p
                    className="text-xs leading-[1.8] text-[#8b949e] mb-7 max-w-[680px] pl-4"
                    style={{ borderLeft: `2px solid ${section.color}33` }}
                  >
                    {section.content.body}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[780px]">
                    {section.content.items.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-[#0d1117] border border-[#161b22] rounded p-3.5"
                        style={{ borderLeft: `3px solid ${RISK_COLORS[item.risk]}` }}
                      >
                        <div className="text-[10px] text-[#484f58] tracking-[2px] uppercase mb-1.5">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#c9d1d9] leading-relaxed">
                          {item.value}
                        </div>
                        <div
                          className="mt-2 text-[9px] tracking-[2px] uppercase"
                          style={{ color: RISK_COLORS[item.risk] }}
                        >
                          {RISK_ICONS[item.risk]} {RISK_LABELS[item.risk]}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl text-[#ec4899]">{'\u25C9'}</span>
                    <h2 className="text-base text-[#ec4899] uppercase tracking-[2px] m-0">
                      Agent Orchestration Loop
                    </h2>
                  </div>
                  <p className="text-xs leading-[1.8] text-[#8b949e] mb-7 max-w-[680px] pl-4 border-l-2 border-[#ec489933]">
                    The challenge maps to a 6-agent serial-parallel loop. Agents 2-4 can run in parallel on different GPU subsets, converging into Agent 5 (SYNTH) for the final run.
                  </p>

                  <div className="flex flex-col gap-2.5 max-w-[820px]">
                    {AGENT_LOOP.map((a, i) => (
                      <motion.div
                        key={a.step}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        onMouseEnter={() => setHoveredAgent(i)}
                        onMouseLeave={() => setHoveredAgent(null)}
                        className="border border-[#161b22] rounded transition-colors duration-150 grid items-center gap-4 p-3.5"
                        style={{
                          background: hoveredAgent === i ? '#161b22' : '#0d1117',
                          gridTemplateColumns: '40px 100px 1fr 1fr',
                        }}
                      >
                        <div className="w-8 h-8 rounded-full bg-[#161b22] border border-[#30363d] flex items-center justify-center text-[11px] text-[#ec4899] font-bold">
                          {a.step}
                        </div>
                        <div className="text-[11px] text-[#f59e0b] tracking-[2px] font-bold">
                          {a.agent}
                        </div>
                        <div className="text-[11px] text-[#8b949e] leading-normal">
                          {a.action}
                        </div>
                        <div className="text-[10px] text-[#22c55e] bg-[#0f2318] border border-[#22c55e33] rounded px-2.5 py-1.5 leading-normal">
                          &rarr; {a.output}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Parallelization Topology */}
                  <div className="mt-6 bg-[#0d1117] border border-[#161b22] rounded p-4 max-w-[820px]">
                    <div className="text-[9px] text-[#484f58] tracking-[3px] uppercase mb-2.5">
                      Parallelization Topology
                    </div>
                    <div className="text-[11px] text-[#8b949e] leading-[2]">
                      <span className="text-[#ec4899]">PLANNER</span> &rarr;{' '}
                      <span className="text-[#f59e0b]">[ARCH &par; HP &par; KERNEL]</span> &rarr;{' '}
                      <span className="text-[#00e5ff]">SYNTH</span> &rarr;{' '}
                      <span className="text-[#22c55e]">EVAL</span>
                    </div>
                    <div className="text-[10px] text-[#484f58] mt-2">
                      Agents 2-4 run on GPU subsets (2-3 GPUs each) with 1-2 min proxy jobs. Total wall time for discovery phase: ~4 min. Final SYNTH run: ~8 min.
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
