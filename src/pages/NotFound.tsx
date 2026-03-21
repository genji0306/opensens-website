import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-brand-bg">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md px-4"
      >
        <div className="text-8xl font-bold font-mono text-brand-accent/20 mb-4">404</div>
        <h1 className="text-2xl font-bold mb-3">Page not found</h1>
        <p className="text-brand-text/50 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/"
            className="bg-brand-text text-white px-6 py-3 rounded-full font-semibold hover:bg-brand-text/90 transition-all flex items-center gap-2"
          >
            <Home size={18} /> Home
          </Link>
          <Link
            to="/projects"
            className="border border-brand-border px-6 py-3 rounded-full font-semibold hover:bg-white transition-all flex items-center gap-2"
          >
            Projects
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
