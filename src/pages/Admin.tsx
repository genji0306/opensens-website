import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, ArrowRight, Save, Eye, CheckCircle2, FileText, Database, LayoutDashboard } from 'lucide-react';
import { cn } from '../lib/utils';
import { ALL_PILOTS } from '../lib/darklab-data';

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'darklab'>('home');
  const [isSaving, setIsSaving] = useState(false);

  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Mock Content State
  const [homeContent, setHomeContent] = useState({
    heroTitle: 'Modular Sensing Hardware Integrated with AI Analytics',
    heroSub: 'We develop electrochemical instrumentation, multi-electrode impedance imaging systems (EIT/EIS), and sensing-enabled mobility modules—connected to a data platform for analysis, reporting, and automation.',
    ctaPrimary: 'Explore Demo Projects',
    ctaSecondary: 'See Hardware Catalog'
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      setIsLoggedIn(true);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1000);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-brand-border overflow-hidden"
        >
          <div className="p-8 bg-brand-text text-white text-center">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock size={24} className="text-brand-accent" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Admin Portal</h1>
            <p className="text-white/60 text-sm">Secure content management for OpenSens.</p>
          </div>
          <div className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider opacity-60">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-text/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    placeholder="admin@opensens.io"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-60">Password</label>
                  <a href="#" className="text-xs text-brand-accent hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-text/40" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="remember" className="w-4 h-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent" />
                <label htmlFor="remember" className="text-sm text-brand-text/60">Remember me for 30 days</label>
              </div>
              <button
                type="submit"
                className="w-full bg-brand-text text-white py-4 rounded-xl font-bold hover:bg-brand-text/90 transition-all flex items-center justify-center gap-2"
              >
                Sign In <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-3xl p-6 border border-brand-border sticky top-32 shadow-sm">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-brand-border">
                <div className="w-10 h-10 bg-brand-text rounded-xl flex items-center justify-center text-white">
                  <LayoutDashboard size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-sm">Dashboard</h2>
                  <span className="text-xs text-brand-text/60">Admin User</span>
                </div>
              </div>
              
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('home')}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    activeTab === 'home' ? "bg-brand-accent/10 text-brand-accent" : "text-brand-text/60 hover:bg-brand-bg hover:text-brand-text"
                  )}
                >
                  <FileText size={18} /> Homepage Content
                </button>
                <button
                  onClick={() => setActiveTab('darklab')}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    activeTab === 'darklab' ? "bg-brand-accent/10 text-brand-accent" : "text-brand-text/60 hover:bg-brand-bg hover:text-brand-text"
                  )}
                >
                  <Database size={18} /> DarkLab Content
                </button>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden">
              <div className="p-6 border-b border-brand-border flex justify-between items-center bg-brand-bg/50">
                <h2 className="text-xl font-bold">
                  {activeTab === 'home' ? 'Homepage Configuration' : 'DarkLab Pilots & Pipelines'}
                </h2>
                <div className="flex gap-3">
                  <button className="px-4 py-2 rounded-lg border border-brand-border text-sm font-bold text-brand-text/60 hover:bg-white transition-colors flex items-center gap-2">
                    <Eye size={16} /> Preview
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-bold hover:bg-brand-accent/90 transition-colors flex items-center gap-2"
                  >
                    {isSaving ? <CheckCircle2 size={16} /> : <Save size={16} />}
                    {isSaving ? 'Saved!' : 'Publish Changes'}
                  </button>
                </div>
              </div>

              <div className="p-8">
                {activeTab === 'home' ? (
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-sm font-bold uppercase tracking-widest opacity-40 mb-4">Hero Section</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold mb-2">Headline</label>
                          <input
                            type="text"
                            value={homeContent.heroTitle}
                            onChange={(e) => setHomeContent({...homeContent, heroTitle: e.target.value})}
                            className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-2">Subheadline</label>
                          <textarea
                            value={homeContent.heroSub}
                            onChange={(e) => setHomeContent({...homeContent, heroSub: e.target.value})}
                            className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent min-h-[100px]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold mb-2">Primary CTA</label>
                            <input
                              type="text"
                              value={homeContent.ctaPrimary}
                              onChange={(e) => setHomeContent({...homeContent, ctaPrimary: e.target.value})}
                              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold mb-2">Secondary CTA</label>
                            <input
                              type="text"
                              value={homeContent.ctaSecondary}
                              onChange={(e) => setHomeContent({...homeContent, ctaSecondary: e.target.value})}
                              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent"
                            />
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-sm font-bold uppercase tracking-widest opacity-40 mb-4">Manage Pilots</h3>
                      <div className="space-y-4">
                        {ALL_PILOTS.map((pilot, idx) => (
                          <div key={idx} className="border border-brand-border rounded-2xl p-6 hover:border-brand-accent/30 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h4 className="font-bold text-lg">{pilot.name}</h4>
                                <p className="text-sm text-brand-text/60">{pilot.description}</p>
                              </div>
                              <button className="px-3 py-1.5 bg-brand-bg rounded-lg text-xs font-bold hover:bg-brand-border transition-colors">
                                Edit Pipeline
                              </button>
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-2">
                              {pilot.stages.map((stage, sIdx) => (
                                <div key={sIdx} className="shrink-0 px-3 py-1.5 bg-brand-bg border border-brand-border rounded-lg text-xs font-medium flex items-center gap-2">
                                  <span className="w-4 h-4 rounded-full bg-brand-text/10 flex items-center justify-center text-[10px]">{sIdx + 1}</span>
                                  {stage.title}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                    
                    <section className="bg-slate-900 text-slate-300 p-6 rounded-2xl font-mono text-xs overflow-x-auto">
                      <div className="mb-4 text-brand-accent font-bold">// Proposed Architecture & Data Models</div>
                      <pre>
{`/**
 * Architecture Proposal:
 * - Frontend: React (Vite) + Tailwind CSS + Framer Motion
 * - Backend: Node.js + Express (REST API)
 * - Database: PostgreSQL (via Prisma ORM) or MongoDB
 * - Auth: JWT-based authentication with bcrypt for passwords
 *
 * Example Endpoints:
 * GET  /api/content/homepage     -> Fetch homepage content
 * PUT  /api/content/homepage     -> Update homepage content (Admin only)
 * GET  /api/darklab/pilots       -> Fetch all pilots and stages
 * POST /api/darklab/pilots       -> Create new pilot
 * PUT  /api/darklab/pilots/:id   -> Update pilot (including stage order)
 */

// Data Models
interface HomepageContent {
  id: string;
  heroTitle: string;
  heroSubheadline: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  features: FeatureBlock[];
}

interface DarkLabPilot {
  id: string;
  name: string;
  description: string;
  stages: DarkLabStage[]; // Ordered array
  metrics: DarkLabMetric[];
}

interface DarkLabStage {
  id: string;
  type: string; // e.g., 'potentiostat', 'laser-synthesis'
  title: string;
  description: string;
  icon: string;
  parameters: Record<string, string | number>;
}`}
                      </pre>
                    </section>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
