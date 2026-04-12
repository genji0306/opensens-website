import { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Pause, Play, Radio } from 'lucide-react';
import { cn } from '../lib/utils';

type DarklabStreamShellProps = {
  title: string;
  subtitle: string;
  poster?: string;
  className?: string;
};

export default function DarklabStreamShell({
  title,
  subtitle,
  poster = '/media/images/viz_07_architecture.png',
  className,
}: DarklabStreamShellProps) {
  const [live, setLive] = useState(false);

  return (
    <div className={cn('relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#071120] shadow-2xl shadow-cyan-500/10', className)}>
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),transparent_40%),linear-gradient(180deg,rgba(4,8,19,0.3),rgba(4,8,19,0.95))]" />
      <div className="absolute inset-0 opacity-25 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:28px_28px]" />

      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-400/30 bg-red-400/10 text-[10px] font-bold uppercase tracking-[0.28em] text-red-300 mb-4">
              <Radio size={12} /> Live stream shell
            </div>
            <h3 className="text-2xl font-bold">{title}</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/60">{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => setLive((value) => !value)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
              live ? 'bg-cyan-300 text-[#040813]' : 'bg-white text-[#040813] hover:bg-cyan-300',
            )}
          >
            {live ? <Pause size={16} /> : <Play size={16} />}
            {live ? 'Pause' : 'Start'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="relative min-h-[280px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/40">
            <motion.div
              animate={live ? { opacity: [0.28, 1, 0.28] } : { opacity: 0.35 }}
              transition={live ? { duration: 2.2, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' } : undefined}
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.28),transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.18),transparent_35%)]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(transparent,rgba(255,255,255,0.06),transparent)] bg-[length:100%_12px]" />

            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-red-300">
              <span className={cn('h-2 w-2 rounded-full', live ? 'bg-red-400 animate-pulse' : 'bg-red-300')} />
              {live ? 'On air' : 'Ready'}
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setLive((value) => !value)}
                className="group flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur transition-transform hover:scale-105"
              >
                {live ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
              </button>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#040813]/80 px-4 py-3 backdrop-blur">
              <div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-white/40">Stream endpoint</div>
                <div className="text-sm font-semibold text-white">{live ? 'Awaiting live feed' : 'Tap play to arm the shell'}</div>
              </div>
              <div className="flex items-center gap-1">
                {[0.35, 0.55, 0.75, 1].map((opacity, index) => (
                  <span
                    key={index}
                    className="h-7 w-1.5 rounded-full bg-cyan-300"
                    style={{ opacity: live ? opacity : 0.18 }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold uppercase tracking-[0.24em] mb-2">
                <Activity size={14} /> Live signals
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/55">Wet lane</span>
                  <span className="text-white">{live ? 'Running' : 'Standby'}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    animate={live ? { x: ['-20%', '120%'] } : { x: '-20%' }}
                    transition={live ? { duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: 'linear' } : undefined}
                    className="h-full w-1/2 rounded-full bg-gradient-to-r from-cyan-300 via-amber-300 to-cyan-300"
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/55">AI watchdog</span>
                  <span className="text-white">{live ? 'Observing' : 'Idle'}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    animate={live ? { scaleX: [0.35, 1, 0.35] } : { scaleX: 0.35 }}
                    transition={live ? { duration: 1.4, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' } : undefined}
                    className="h-full origin-left rounded-full bg-emerald-300"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/60 leading-relaxed">
              The real feed can drop in here later. For now, this shell keeps the lab page playable, animated, and ready for the live stream.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
