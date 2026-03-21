<div align="center">

# OpenSens

**AI-Driven Laboratory Automation Platform**

Self-driving laboratories that autonomously design, run, and publish experiments.<br/>
Open-source sensing hardware + multi-agent AI.

[Live Site](https://opensens.io) &middot; [Darklab Demo](/darklab) &middot; [Research Projects](/projects)

</div>

---

## Overview

OpenSens builds self-driving laboratories. The **Darklab** platform combines modular open-source sensing hardware with multi-agent AI to autonomously design, run, and optimize experiments 24/7.

This repository contains the OpenSens website — a React 19 + Vite + TypeScript application that serves as the public-facing portal for the platform, its research projects, and interactive demo applications.

### What's Running

| Metric | Value |
|--------|-------|
| Pilot Pipelines | 3 (Biomedicine, High Entropy Alloy, Superconductor) |
| Superconductor Candidates | 2,781 discovered by AI agents |
| Crystal Structures | 102 validated |
| AI Agent Clusters | 4 devices (Mac mini M4) |
| Operation Mode | 24/7 autonomous |

---

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

**Prerequisites:** Node.js 20+

### Environment Variables

Copy `.env.example` to `.env.local` and set:

```
GEMINI_API_KEY=your-key-here
```

### Docker

```bash
docker build -t opensens-website .
docker run -p 80:80 opensens-website
```

---

## Site Architecture

```
opensens.io/
├── /                          Home — Darklab showcase, pilot pipelines, proof metrics
├── /darklab                   Interactive pipeline simulator (3 pilots)
├── /darklab/challenge         ML Challenge Analysis Engine (dark theme)
├── /projects                  R&D project hub — 4 project cards
│   ├── /projects/swarm        Agent Swarm sub-site
│   ├── /projects/damd         DAMD sub-site
│   ├── /projects/explorer     Academic Explorer sub-site
│   └── /projects/parallax     Parallax sub-site
├── /demo                      Project gallery with admin mode
├── /mall                      Hardware catalog + order flow
├── /admin                     Content management (login required)
└── /#contact                  Pilot Program application form
```

### Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Hero with video, proof bar, 3 pilot pipeline cards, R&D projects, hardware platform, live demos, research highlights, contact |
| `/darklab` | Darklab | Interactive pipeline simulator with 3 pilots (Biomedicine, HEA, Superconductor), real-time metrics, system log, agent hierarchy |
| `/darklab/challenge` | Challenge Analysis | nanoGPT speedrun analysis engine — 7 modules (problem, constraints, architecture, training, distributed, agents, estimates) |
| `/projects` | Projects Hub | 4 R&D project cards with metrics, architecture overview showing orchestration/compute/governance layers |
| `/projects/swarm` | Agent Swarm | Cluster diagram, 14 skills matrix, live DRVP event stream, campaign DAG, Paperclip governance |
| `/projects/damd` | DAMD | Interactive GIS map, 5-service architecture, financial scenarios, hardware support, sustainability |
| `/projects/explorer` | Academic Explorer | 11-agent pipeline, image gallery with lightbox, 8 animated videos, interactive HTML demos, sensor convergence |
| `/projects/parallax` | Parallax | 6-step pipeline, 5-round debate engine, debate replay timeline, 8 data sources, OSSR demo videos |
| `/demo` | Demo Gallery | Project showcase with admin mode toggle, modal details, add project form |
| `/mall` | Hardware Mall | Product catalog with sidebar filters, order drawer with 2-step flow |
| `/admin` | Admin Panel | Login-gated content editor for home page and Darklab configuration |

---

## Darklab Research Projects

### Agent Swarm

> Autonomous multi-agent research orchestration on a 4-device Mac mini cluster.

The Agent Swarm (OAS) is the core orchestration layer of Darklab. Four Mac minis connected via Tailscale mesh run specialized AI agents that collaborate on research campaigns — from literature review through simulation to paper drafting.

| Component | Detail |
|-----------|--------|
| **Devices** | Boss (MacBook), Leader (M4 16GB), Academic (M4 24GB), Experiment (M4 24GB) |
| **Orchestration** | OpenClaw WebSocket gateway + LangGraph swarm |
| **Governance** | Paperclip AI — per-agent budgets ($50/$30/$20 daily), approval gates, cost tracking |
| **Skills** | 14 dispatch skills across 3 agents (research, literature, DOE, paper, simulation, analysis, etc.) |
| **Events** | DRVP protocol — 22 event types streamed via Redis Pub/Sub |
| **Communication** | Telegram (human-visible), WebSocket (machine), Tailscale (network) |
| **Tests** | 361 passing across core (241), cluster (96), and office (24) |

**Campaign workflow:** Boss sends task via Telegram &rarr; Leader plans via Claude OPUS &rarr; Budget check (Paperclip) &rarr; Academic researches literature &rarr; Boss approval gate &rarr; Experiment runs simulation &rarr; Academic drafts paper &rarr; Leader synthesizes deliverables &rarr; Boss receives results.

**Demo:** `/demos/swarm/` — Interactive cluster diagram, skills matrix, live DRVP event stream, campaign DAG animation, governance dashboard.

---

### DAMD — Decentralized AI Micro Datacenter

> Distributed compute for local AI inference on Apple Silicon and NVIDIA hardware, targeting Vietnam and Southeast Asia.

DAMD is a 5-microservice platform that enables decentralized AI inference with renewable energy integration. It scores potential datacenter sites using a 7-layer GIS algorithm and includes a marketplace protocol for compute capacity trading.

| Component | Detail |
|-----------|--------|
| **Services** | Coordinator (:8200), Node Agent (:8100), Marketplace (:8300), Mapping (:8400), Dashboard (:8500) |
| **GIS Scoring** | 7 dimensions: energy, climate, cooling, connectivity, infrastructure, demand, context |
| **Sites** | 6 scored locations across Vietnam (Hanoi metro + HCMC + Da Nang) |
| **Context** | 19 SE Asia datacenters tracked, 5 submarine cable landing points |
| **Financial** | 6 deployment scenarios with break-even analysis and 5-year ROI projections |
| **Hardware** | Mac mini M4, Mac Studio M4 Max, NVIDIA DGX, Linux+CUDA |
| **Marketplace** | OpenClaw protocol — offers, requests, handshake matching, reputation (4-factor) |
| **Tests** | 276 passing across 7 packages |

**Tech stack:** Python, FastAPI, SQLite, Docker Compose, Ansible, Prometheus, Leaflet.

**Demo:** `/demos/damd/` — Interactive GIS map with clickable sites and layer filters, feasibility calculator, SE Asia datacenter context, cable connectivity.

---

### Academic Explorer

> Universal multi-agent material discovery and sensor interaction prediction platform.

Academic Explorer (OAE) uses an AlphaFold-inspired iterative refinement loop with 11 specialized AI agents to discover novel crystal structures, predict superconductor candidates, and model biosensor interactions.

| Component | Detail |
|-----------|--------|
| **Agents** | 11: Crystal Seed, Synthesis, Observer, Pressure, Crystal Builder, Global Design, GNN Predictor, XRD Bridge, Visualizer, Environment, Detective |
| **Discovery** | V3 RTAP: 0.9577 convergence score, 2,781 room-temperature superconductor candidates, 14 material families, 6 Tc mechanisms |
| **Data** | 313,190 GCD-ranked candidates, 102 CIF v2 crystal structures, 58K NEMAD magnetic materials |
| **Sensors** | 8 biosensor patterns (enzyme, aptamer, antibody, DNA, MIP, ionophore, peptide, lectin) on nano-gold SPE electrodes |
| **Visualization** | 3 Dash dashboards (:8050 monitor, :8051 RTAP, :8053 sensor), 3Dmol.js crystal viewer, Plotly charts |
| **Protocols** | discovery, structure_prediction, xrd_analysis, magnetic_study, rtap_exploration, verification |
| **Tests** | 791 passing across 22 files |

**Tech stack:** Python 3.11+, pymatgen, hyperopt, Dash, Plotly, TensorFlow, PyTorch, MEGNet, M3GNet.

**Demo:** `/demos/explorer/` — Interactive convergence charts, 3Dmol.js crystal viewer with 19 real structures, candidate scatter plot, sensor catalog browser, environmental scan curves.

---

### Parallax

> Multi-perspective research exploration through structured AI agent debates.

Parallax generates 20 specialized AI researcher agents that engage in 5-round structured debates to surface novel research ideas from 8 academic data sources. Full stance tracking, composite scoring, and automated experiment execution via the AI-Scientist pipeline.

| Component | Detail |
|-----------|--------|
| **Agents** | 20 per debate (Experimentalist, Theoretician, Skeptic, Futurist, Domain Expert, etc.) |
| **Data Sources** | 8: arXiv, Semantic Scholar, OpenAlex, bioRxiv, OpenReview, IEEE, ACM, Springer Nature |
| **Debate** | 5 rounds, ~100 turns, stance tracking (-1.0 to +1.0), consensus synthesis |
| **Output** | Ranked research ideas with interestingness/feasibility/novelty scores, AI-drafted papers |
| **Architecture** | OSSR (:5002 Flask, :3001 Vue), Agent Office (:5180 React + R3F), Social AI (:5003) |
| **Database** | SQLite with 26 tables (papers, topics, simulations, agents, stances, ideas, experiments) |
| **API** | 72+ Flask endpoints, Server-Sent Events for real-time streaming |

**Pipeline:** Paper ingestion (8 sources) &rarr; Topic mapping &rarr; Agent generation (20 specialists) &rarr; 5-round debate &rarr; Research idea extraction &rarr; AI-Scientist experiment execution.

**Demo:** `/demos/parallax/` — 7 real debate runs, agent expertise radar charts, full transcript viewer with stance bars, research idea cards with scoring, consensus synthesis panel, SVG research landscape.

---

## Interactive Demo Apps

Each project includes a standalone demo app — zero-dependency HTML+JS pages that load real data from actual project runs. No backend required.

| Demo | URL | Tech | Data |
|------|-----|------|------|
| Academic Explorer | `/demos/explorer/` | Plotly.js + 3Dmol.js | 50 candidates, 19 crystal structures, convergence history |
| Parallax | `/demos/parallax/` | Plotly.js | 7 debate runs, 20-agent rosters, 21 research ideas |
| DAMD | `/demos/damd/` | Plotly.js + SVG | 6 scored sites, 19 datacenters, 5 cables, 6 feasibility scenarios |
| Agent Swarm | `/demos/swarm/` | Vanilla JS + SVG | Cluster topology, 14 skills, DRVP stream, campaign DAG |

---

## Project Structure

```
opensens-website/
├── public/
│   ├── demos/                      Standalone demo apps (4 projects)
│   │   ├── explorer/               Academic Explorer demo + data/
│   │   ├── parallax/               Parallax debate demo + data/
│   │   ├── damd/                   DAMD GIS + feasibility demo + data/
│   │   └── swarm/                  Agent Swarm cluster demo
│   └── media/
│       ├── images/                 27 research result images (V1/V2/V3 RTAP)
│       └── interactive/            7 HTML demos (crystal explorer, dashboard)
├── src/
│   ├── App.tsx                     Router with React.lazy() code splitting
│   ├── main.tsx                    Entry point
│   ├── index.css                   Tailwind config + design tokens
│   ├── components/
│   │   ├── Navbar.tsx              Projects dropdown (desktop + mobile)
│   │   ├── Footer.tsx              5-column footer with project links
│   │   ├── ClusterDiagram.tsx      Animated SVG cluster topology
│   │   ├── DRVPStream.tsx          Live event stream simulation
│   │   ├── GISMap.tsx              Interactive SVG site scoring map
│   │   ├── DebateTimeline.tsx      Debate replay with stance tracking
│   │   └── SEOHead.tsx             Dynamic meta/OpenGraph tags
│   ├── pages/
│   │   ├── Home.tsx                Landing page (pilot pipelines, proof bar)
│   │   ├── Darklab.tsx             Pipeline simulator (3 pilots)
│   │   ├── ChallengeAnalysis.tsx   ML challenge analysis engine
│   │   ├── Projects.tsx            R&D project hub
│   │   ├── Demo.tsx                Project gallery
│   │   ├── Mall.tsx                Hardware catalog
│   │   ├── Admin.tsx               Content management
│   │   └── projects/
│   │       ├── Swarm.tsx           Agent Swarm sub-page
│   │       ├── DAMD.tsx            DAMD sub-page
│   │       ├── Explorer.tsx        Academic Explorer sub-page
│   │       └── Parallax.tsx        Parallax sub-page
│   └── lib/
│       ├── utils.ts                Utilities, types, seed data
│       └── darklab-data.ts         3 pilot pipeline definitions
├── .github/workflows/build.yml     CI: Docker build + GHCR publish
├── Dockerfile                      Multi-stage (Node build → Nginx serve)
├── package.json                    Dependencies
├── tsconfig.json                   TypeScript config
└── vite.config.ts                  Vite + Tailwind + React
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 19, TypeScript, Vite 6 |
| **Styling** | Tailwind CSS v4, glass morphism, custom design tokens |
| **Animation** | Framer Motion (motion/react) |
| **Icons** | Lucide React |
| **Routing** | React Router v7 with lazy loading |
| **Charts** | Plotly.js (demos), Recharts-compatible |
| **3D** | 3Dmol.js (crystal viewer in Explorer demo) |
| **Fonts** | Inter (body), JetBrains Mono (technical/code) |
| **Deployment** | Docker (Nginx), GitHub Actions, GHCR |

### Design System

| Token | Value |
|-------|-------|
| Brand accent | `#06b6d4` (Cyan-500) |
| Background | `#fcfcfc` (Off-white) |
| Text | `#0f172a` (Slate-900) |
| Border | `#e2e8f0` (Slate-200) |
| Project: Swarm | Cyan `#06b6d4` |
| Project: DAMD | Emerald `#10b981` |
| Project: Explorer | Violet `#8b5cf6` |
| Project: Parallax | Amber `#f59e0b` |

---

## Build & Deploy

### Production Build

```bash
npm run build    # Output: dist/ (code-split chunks)
npm run preview  # Preview at localhost:4173
```

Build output (code-split per route):

| Chunk | Size | gzip |
|-------|------|------|
| `index` (shared) | 433 KB | 135 KB |
| `Swarm` | 19 KB | 5.5 KB |
| `Parallax` | 17 KB | 5.0 KB |
| `Explorer` | 17 KB | 4.5 KB |
| `Darklab` | 15 KB | 4.4 KB |
| `DAMD` | 15 KB | 4.6 KB |
| `ChallengeAnalysis` | 14 KB | 5.1 KB |
| Other pages | 7-11 KB each | 2-3 KB |

### Docker

```bash
# Build
docker build -t opensens-website .

# Run
docker run -p 80:80 opensens-website

# Or via Docker Compose
docker compose up
```

### CI/CD

GitHub Actions (`.github/workflows/build.yml`) automatically:
1. Builds Docker image on push to `main`
2. Publishes to GitHub Container Registry (`ghcr.io`)
3. Caches builder stage (only rebuilds when `package*.json` changes)

---

## Contributing

1. Create a feature branch: `git checkout -b feat/your-feature`
2. Make changes and verify: `npm run build`
3. Push and open a PR against `main`

### Adding a New Project Sub-Page

1. Create `src/pages/projects/YourProject.tsx` (follow Swarm/DAMD pattern)
2. Add lazy import + route in `src/App.tsx`
3. Add to navbar dropdown in `src/components/Navbar.tsx`
4. Add to footer in `src/components/Footer.tsx`
5. Add to Projects hub in `src/pages/Projects.tsx`
6. Optionally add a standalone demo in `public/demos/your-project/`

### Adding a Standalone Demo

Follow the pattern established in `public/demos/explorer/`:
1. Create `public/demos/your-project/index.html` (single HTML file, CDN deps only)
2. Create `public/demos/your-project/data/` with JSON snapshots from your project
3. Add "Open Live Demo" button on the project sub-page

---

## License

All rights reserved. OpenSens 2026.
