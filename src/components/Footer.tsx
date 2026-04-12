import { Activity, Facebook, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-brand-border pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center text-white">
                <Activity size={18} />
              </div>
              <span className="text-lg font-bold tracking-tighter">OpenSens</span>
            </Link>
            <p className="text-sm text-brand-text/60 leading-relaxed mb-6">
              Advanced Sensing Platform for Physical AI. Modular hardware integrated with real-time analytics for research and industry.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://www.facebook.com/loading3d" target="_blank" rel="noreferrer" className="p-2 rounded-full border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all">
                <Facebook size={18} />
              </a>
              <a href="#" className="p-2 rounded-full border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all">
                <Linkedin size={18} />
              </a>
              <a href="#" className="p-2 rounded-full border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all">
                <Github size={18} />
              </a>
              <a href="mailto:contact@opensens.io" className="p-2 rounded-full border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-6">Platform</h4>
            <ul className="space-y-4">
              <li><Link to="/mall" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Hardware Mall</Link></li>
              <li><Link to="/darklab" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Darklab AI</Link></li>
              <li><Link to="/#contact" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Contact Sales</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-6">Projects</h4>
            <ul className="space-y-4">
              <li><Link to="/projects/swarm" className="text-sm text-brand-text/60 hover:text-cyan-500 transition-colors">Agent Swarm</Link></li>
              <li><Link to="/projects/damd" className="text-sm text-brand-text/60 hover:text-emerald-500 transition-colors">DAMD</Link></li>
              <li><Link to="/projects/explorer" className="text-sm text-brand-text/60 hover:text-violet-500 transition-colors">Academic Explorer</Link></li>
              <li><Link to="/projects/parallax" className="text-sm text-brand-text/60 hover:text-amber-500 transition-colors">Parallax</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-6">Company</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">About Us</a></li>
              <li><a href="#" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Partnerships</a></li>
              <li><a href="#" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Careers</a></li>
              <li><a href="#" className="text-sm text-brand-text/60 hover:text-brand-accent transition-colors">Press Kit</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-6">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-brand-text/60">
                <MapPin size={18} className="shrink-0 text-brand-accent" />
                <span>530 Nguyen Khoai<br />Vinh Hung ward, Hanoi, Vietnam</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-brand-text/60">
                <Mail size={18} className="shrink-0 text-brand-accent" />
                <span>steve@opensens.io</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-brand-text/60">
                <Facebook size={18} className="shrink-0 text-brand-accent" />
                <a href="https://www.facebook.com/loading3d" target="_blank" rel="noreferrer" className="hover:text-brand-accent transition-colors">
                  facebook.com/loading3d
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-brand-text/40">
            &copy; {new Date().getFullYear()} OpenSens. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-brand-text/40 hover:text-brand-text/60 transition-colors">Privacy Policy</a>
            <a href="#" className="text-xs text-brand-text/40 hover:text-brand-text/60 transition-colors">Terms of Service</a>
            <a href="#" className="text-xs text-brand-text/40 hover:text-brand-text/60 transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
