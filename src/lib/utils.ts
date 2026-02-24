import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnail: string;
  demoUrl: string;
  isPublic: boolean;
}

export interface Product {
  id: string;
  name: string;
  highlights: string[];
  status: 'In stock' | 'Pre-order' | 'Pilot';
  price: string;
  category: 'Instrumentation' | 'Imaging' | 'Microfluidics' | 'Accessories';
  image: string;
}

export const SEED_PROJECTS: Project[] = [
  {
    id: 'velo-c2x',
    title: 'OpenSens Velo C2X',
    description: 'Mobility, Sensing, Analytics platform for urban telemetry.',
    tags: ['Mobility', 'Sensing', 'Analytics'],
    thumbnail: 'https://picsum.photos/seed/velo/800/600',
    demoUrl: '#',
    isPublic: true,
  },
  {
    id: 'eit',
    title: 'OpenSens EIT',
    description: 'Multi-electrode impedance acquisition enabling imaging workflows.',
    tags: ['EIT', 'EIS', 'Imaging'],
    thumbnail: 'https://picsum.photos/seed/eit/800/600',
    demoUrl: '#',
    isPublic: true,
  },
  {
    id: 'oeps',
    title: 'OpenSens OEPS',
    description: 'Core electrochemical techniques, real-time control and plotting.',
    tags: ['Electrochemistry', 'Instrumentation'],
    thumbnail: 'https://picsum.photos/seed/oeps/800/600',
    demoUrl: '#',
    isPublic: true,
  },
  {
    id: 'noc',
    title: 'OpenSens NOC',
    description: 'Monitoring, reporting, and operational insight layer for energy systems.',
    tags: ['Platform', 'Energy', 'Reporting'],
    thumbnail: 'https://picsum.photos/seed/noc/800/600',
    demoUrl: '#',
    isPublic: true,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'oeps-kit',
    name: 'OpenSens OEPS',
    highlights: ['High precision potentiostat', 'USB/BLE connectivity', 'Real-time plotting'],
    status: 'In stock',
    price: 'Request Quote',
    category: 'Instrumentation',
    image: 'https://picsum.photos/seed/oeps-prod/400/400',
  },
  {
    id: 'eit-kit',
    name: 'OpenSens EIT Kit',
    highlights: ['16-channel acquisition', 'Imaging software included', 'Modular design'],
    status: 'Pre-order',
    price: 'Request Quote',
    category: 'Imaging',
    image: 'https://picsum.photos/seed/eit-prod/400/400',
  },
  {
    id: 'p-pump',
    name: 'Microfluidic P-Pump',
    highlights: ['Precision pressure control', 'Compact footprint', 'Low pulsation'],
    status: 'Pilot',
    price: 'Request Quote',
    category: 'Microfluidics',
    image: 'https://picsum.photos/seed/pump/400/400',
  },
  {
    id: 'acc-kit',
    name: 'Electrode & Sensor Accessories',
    highlights: ['Gold/Platinum electrodes', 'Low-noise cables', 'Custom connectors'],
    status: 'In stock',
    price: '$299',
    category: 'Accessories',
    image: 'https://picsum.photos/seed/acc/400/400',
  },
  {
    id: 'cal-kit',
    name: 'Calibration Kit',
    highlights: ['NIST traceable', 'Automated routines', 'Multi-instrument support'],
    status: 'In stock',
    price: '$450',
    category: 'Instrumentation',
    image: 'https://picsum.photos/seed/cal/400/400',
  },
  {
    id: 'dev-bundle',
    name: 'Developer Bundle',
    highlights: ['OEPS + electrodes', 'Full cable set', 'SDK access'],
    status: 'Pre-order',
    price: 'Request Quote',
    category: 'Instrumentation',
    image: 'https://picsum.photos/seed/bundle/400/400',
  },
];
