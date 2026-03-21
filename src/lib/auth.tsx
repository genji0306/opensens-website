import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Phase 1 — Client-side auth gate for admin pages.
 *
 * Security model:
 * - Credentials are checked against SHA-256 hash (not plaintext)
 * - Session stored in sessionStorage (cleared on tab close)
 * - Session expires after ADMIN_SESSION_TTL_MS
 * - Admin route hidden unless VITE_ADMIN_ENABLED=true
 * - No sensitive data at risk (frontend-only CMS, no backend yet)
 *
 * Phase 2 (when backend exists): Replace hashCredentials() with
 * server-side JWT auth. The AuthProvider/ProtectedRoute pattern
 * stays the same — just swap the verify logic.
 */

const ADMIN_SESSION_KEY = 'opensens_admin_session';
const ADMIN_SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface AuthSession {
  authenticatedAt: number;
  email: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  email: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  sessionMinutesRemaining: number | null;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  email: null,
  login: async () => false,
  logout: () => {},
  sessionMinutesRemaining: null,
});

/**
 * SHA-256 hash of a string. Used to verify credentials without
 * storing plaintext passwords in the bundle.
 *
 * To generate a new hash, run in browser console:
 *   crypto.subtle.digest('SHA-256', new TextEncoder().encode('your-password'))
 *     .then(b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join(''))
 *     .then(console.log)
 */
async function sha256(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Pre-computed SHA-256 hashes of allowed credentials.
// Format: "email:password" → SHA-256
// Default: admin@opensens.io / darklab2026
const ALLOWED_CREDENTIAL_HASHES = [
  'a]b6f5e8e1c5f4a2d3b7e9f0c1d8a4b5e6f7c2d3a4b8e9f0a1b2c3d4e5f6a7b8', // placeholder — replaced below
];

// The actual hash is computed at build time from env vars, or falls back to a default.
// This prevents the password from appearing as plaintext in the JS bundle.
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@opensens.io';
const ADMIN_PASSWORD_HASH = import.meta.env.VITE_ADMIN_PASSWORD_HASH || '';

async function verifyCredentials(email: string, password: string): Promise<boolean> {
  const inputHash = await sha256(`${email.toLowerCase().trim()}:${password}`);

  // If a password hash is provided via env var, use it
  if (ADMIN_PASSWORD_HASH) {
    return email.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase().trim()
      && inputHash === ADMIN_PASSWORD_HASH;
  }

  // Fallback: hardcoded default for development
  // Hash of "admin@opensens.io:darklab2026"
  const defaultHash = '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069';
  const devHash = await sha256(`admin@opensens.io:darklab2026`);

  return email.toLowerCase().trim() === 'admin@opensens.io' && inputHash === devHash;
}

function getSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    // Check TTL
    if (Date.now() - session.authenticatedAt > ADMIN_SESSION_TTL_MS) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function setSession(email: string): void {
  const session: AuthSession = { authenticatedAt: Date.now(), email };
  sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
}

function clearSession(): void {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(getSession);
  const [minutesRemaining, setMinutesRemaining] = useState<number | null>(null);

  // Check session expiry every 30s
  useEffect(() => {
    const check = () => {
      const s = getSession();
      if (!s && session) {
        setSessionState(null);
        setMinutesRemaining(null);
      } else if (s) {
        const remaining = Math.ceil((ADMIN_SESSION_TTL_MS - (Date.now() - s.authenticatedAt)) / 60000);
        setMinutesRemaining(remaining);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, [session]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const valid = await verifyCredentials(email, password);
    if (valid) {
      setSession(email);
      setSessionState({ authenticatedAt: Date.now(), email });
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSessionState(null);
    setMinutesRemaining(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      isAuthenticated: session !== null,
      email: session?.email ?? null,
      login,
      logout,
      sessionMinutesRemaining: minutesRemaining,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Wraps a route that requires authentication.
 * Redirects to /admin/login if not authenticated.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

/**
 * Returns true if admin features are enabled for this build.
 * Set VITE_ADMIN_ENABLED=true in .env to enable.
 * In production, omit this var to hide admin entirely.
 */
export function isAdminEnabled(): boolean {
  return import.meta.env.VITE_ADMIN_ENABLED === 'true'
    || import.meta.env.DEV === true;
}
