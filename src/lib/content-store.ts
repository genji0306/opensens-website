/**
 * Simple localStorage-backed content store for admin CMS.
 * Phase 2 replaces this with API calls to a backend.
 */

const STORAGE_KEY = 'opensens_cms_content';

export interface HomeContent {
  heroTitle: string;
  heroSub: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

interface ContentStore {
  home: HomeContent;
  updatedAt: string | null;
}

const DEFAULTS: ContentStore = {
  home: {
    heroTitle: 'AI-Driven Laboratory Automation',
    heroSub: 'From hypothesis to discovery — autonomous agents design, run, and optimize your experiments 24/7 on modular open-source hardware.',
    ctaPrimary: 'Watch Darklab in Action',
    ctaSecondary: 'Explore Research Projects',
  },
  updatedAt: null,
};

export function loadContent(): ContentStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function saveContent(content: Partial<ContentStore>): void {
  const current = loadContent();
  const updated = { ...current, ...content, updatedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function resetContent(): void {
  localStorage.removeItem(STORAGE_KEY);
}
