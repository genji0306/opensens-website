import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, ArrowRight, Save, Eye, CheckCircle2, FileText, Database, LayoutDashboard, LogOut, Clock, AlertTriangle, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { ALL_PILOTS } from '../lib/darklab-data';
import { useAuth } from '../lib/auth';
import { loadContent, saveContent, resetContent, HomeContent } from '../lib/content-store';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60_000; // 1 minute

export default function Admin() {
  const { isAuthenticated, email, login, logout, sessionMinutesRemaining } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'darklab'>('home');
  const [isSaving, setIsSaving] = useState(false);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Content State — loaded from localStorage, persisted on save
  const stored = loadContent();
  const [homeContent, setHomeContent] = useState<HomeContent>(stored.home);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(stored.updatedAt);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Check lockout
    if (lockedUntil && Date.now() < lockedUntil) {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      setLoginError(`Too many attempts. Try again in ${remaining}s.`);
      return;
    }

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Please enter both email and password.');
      return;
    }

    setIsLoggingIn(true);

    try {
      const success = await login(loginEmail, loginPassword);
      if (success) {
        setLoginAttempts(0);
        setLockedUntil(null);
      } else {
        const attempts = loginAttempts + 1;
        setLoginAttempts(attempts);

        if (attempts >= MAX_LOGIN_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCKOUT_DURATION_MS);
          setLoginError(`Account locked. Too many failed attempts. Try again in 60 seconds.`);
        } else {
          setLoginError(`Invalid credentials. ${MAX_LOGIN_ATTEMPTS - attempts} attempts remaining.`);
        }
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    saveContent({ home: homeContent });
    setLastSavedAt(new Date().toISOString());
    setTimeout(() => setIsSaving(false), 1000);
  };

  const handleReset = () => {
    if (window.confirm('Reset all content to defaults? This cannot be undone.')) {
      resetContent();
      const defaults = loadContent();
      setHomeContent(defaults.home);
      setLastSavedAt(null);
    }
  };

  // ─── Login Screen ───
  if (!isAuthenticated) {
    const isLocked = lockedUntil !== null && Date.now() < lockedUntil;

    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-brand-border overflow-hidden"
        >
          <div className="p-8 bg-brand-text text-white text-center">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield size={24} className="text-brand-accent" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Admin Portal</h1>
            <p className="text-white/60 text-sm">Authenticated access to content management.</p>
          </div>
          <div className="p-8">
            <form ref={formRef} onSubmit={handleLogin} className="space-y-6">
              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700"
                >
                  <AlertTriangle size={18} className="shrink-0" />
                  {loginError}
                </motion.div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider opacity-60">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-text/40" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    placeholder="steve@opensens.io"
                    required
                    disabled={isLocked}
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider opacity-60">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-text/40" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    placeholder="••••••••"
                    required
                    disabled={isLocked}
                    autoComplete="current-password"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLocked || isLoggingIn}
                className={cn(
                  "w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                  isLocked
                    ? "bg-brand-border text-brand-text/40 cursor-not-allowed"
                    : "bg-brand-text text-white hover:bg-brand-text/90"
                )}
              >
                {isLoggingIn ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isLocked ? (
                  <>
                    <Lock size={18} /> Locked
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-brand-border">
              <p className="text-xs text-brand-text/40 text-center">
                Session expires after 30 minutes of inactivity.
                {loginAttempts > 0 && !isLocked && (
                  <span className="block mt-1 text-amber-600">
                    {loginAttempts}/{MAX_LOGIN_ATTEMPTS} failed attempts
                  </span>
                )}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Authenticated Admin Panel ───
  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-3xl p-6 border border-brand-border sticky top-32 shadow-sm">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-brand-border">
                <div className="w-10 h-10 bg-brand-text rounded-xl flex items-center justify-center text-white">
                  <LayoutDashboard size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold text-sm">Dashboard</h2>
                  <span className="text-xs text-brand-text/60 truncate block">{email}</span>
                </div>
              </div>

              {/* Session info */}
              {sessionMinutesRemaining !== null && (
                <div className="flex items-center gap-2 px-3 py-2 mb-4 rounded-lg bg-brand-bg text-xs text-brand-text/50">
                  <Clock size={12} />
                  Session: {sessionMinutesRemaining} min remaining
                </div>
              )}

              <nav className="space-y-2 mb-6">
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

              {/* Logout */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500/70 hover:bg-red-50 hover:text-red-600 transition-all"
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden">
              <div className="p-6 border-b border-brand-border flex justify-between items-center bg-brand-bg/50">
                <h2 className="text-xl font-bold">
                  {activeTab === 'home' ? 'Homepage Configuration' : 'DarkLab Pilots & Pipelines'}
                </h2>
                <div className="flex items-center gap-3">
                  {lastSavedAt && (
                    <span className="text-xs text-brand-text/40 hidden md:block">
                      Last saved: {new Date(lastSavedAt).toLocaleTimeString()}
                    </span>
                  )}
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 rounded-lg border border-brand-border text-sm font-bold text-brand-text/60 hover:bg-white transition-colors"
                  >
                    Reset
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
