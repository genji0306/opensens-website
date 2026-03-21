import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider, isAdminEnabled } from './lib/auth';

// Eager load Home for fast first paint
import Home from './pages/Home';

// Lazy load all other pages for code splitting
const Demo = lazy(() => import('./pages/Demo'));
const Mall = lazy(() => import('./pages/Mall'));
const Darklab = lazy(() => import('./pages/Darklab'));
const Admin = lazy(() => import('./pages/Admin'));
const Projects = lazy(() => import('./pages/Projects'));
const Swarm = lazy(() => import('./pages/projects/Swarm'));
const DAMD = lazy(() => import('./pages/projects/DAMD'));
const Explorer = lazy(() => import('./pages/projects/Explorer'));
const Parallax = lazy(() => import('./pages/projects/Parallax'));
const ChallengeAnalysis = lazy(() => import('./pages/ChallengeAnalysis'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-brand-text/40 font-medium">Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  const adminEnabled = isAdminEnabled();

  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen selection:bg-brand-accent/30 selection:text-brand-text">
          <ScrollToTop />
          <Navbar />
          <main className="flex-grow">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/demo" element={<Demo />} />
                <Route path="/mall" element={<Mall />} />
                <Route path="/darklab" element={<Darklab />} />
                <Route path="/darklab/challenge" element={<ChallengeAnalysis />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/swarm" element={<Swarm />} />
                <Route path="/projects/damd" element={<DAMD />} />
                <Route path="/projects/explorer" element={<Explorer />} />
                <Route path="/projects/parallax" element={<Parallax />} />
                {/* Admin route: only rendered if admin is enabled for this build */}
                {adminEnabled ? (
                  <Route path="/admin" element={<Admin />} />
                ) : (
                  <Route path="/admin" element={<Navigate to="/" replace />} />
                )}
                {/* 404 catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}
