import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronRight, ChevronDown, Activity, Bot, Server, Atom, MessageSquare, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth, isAdminEnabled } from '../lib/auth';

const projectItems = [
  { name: 'Agent Swarm', path: '/projects/swarm', icon: <Bot size={16} />, accent: 'text-cyan-500' },
  { name: 'DAMD', path: '/projects/damd', icon: <Server size={16} />, accent: 'text-emerald-500' },
  { name: 'Academic Explorer', path: '/projects/explorer', icon: <Atom size={16} />, accent: 'text-violet-500' },
  { name: 'Parallax', path: '/projects/parallax', icon: <MessageSquare size={16} />, accent: 'text-amber-500' },
];

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Projects', path: '/projects', hasDropdown: true },
  { name: 'Demo', path: '/demo' },
  { name: 'Mall', path: '/mall' },
  { name: 'Darklab', path: '/darklab' },
  { name: 'Contact', path: '/#contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProjectsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setProjectsOpen(false);
    setIsOpen(false);
  }, [location.pathname]);

  const handleContactClick = (e: React.MouseEvent) => {
    if (location.pathname === '/') {
      e.preventDefault();
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isProjectRoute = location.pathname.startsWith('/projects');
  const { isAuthenticated } = useAuth();
  const showAdmin = isAdminEnabled() && isAuthenticated;

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
        scrolled
          ? 'bg-white/80 backdrop-blur-lg border-brand-border py-3 shadow-sm'
          : 'bg-transparent border-transparent py-5'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-brand-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-accent/20 group-hover:scale-105 transition-transform">
              <Activity size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tighter leading-none">OpenSens</span>
              <span className="text-[10px] uppercase tracking-widest opacity-60 font-medium">Advanced Sensing</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navItems.map((item) => (
                item.hasDropdown ? (
                  <div key={item.name} ref={dropdownRef} className="relative">
                    <button
                      onClick={() => setProjectsOpen(!projectsOpen)}
                      className={cn(
                        'text-sm font-medium transition-colors hover:text-brand-accent flex items-center gap-1',
                        isProjectRoute ? 'text-brand-accent' : 'text-brand-text/70'
                      )}
                    >
                      {item.name}
                      <ChevronDown size={14} className={cn('transition-transform', projectsOpen && 'rotate-180')} />
                    </button>

                    <AnimatePresence>
                      {projectsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 mt-3 w-64 bg-white rounded-2xl border border-brand-border shadow-xl overflow-hidden"
                        >
                          <div className="p-2">
                            <Link
                              to="/projects"
                              className="block px-4 py-3 text-sm font-semibold text-brand-text hover:bg-brand-bg rounded-xl transition-colors"
                            >
                              All Projects
                            </Link>
                            <div className="h-[1px] bg-brand-border my-1" />
                            {projectItems.map((proj) => (
                              <Link
                                key={proj.name}
                                to={proj.path}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-brand-text/70 hover:text-brand-text hover:bg-brand-bg rounded-xl transition-colors"
                              >
                                <span className={proj.accent}>{proj.icon}</span>
                                {proj.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={item.name === 'Contact' ? handleContactClick : undefined}
                    className={cn(
                      'text-sm font-medium transition-colors hover:text-brand-accent',
                      location.pathname === item.path ? 'text-brand-accent' : 'text-brand-text/70'
                    )}
                  >
                    {item.name}
                  </Link>
                )
              ))}
            </div>
            <div className="h-6 w-[1px] bg-brand-border" />
            <div className="flex items-center gap-4">
              {showAdmin && (
                <Link to="/admin" className="text-sm font-semibold text-brand-accent/70 hover:text-brand-accent transition-colors flex items-center gap-1">
                  <Settings size={14} /> Admin
                </Link>
              )}
              <Link to="/demo" className="text-sm font-semibold text-brand-text/80 hover:text-brand-accent transition-colors">
                Partner With Us
              </Link>
              <Link
                to="/demo"
                className="bg-brand-text text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-text/90 transition-all hover:shadow-lg active:scale-95 flex items-center gap-2"
              >
                Request a Demo
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-brand-text/70 hover:text-brand-text"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-brand-border overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navItems.map((item) => (
                item.hasDropdown ? (
                  <div key={item.name}>
                    <button
                      onClick={() => setMobileProjectsOpen(!mobileProjectsOpen)}
                      className="w-full flex items-center justify-between px-3 py-4 text-base font-medium text-brand-text/70 hover:text-brand-accent hover:bg-brand-bg rounded-xl transition-all"
                    >
                      Projects
                      <ChevronDown size={16} className={cn('transition-transform', mobileProjectsOpen && 'rotate-180')} />
                    </button>
                    <AnimatePresence>
                      {mobileProjectsOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pl-4 space-y-1 overflow-hidden"
                        >
                          <Link
                            to="/projects"
                            onClick={() => setIsOpen(false)}
                            className="block px-3 py-3 text-sm font-semibold text-brand-text/70 hover:text-brand-accent rounded-xl"
                          >
                            All Projects
                          </Link>
                          {projectItems.map((proj) => (
                            <Link
                              key={proj.name}
                              to={proj.path}
                              onClick={() => setIsOpen(false)}
                              className="flex items-center gap-3 px-3 py-3 text-sm text-brand-text/60 hover:text-brand-accent rounded-xl"
                            >
                              <span className={proj.accent}>{proj.icon}</span>
                              {proj.name}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={(e) => {
                      setIsOpen(false);
                      if (item.name === 'Contact') handleContactClick(e);
                    }}
                    className="block px-3 py-4 text-base font-medium text-brand-text/70 hover:text-brand-accent hover:bg-brand-bg rounded-xl transition-all"
                  >
                    {item.name}
                  </Link>
                )
              ))}
              <div className="pt-4 flex flex-col gap-3">
                <Link
                  to="/demo"
                  onClick={() => setIsOpen(false)}
                  className="w-full bg-brand-text text-white px-5 py-4 rounded-xl text-center font-semibold"
                >
                  Request a Demo
                </Link>
                <Link
                  to="/demo"
                  onClick={() => setIsOpen(false)}
                  className="w-full border border-brand-border px-5 py-4 rounded-xl text-center font-semibold text-brand-text/70"
                >
                  Partner With Us
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
