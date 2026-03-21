import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Database, FileText, Settings, Layers, Zap, Activity, Globe, Download, ChevronRight, Box, X, Cpu, CheckCircle, Archive, FlaskConical } from 'lucide-react';
import { cn } from '../lib/utils';
import { ALL_PILOTS, DarkLabPilot, DarkLabStage } from '../lib/darklab-data';

export default function Darklab() {
  const [activePilotId, setActivePilotId] = useState<string>(ALL_PILOTS[0].id);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(-1);
  const [logs, setLogs] = useState<{ time: string; msg: string; type: 'info' | 'success' | 'warning' }[]>([]);
  const [selectedStage, setSelectedStage] = useState<DarkLabStage | null>(null);

  const activePilot = ALL_PILOTS.find(p => p.id === activePilotId) || ALL_PILOTS[0];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating) {
      setLogs([{ time: new Date().toLocaleTimeString(), msg: 'Initializing Autonomous Pipeline...', type: 'info' }]);
      setSimulationStep(0);
      
      let step = 0;
      interval = setInterval(() => {
        if (step < activePilot.stages.length) {
          const stage = activePilot.stages[step];
          setLogs(prev => [
            { time: new Date().toLocaleTimeString(), msg: `[Agent: ${stage.title}] Executing parameters...`, type: 'info' },
            ...prev
          ].slice(0, 8));
          
          setTimeout(() => {
            setLogs(prev => [
              { time: new Date().toLocaleTimeString(), msg: `[Analysis] ${stage.title} completed successfully.`, type: 'success' },
              ...prev
            ].slice(0, 8));
          }, 1000);
          
          setSimulationStep(step);
          step++;
        } else {
          setLogs(prev => [
            { time: new Date().toLocaleTimeString(), msg: '[Lead Scientist Agent] Target metrics achieved. Pipeline complete.', type: 'success' },
            ...prev
          ].slice(0, 8));
          setIsSimulating(false);
          clearInterval(interval);
        }
      }, 2500);
    } else {
      setSimulationStep(-1);
    }
    return () => clearInterval(interval);
  }, [isSimulating, activePilot]);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Database': return <Database size={20} />;
      case 'Layers': return <Layers size={20} />;
      case 'Activity': return <Activity size={20} />;
      case 'Zap': return <Zap size={20} />;
      case 'Cpu': return <Cpu size={20} />;
      case 'CheckCircle': return <CheckCircle size={20} />;
      case 'Archive': return <Archive size={20} />;
      default: return <Box size={20} />;
    }
  };

  return (
    <div className="pt-24 pb-24 min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-cyan-500/30">
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            Live Demo Mode
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            OpenSens DarkLab
            <span className="block text-2xl md:text-3xl text-slate-400 mt-2 font-medium">Autonomous Physical AI Laboratory</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            AI-controlled experiments running lights-out 24/7. Combining modular hardware nodes with agent orchestration for continuous, closed-loop manufacturing pipelines.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={cn(
                "px-8 py-4 rounded-full font-bold flex items-center gap-2 transition-all shadow-lg",
                isSimulating 
                  ? "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20" 
                  : "bg-cyan-500 text-slate-950 hover:bg-cyan-400 hover:shadow-cyan-500/20"
              )}
            >
              {isSimulating ? <X size={20} /> : <Play size={20} fill="currentColor" />}
              {isSimulating ? 'Stop Simulation' : 'Run Interactive Demo'}
            </button>
            <button className="px-8 py-4 rounded-full font-bold border border-slate-700 hover:bg-slate-800 transition-all">
              Request a DarkLab Pilot
            </button>
            <Link
              to="/darklab/challenge"
              className="px-8 py-4 rounded-full font-bold border border-slate-700 hover:bg-slate-800 transition-all flex items-center gap-2"
            >
              <FlaskConical size={20} /> Challenge Analysis
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Pilot Selector */}
        <div className="flex flex-wrap gap-4 mb-12">
          {ALL_PILOTS.map((pilot) => (
            <button
              key={pilot.id}
              onClick={() => {
                setActivePilotId(pilot.id);
                setIsSimulating(false);
                setSelectedStage(null);
              }}
              className={cn(
                "px-6 py-4 rounded-2xl text-left transition-all border flex-1 min-w-[250px]",
                activePilotId === pilot.id
                  ? "bg-slate-900 border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.1)]"
                  : "bg-slate-900/50 border-slate-800 hover:bg-slate-800 hover:border-slate-700"
              )}
            >
              <h3 className={cn("font-bold mb-1", activePilotId === pilot.id ? "text-cyan-400" : "text-slate-200")}>
                {pilot.name}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">{pilot.description}</p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-16">
          {/* Pipeline Editor / Canvas */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Settings size={20} className="text-cyan-500" />
                    Pipeline Configuration
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Drag stages to reorder. Click to configure parameters.</p>
                </div>
                <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-bold transition-colors flex items-center gap-2">
                  <Download size={16} /> Save Pipeline
                </button>
              </div>

              {/* Canvas Area */}
              <div className="relative min-h-[200px] flex items-center overflow-x-auto pb-8 pt-4 px-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                <div className="flex items-center gap-4 relative z-10">
                  {activePilot.stages.map((stage, idx) => (
                    <React.Fragment key={stage.id}>
                      <motion.button
                        whileHover={{ y: -5 }}
                        onClick={() => setSelectedStage(stage)}
                        className={cn(
                          "shrink-0 w-48 p-4 rounded-2xl border text-left transition-all relative group cursor-pointer",
                          selectedStage?.id === stage.id ? "border-cyan-500 bg-slate-800 shadow-[0_0_20px_rgba(6,182,212,0.15)]" : "border-slate-700 bg-slate-900 hover:bg-slate-800",
                          simulationStep === idx ? "border-cyan-400 bg-cyan-950/30 shadow-[0_0_30px_rgba(6,182,212,0.3)]" : "",
                          simulationStep > idx ? "border-emerald-500/50 bg-emerald-950/20" : ""
                        )}
                      >
                        {/* Simulation Highlights */}
                        {simulationStep === idx && (
                          <motion.div
                            layoutId="active-stage"
                            className="absolute -inset-px rounded-2xl border-2 border-cyan-400 z-20 pointer-events-none"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                          />
                        )}
                        
                        <div className="flex justify-between items-start mb-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                            simulationStep === idx ? "bg-cyan-500/20 text-cyan-400" : 
                            simulationStep > idx ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"
                          )}>
                            {getIcon(stage.icon)}
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-950 px-2 py-1 rounded-md">
                            {idx + 1}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm mb-1 text-slate-200">{stage.title}</h4>
                        <p className="text-[10px] text-slate-500 line-clamp-2">{stage.description}</p>
                      </motion.button>

                      {/* Connection Line */}
                      {idx < activePilot.stages.length - 1 && (
                        <div className="shrink-0 w-8 h-[2px] bg-slate-700 relative">
                          <div className={cn(
                            "absolute inset-0 bg-cyan-500 transition-all duration-1000 origin-left",
                            simulationStep > idx ? "scale-x-100" : "scale-x-0"
                          )} />
                          <ChevronRight size={16} className={cn(
                            "absolute -right-2 top-1/2 -translate-y-1/2",
                            simulationStep > idx ? "text-cyan-500" : "text-slate-600"
                          )} />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Metrics & Logs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Metrics */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6">Real-Time Metrics</h3>
                <div className="space-y-6">
                  {activePilot.metrics.map((metric, i) => {
                    // Simulate progress
                    const progress = isSimulating 
                      ? Math.min(1, (simulationStep + 1) / activePilot.stages.length)
                      : 0;
                    const current = metric.startValue + (metric.targetValue - metric.startValue) * progress;
                    const isComplete = progress >= 1;

                    return (
                      <div key={i}>
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span className="text-slate-400">{metric.label}</span>
                          <span className={isComplete ? "text-emerald-400" : "text-cyan-400"}>
                            {current.toFixed(1)} {metric.unit} <span className="text-slate-600">/ {metric.targetValue} {metric.unit}</span>
                          </span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            className={cn("h-full", isComplete ? "bg-emerald-500" : "bg-cyan-500")}
                            initial={{ width: 0 }}
                            animate={{ width: `${progress * 100}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Logs */}
              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 font-mono text-xs flex flex-col h-64">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
                  <span className="text-slate-500 font-bold uppercase tracking-widest">System Log</span>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-slate-400">MQTT/ROS2</span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                  {logs.length === 0 ? (
                    <div className="text-slate-600 italic">Waiting for simulation to start...</div>
                  ) : (
                    logs.map((log, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-slate-600 shrink-0">[{log.time}]</span>
                        <span className={cn(
                          log.type === 'success' ? 'text-emerald-400' :
                          log.type === 'warning' ? 'text-amber-400' : 'text-cyan-400'
                        )}>
                          {log.msg}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Parameters & Architecture */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stage Parameters */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 min-h-[300px]">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6">Stage Parameters</h3>
              {selectedStage ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={selectedStage.id}
                >
                  <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-cyan-500 flex items-center justify-center">
                      {getIcon(selectedStage.icon)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{selectedStage.title}</h4>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest">{selectedStage.type}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {Object.entries(selectedStage.parameters).map(([key, val]) => (
                      <div key={key}>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{key}</label>
                        <input
                          type="text"
                          defaultValue={val}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-12">
                  <Settings size={32} className="mb-4 opacity-20" />
                  <p className="text-sm">Select a stage from the pipeline to configure parameters.</p>
                </div>
              )}
            </div>

            {/* AI Architecture */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6">Agent Hierarchy</h3>
              <div className="space-y-2 relative">
                <div className="absolute left-4 top-4 bottom-4 w-px bg-slate-800" />
                {[
                  { l: 'L5', name: 'Memory System', desc: 'Vector store & provenance' },
                  { l: 'L4', name: 'Lead Scientist', desc: 'Strategic design & optimization' },
                  { l: 'L3', name: 'Analysis Agent', desc: 'Signal processing & anomaly detection' },
                  { l: 'L2', name: 'Experiment Agent', desc: 'Multi-step planning & sequencing' },
                  { l: 'L1', name: 'Device Agents', desc: 'Hardware control (Pumps, Lasers)' }
                ].map((layer, i) => (
                  <div key={i} className="flex gap-4 relative z-10 bg-slate-900 py-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-cyan-500 shrink-0">
                      {layer.l}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-300">{layer.name}</h4>
                      <p className="text-[10px] text-slate-500">{layer.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Key Messages */}
        <section className="border-t border-slate-800 pt-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <Cpu size={24} />
              </div>
              <h4 className="font-bold mb-2">AI Performs Science</h4>
              <p className="text-sm text-slate-500">Not just data analysis. Agents actively design, execute, and optimize experiments.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <Activity size={24} />
              </div>
              <h4 className="font-bold mb-2">Closed-Loop Optimization</h4>
              <p className="text-sm text-slate-500">Continuous feedback from inline sensors drives real-time parameter adjustment.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <Globe size={24} />
              </div>
              <h4 className="font-bold mb-2">Open Hardware</h4>
              <p className="text-sm text-slate-500">Built from accessible components, designed for manufacturability in Southeast Asia.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
