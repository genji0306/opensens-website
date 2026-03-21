import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface DRVPEvent {
  id: number;
  type: string;
  agent: string;
  detail: string;
  timestamp: string;
  color: string;
}

const EVENT_TEMPLATES = [
  { type: 'request.created', agent: 'Boss', detail: 'New research campaign: EIT material characterization', color: '#06b6d4' },
  { type: 'request.dispatched', agent: 'Leader', detail: 'Dispatched to Academic via OpenClaw gateway', color: '#06b6d4' },
  { type: 'budget.check', agent: 'Paperclip', detail: 'Academic budget OK: $12.40/$30.00 daily limit', color: '#22c55e' },
  { type: 'llm.call.started', agent: 'Academic', detail: 'Claude OPUS: literature search for EIT-ML papers', color: '#8b5cf6' },
  { type: 'skill.invoked', agent: 'Academic', detail: 'darklab-perplexity: API search for recent EIT reviews', color: '#8b5cf6' },
  { type: 'llm.call.completed', agent: 'Academic', detail: 'Found 23 relevant papers, cross-validating with Gemini', color: '#8b5cf6' },
  { type: 'skill.completed', agent: 'Academic', detail: 'darklab-literature: review compiled (12 key citations)', color: '#8b5cf6' },
  { type: 'campaign.step.completed', agent: 'Leader', detail: 'Literature phase complete, routing to DOE generation', color: '#06b6d4' },
  { type: 'campaign.approval.required', agent: 'Boss', detail: 'Experiment plan requires Boss approval via Telegram', color: '#f59e0b' },
  { type: 'campaign.step.started', agent: 'Experiment', detail: 'Starting Monte Carlo simulation (10K iterations)', color: '#10b981' },
  { type: 'llm.call.started', agent: 'Experiment', detail: 'Claude: generating parametric sweep configuration', color: '#10b981' },
  { type: 'skill.invoked', agent: 'Experiment', detail: 'darklab-autoresearch: MPS lock acquired, training loop', color: '#10b981' },
  { type: 'budget.warning', agent: 'Paperclip', detail: 'Experiment at 80% daily budget: $16.20/$20.00', color: '#f59e0b' },
  { type: 'skill.completed', agent: 'Experiment', detail: 'darklab-analysis: EIS fitting complete (R² = 0.9847)', color: '#10b981' },
  { type: 'campaign.step.completed', agent: 'Leader', detail: 'Simulation results ready, routing to synthesis', color: '#06b6d4' },
  { type: 'llm.call.started', agent: 'Academic', detail: 'Claude + OpenAI: drafting paper section 3.2', color: '#8b5cf6' },
  { type: 'skill.invoked', agent: 'Leader', detail: 'darklab-media-gen: generating PPTX deliverable', color: '#06b6d4' },
  { type: 'campaign.completed', agent: 'Leader', detail: 'Campaign EIT-MC-001 complete. 3 deliverables ready.', color: '#22c55e' },
];

function formatTime() {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function DRVPStream() {
  const [events, setEvents] = useState<DRVPEvent[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const indexRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const template = EVENT_TEMPLATES[indexRef.current % EVENT_TEMPLATES.length];
      const newEvent: DRVPEvent = {
        id: Date.now(),
        ...template,
        timestamp: formatTime(),
      };
      setEvents(prev => [newEvent, ...prev].slice(0, 12));
      indexRef.current++;
    }, 1800);
    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="bg-[#0d1117] rounded-2xl border border-[#161b22] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#161b22]">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-[#22c55e] animate-pulse' : 'bg-[#484f58]'}`} />
          <span className="text-[10px] text-[#484f58] tracking-[3px] uppercase font-bold">DRVP Event Stream</span>
        </div>
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="text-[10px] px-3 py-1 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-white hover:border-[#484f58] transition-colors"
        >
          {isRunning ? 'Pause' : 'Resume'}
        </button>
      </div>

      {/* Stream */}
      <div ref={containerRef} className="h-[360px] overflow-hidden px-4 py-2" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
        <AnimatePresence initial={false}>
          {events.map((evt) => (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="py-1.5 border-b border-[#161b22] last:border-0"
            >
              <div className="flex items-start gap-3">
                <span className="text-[9px] text-[#484f58] shrink-0 mt-0.5 w-[60px]">{evt.timestamp}</span>
                <span
                  className="text-[9px] font-bold shrink-0 mt-0.5 w-[72px] truncate"
                  style={{ color: evt.color }}
                >
                  {evt.agent}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] text-[#6e7681] mr-2">{evt.type}</span>
                  <span className="text-[10px] text-[#c9d1d9]">{evt.detail}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {events.length === 0 && (
          <div className="flex items-center justify-center h-full text-[#484f58] text-xs">
            Waiting for events...
          </div>
        )}
      </div>
    </div>
  );
}
