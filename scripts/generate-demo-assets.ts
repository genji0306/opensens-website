import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

type AnyJson = Record<string, any> | any[];

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(scriptDir, '..');
const oaeRoot = path.resolve(websiteRoot, '../../Opensens Academic Explorer');
const parallaxRoot = path.resolve(websiteRoot, '../../Opensens Parallax/Parallax-V2');

const oaeDataRoot = path.join(oaeRoot, 'data');
const websiteDemoRoot = path.join(websiteRoot, 'public', 'demos');

function numberValue(value: unknown, fallback = 0): number {
  const n = typeof value === 'string' ? Number(value) : (value as number);
  return Number.isFinite(n) ? n : fallback;
}

function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function familyFromPatternId(patternId: string): string {
  return patternId.replace(/-\d+$/, '');
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];
    if (ch === '"') {
      if (quoted && next === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (ch === ',' && !quoted) {
      out.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  out.push(current);
  return out.map((field) => field.trim());
}

function parseCsv(text: string): Array<Record<string, string>> {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return [];
  const headers = splitCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    return headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = cells[index] ?? '';
      return acc;
    }, {});
  });
}

async function readJson<T = AnyJson>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
}

async function writeJson(dir: string, filename: string, data: unknown): Promise<void> {
  await ensureDir(dir);
  await writeFile(path.join(dir, filename), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function computeCandidateScore(row: Record<string, string>, maxTc: number): number {
  const tc = numberValue(row.predicted_Tc_K);
  const stability = numberValue(row.stability_confidence);
  const mechanismConfidence = numberValue(row.mechanism_confidence);
  const pressurePenalty = clamp(numberValue(row.pressure_GPa) / 250, 0, 1);
  const hullPenalty = clamp(numberValue(row.energy_above_hull_meV) / 100, 0, 1);

  return round(
    0.45 * clamp(tc / maxTc) +
      0.2 * stability +
      0.15 * mechanismConfidence +
      0.1 * (1 - pressurePenalty) +
      0.1 * (1 - hullPenalty),
    4,
  );
}

async function buildExplorerData() {
  const finalReport = await readJson<Record<string, any>>(
    path.join(oaeDataRoot, 'reports', 'final_report.json'),
    {},
  );
  const convergenceHistory = await readJson<any[]>(
    path.join(oaeDataRoot, 'reports', 'convergence_history.json'),
    [],
  );
  const candidateCsv = await readFile(path.join(oaeDataRoot, 'novel_candidates', 'candidates_iteration_000.csv'), 'utf8');
  const candidatesRaw = parseCsv(candidateCsv);
  const maxTc = Math.max(...candidatesRaw.map((row) => numberValue(row.predicted_Tc_K, 0)), 1);

  const candidates = candidatesRaw
    .map((row, index) => {
      const predictedTc = numberValue(row.predicted_Tc_K);
      const ambientTc = numberValue(row.ambient_pressure_Tc_K, predictedTc);
      const score = computeCandidateScore(row, maxTc);
      const family = familyFromPatternId(row.pattern_id || `candidate-${index + 1}`);

      return {
        rank: index + 1,
        candidate_id: row.structure_id,
        pattern_id: row.pattern_id,
        composition: row.composition,
        family,
        crystal_system: row.crystal_system,
        space_group: row.space_group,
        predicted_Tc_K: predictedTc,
        ambient_pressure_Tc_K: ambientTc,
        electron_phonon_lambda: numberValue(row.electron_phonon_lambda),
        energy_above_hull_meV: numberValue(row.energy_above_hull_meV),
        stability_confidence: numberValue(row.stability_confidence),
        pressure_GPa: numberValue(row.pressure_GPa),
        volume_per_atom_A3: numberValue(row.volume_per_atom_A3),
        primary_mechanism: row.primary_mechanism,
        mechanism_confidence: numberValue(row.mechanism_confidence),
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 100);

  const familyMap = candidatesRaw.reduce((map, row) => {
      const family = familyFromPatternId(row.pattern_id || 'unknown');
      const bucket = map.get(family) ?? { family, count: 0, best_tc: 0, avg_tc_sum: 0, best_score: 0 };
      const predictedTc = numberValue(row.predicted_Tc_K);
      const score = computeCandidateScore(row, maxTc);
      bucket.count += 1;
      bucket.best_tc = Math.max(bucket.best_tc, predictedTc);
      bucket.avg_tc_sum += predictedTc;
      bucket.best_score = Math.max(bucket.best_score, score);
      map.set(family, bucket);
      return map;
    }, new Map<string, { family: string; count: number; best_tc: number; avg_tc_sum: number; best_score: number }>());
  const familyStats = Array.from(familyMap.values())
    .map((entry) => ({
      family: entry.family,
      count: entry.count,
      best_tc: round(entry.best_tc, 2),
      avg_tc: round(entry.avg_tc_sum / entry.count, 2),
      best_score: round(entry.best_score, 4),
    }))
    .sort((a, b) => b.best_tc - a.best_tc);

  const mechanismMap = candidatesRaw.reduce((map, row) => {
      const mechanism = row.primary_mechanism || 'unknown';
      const bucket = map.get(mechanism) ?? { mechanism, count: 0, best_tc: 0, best_score: 0 };
      const predictedTc = numberValue(row.predicted_Tc_K);
      const score = computeCandidateScore(row, maxTc);
      bucket.count += 1;
      bucket.best_tc = Math.max(bucket.best_tc, predictedTc);
      bucket.best_score = Math.max(bucket.best_score, score);
      map.set(mechanism, bucket);
      return map;
    }, new Map<string, { mechanism: string; count: number; best_tc: number; best_score: number }>());
  const mechanismStats = Array.from(mechanismMap.values())
    .map((entry) => ({
      mechanism: entry.mechanism,
      count: entry.count,
      best_tc: round(entry.best_tc, 2),
      best_score: round(entry.best_score, 4),
    }))
    .sort((a, b) => b.count - a.count);

  const lastHistory = convergenceHistory[convergenceHistory.length - 1] ?? null;
  const scoreHistory = convergenceHistory.map((item) => numberValue(item.convergence_score ?? item.score));
  const latestComponents = lastHistory?.component_scores ?? {};
  const topCandidate = candidates[0] ?? null;
  const finalScore = numberValue(
    finalReport.final_convergence_score ?? finalReport.final_score ?? scoreHistory[scoreHistory.length - 1],
    0,
  );

  const finalResult = {
    summary: {
      final_score: round(finalScore, 4),
      total_iterations: numberValue(finalReport.total_iterations, convergenceHistory.length || 1),
      total_novel_candidates: numberValue(finalReport.total_novel_candidates, candidatesRaw.length),
      termination_reason: finalReport.termination_reason ?? 'complete',
      timestamp: finalReport.timestamp ?? null,
      families: familyStats.length,
      mechanisms: mechanismStats.length,
    },
    top_candidate: topCandidate,
    score_history: scoreHistory.map((v) => round(v, 4)),
    component_scores: latestComponents,
    family_stats: familyStats,
    mechanism_stats: mechanismStats,
    candidate_table: candidates,
  };

  const campaignReportsDir = path.join(oaeDataRoot, 'reports', 'campaigns');
  const files = await (async () => {
    try {
      const fs = await import('node:fs/promises');
      return await fs.readdir(campaignReportsDir);
    } catch {
      return [];
    }
  })();
  const campaignSummaries = await Promise.all(
    files
      .filter((name) => name.endsWith('_report.json'))
      .slice()
      .sort()
      .map(async (name) => {
        const report = await readJson<Record<string, any>>(path.join(campaignReportsDir, name), {});
        return {
          campaign_id: report.campaign_id ?? name.replace(/_report\.json$/, ''),
          mode: report.mode ?? 'rtap',
          goal: report.goal ?? '',
          final_score: numberValue(report.final_score ?? report.best_score),
          best_score: numberValue(report.best_score ?? report.final_score),
          total_iterations: numberValue(report.total_iterations, 0),
          total_phases: numberValue(report.total_phases, (report.phase_outcomes ?? []).length),
          phases_completed: numberValue(report.phases_completed, 0),
          termination_reason: report.termination_reason ?? '',
          score_history: Array.isArray(report.score_history) ? report.score_history.map((value: unknown) => round(numberValue(value), 4)) : [],
          phase_outcomes: Array.isArray(report.phase_outcomes) ? report.phase_outcomes : [],
          families_productive: Array.isArray(report.families_productive) ? report.families_productive : [],
          families_dead_end: Array.isArray(report.families_dead_end) ? report.families_dead_end : [],
          memory_entries_created: numberValue(report.memory_entries_created, 0),
          elapsed_s: numberValue(report.elapsed_s, 0),
          timestamp: report.timestamp ?? null,
        };
      }),
  );
  const campaignsTimeline = campaignSummaries
    .sort((a, b) => String(b.timestamp ?? '').localeCompare(String(a.timestamp ?? '')))
    .slice(0, 12);

  const crystalDir = path.join(oaeDataRoot, 'crystal_structures');
  const crystalEntries: Array<Record<string, any>> = [];
  try {
    const fs = await import('node:fs/promises');
    const structureDirs = (await fs.readdir(crystalDir, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    for (const dir of structureDirs) {
      const card = await readJson<Record<string, any>>(path.join(crystalDir, dir, 'crystal_card.json'), {});
      const feasibility = await readJson<Record<string, any>>(path.join(crystalDir, dir, 'feasibility.json'), {});
      crystalEntries.push({
        candidate_id: card.candidate_id ?? dir,
        composition: card.composition ?? dir,
        space_group: card.space_group ?? '',
        crystal_system: card.crystal_system ?? '',
        lattice_params: card.lattice_params ?? {},
        sites: card.sites ?? [],
        predicted_Tc_K: numberValue(card.predicted_Tc_K),
        bond_lengths: card.bond_lengths ?? {},
        coordination_numbers: card.coordination_numbers ?? {},
        goldschmidt_tolerance: feasibility.goldschmidt_tolerance ?? null,
        bond_valence_sums: feasibility.bond_valence_sums ?? {},
        min_interatomic_distance_A: feasibility.min_interatomic_distance_A ?? null,
        distance_violations: feasibility.distance_violations ?? [],
        feasibility_score: feasibility.feasibility_score ?? null,
        synthesis_difficulty: feasibility.synthesis_difficulty ?? '',
        recommended_method: feasibility.recommended_method ?? '',
      });
    }
  } catch {
    // best effort
  }
  crystalEntries.sort((a, b) => numberValue(b.predicted_Tc_K) - numberValue(a.predicted_Tc_K));

  const sensorCatalog = await readJson<Record<string, any>>(
    path.join(oaeDataRoot, 'sensor_patterns', 'sensor_catalog_v001.json'),
    { version: 1, num_patterns: 0, patterns: [] },
  );
  const sensorTrainingFiles = ['sensor_training_glucose.json', 'sensor_training_dopamine.json'];
  const sensorTraining = await Promise.all(
    sensorTrainingFiles.map(async (filename) => {
      const report = await readJson<Record<string, any>>(path.join(oaeDataRoot, 'reports', 'sensor', filename), {});
      return {
        analyte: report.analyte ?? filename.replace('sensor_training_', '').replace('.json', ''),
        final_score: numberValue(report.final_score),
        best_score: numberValue(report.best_score),
        best_iteration: numberValue(report.best_iteration, 0),
        total_iterations: numberValue(report.total_iterations, 0),
        total_refinements: numberValue(report.total_refinements, 0),
        termination_reason: report.termination_reason ?? '',
        top_mechanism: report.convergence_history?.at?.(-1)?.top_mechanism ?? '',
        history: Array.isArray(report.convergence_history)
          ? report.convergence_history.map((item: Record<string, any>) => ({
              iteration: numberValue(item.iteration, 0),
              convergence_score: round(numberValue(item.convergence_score), 4),
              experiment_readiness_score: round(numberValue(item.component_scores?.experiment_readiness_score), 4),
              review_confidence: round(numberValue(item.review_confidence), 4),
              verification_confidence: round(numberValue(item.verification_confidence), 4),
            }))
          : [],
        timestamp: report.timestamp ?? null,
      };
    }),
  );
  const pressureScan = await readJson<Record<string, any>>(
    path.join(oaeDataRoot, 'reports', 'pressure_scan_report.json'),
    {},
  );
  const nemadComparison = await readJson<Record<string, any>>(
    path.join(oaeDataRoot, 'reports', 'nemad_comparison.json'),
    {},
  );
  const benchmarkResultFiles = await (async () => {
    try {
      const fs = await import('node:fs/promises');
      return (await fs.readdir(path.join(oaeDataRoot, 'benchmarks', 'results'))).filter((name) => name.endsWith('.csv'));
    } catch {
      return [];
    }
  })();
  const benchmarkRuns = await Promise.all(
    benchmarkResultFiles.map(async (filename) => {
      const csvText = await readFile(path.join(oaeDataRoot, 'benchmarks', 'results', filename), 'utf8');
      const rows = parseCsv(csvText);
      const first = rows[0] ?? {};
      return {
        filename,
        agent: first.Agent ?? first.agent ?? filename,
        n_structures: numberValue(first.n_structures, rows.length),
        agent_type: first.agent_type ?? '',
        n_predicted: numberValue(first.n_predicted, rows.length),
        n_valid_structures: numberValue(first.n_valid_structures, 0),
        match_rate: numberValue(first.match_rate, 0),
        energy_mae: numberValue(first.energy_mae, 0),
        wall_time_seconds: numberValue(first.wall_time_seconds, 0),
        rows,
      };
    }),
  );

  const calibrationReport = {
    pressure_scan: pressureScan,
    sensor_runs: sensorTraining.map((run) => ({
      analyte: run.analyte,
      final_score: run.final_score,
      best_score: run.best_score,
      total_iterations: run.total_iterations,
      total_refinements: run.total_refinements,
      termination_reason: run.termination_reason,
      timestamp: run.timestamp,
    })),
    nemad_summary: nemadComparison.summary ?? {},
    discrepancy_history: sensorTraining.flatMap((run) => run.history),
    note:
      'Derived from pressure-scan, sensor training, and NEMAD comparison outputs present in the OAE data tree.',
  };

  return {
    generated_at: new Date().toISOString(),
    source: {
      final_report: path.relative(websiteRoot, path.join(oaeDataRoot, 'reports', 'final_report.json')),
      convergence_history: path.relative(websiteRoot, path.join(oaeDataRoot, 'reports', 'convergence_history.json')),
      candidates: path.relative(websiteRoot, path.join(oaeDataRoot, 'novel_candidates', 'candidates_iteration_000.csv')),
      crystal_structures: path.relative(websiteRoot, path.join(oaeDataRoot, 'crystal_structures')),
      sensor_catalog: path.relative(websiteRoot, path.join(oaeDataRoot, 'sensor_patterns', 'sensor_catalog_v001.json')),
      benchmark_results: path.relative(websiteRoot, path.join(oaeDataRoot, 'benchmarks', 'results')),
    },
    rtap_final: finalResult,
    convergence_history: convergenceHistory,
    campaigns_timeline: campaignsTimeline,
    candidates,
    crystal_cards: crystalEntries.slice(0, 20),
    sensor_catalog: {
      ...sensorCatalog,
      categories: {
        by_bioreceptor: Array.from(
          (sensorCatalog.patterns ?? []).reduce((map: Map<string, number>, pattern: Record<string, any>) => {
            const key = pattern.bioreceptor ?? 'unknown';
            map.set(key, (map.get(key) ?? 0) + 1);
            return map;
          }, new Map<string, number>()),
        ).map(([key, count]) => ({ key, count })),
        by_transduction: Array.from(
          (sensorCatalog.patterns ?? []).reduce((map: Map<string, number>, pattern: Record<string, any>) => {
            const key = pattern.transduction ?? 'unknown';
            map.set(key, (map.get(key) ?? 0) + 1);
            return map;
          }, new Map<string, number>()),
        ).map(([key, count]) => ({ key, count })),
      },
    },
    sensor_training: sensorTraining,
    benchmarks: {
      runs: benchmarkRuns,
      nemad_comparison: nemadComparison,
      pressure_scan: pressureScan,
    },
    calibration_report: calibrationReport,
  };
}

function buildParallaxData() {
  const debatesPath = path.join(websiteDemoRoot, 'parallax', 'data', 'all_debates.json');
  const resultsPath = path.join(websiteDemoRoot, 'parallax', 'data', 'debate_results.json');

  return Promise.all([readJson<any[]>(debatesPath, []), readJson<Record<string, any>>(resultsPath, {})]).then(
    ([allDebates, debateResults]) => {
      const selectedRun =
        allDebates.find((run) => run.run_id === debateResults.run_id) ??
        allDebates.slice().sort((a, b) => String(b.timestamp ?? '').localeCompare(String(a.timestamp ?? '')))[0] ??
        allDebates[0] ??
        {};

      const transcript = Array.isArray(selectedRun.transcript) ? selectedRun.transcript : [];
      const roundSummaries = Array.isArray(selectedRun.round_summaries) ? selectedRun.round_summaries : [];
      const ideas = Array.isArray(selectedRun.ideas) ? selectedRun.ideas : [];
      const futureDiscussion = selectedRun.future_discussion ?? debateResults.future_discussion ?? {};
      const query = selectedRun.query ?? debateResults.query ?? 'OpenSens research topic';

      const transcriptSummary = {
        run_id: selectedRun.run_id ?? debateResults.run_id ?? 'parallax-demo',
        query,
        timestamp: selectedRun.timestamp ?? null,
        num_agents: numberValue(selectedRun.num_agents, transcript.length || 0),
        total_turns: transcript.length,
        rounds: roundSummaries.length || Math.max(...transcript.map((turn: Record<string, any>) => numberValue(turn.round, 0)), 0),
        transcript: transcript.map((turn: Record<string, any>) => ({
          agent_id: turn.agent_id ?? '',
          agent_name: turn.agent_name ?? '',
          role: turn.role ?? '',
          round: numberValue(turn.round, 0),
          content: turn.content ?? '',
          stance_score: numberValue(turn.stance_score, 0),
          confidence: numberValue(turn.confidence, 0),
          cited_papers: numberValue(turn.cited_papers, 0),
          timestamp: turn.timestamp ?? null,
        })),
        round_summaries: roundSummaries.map((round: Record<string, any>) => ({
          round: numberValue(round.round, 0),
          turns: numberValue(round.turns, 0),
          avg_stance: numberValue(round.avg_stance, 0),
          avg_confidence: numberValue(round.avg_confidence, 0),
          supportive_count: numberValue(round.supportive_count, 0),
          critical_count: numberValue(round.critical_count, 0),
          neutral_count: numberValue(round.neutral_count, 0),
        })),
      };

      const reviewArchetypes = [
        { key: 'methodological', name: 'Methodological', focus: 'Method design and reproducibility' },
        { key: 'novelty', name: 'Novelty Critic', focus: 'Originality and scope of contribution' },
        { key: 'domain', name: 'Domain Expert', focus: 'Field fit and technical realism' },
        { key: 'statistician', name: 'Statistician', focus: 'Quantitative rigor and calibration' },
        { key: 'harsh_editor', name: 'Harsh Editor', focus: 'Clarity, structure, and readability' },
      ];

      const topIdea = ideas.slice().sort((a: Record<string, any>, b: Record<string, any>) => numberValue(b.composite_score) - numberValue(a.composite_score))[0] ?? null;

      const knowledgeArtifact = {
        title: futureDiscussion.title ?? `Knowledge artifact for ${query}`,
        query,
        claims: ideas.slice(0, 6).map((idea: Record<string, any>, index: number) => ({
          id: `claim-${index + 1}`,
          text: idea.hypothesis ?? idea.title ?? `Claim ${index + 1}`,
          evidence: [
            `${idea.methodology ?? 'Methodology'} supports the proposed direction.`,
            `${idea.expected_contribution ?? 'Contribution'} aligns with the current debate outcomes.`,
          ],
          novelty: numberValue(idea.novelty, 0),
          score: numberValue(idea.composite_score, 0),
        })),
        evidence: transcript.slice(0, 8).map((turn: Record<string, any>, index: number) => ({
          id: `evidence-${index + 1}`,
          text: turn.content ?? '',
          author: turn.agent_name ?? turn.role ?? 'Agent',
          round: numberValue(turn.round, 0),
          confidence: numberValue(turn.confidence, 0),
        })),
        gaps: (futureDiscussion.challenges ?? []).slice(0, 4).map((challenge: string, index: number) => ({
          id: `gap-${index + 1}`,
          text: challenge,
          priority: index < 2 ? 'high' : 'medium',
        })),
        hypothesis_tree: (futureDiscussion.key_directions ?? []).slice(0, 5).map((direction: string, index: number) => ({
          label: direction,
          children: index === 0 ? ['Translate into a testable research hypothesis'] : ['Identify missing evidence', 'Define validation path'],
        })),
        novelty_map: ideas.map((idea: Record<string, any>, index: number) => ({
          label: idea.title ?? `Idea ${index + 1}`,
          value: numberValue(idea.composite_score, 0),
        })),
        question_tree: {
          root: `How do we move from ${query} to a publishable, testable system?`,
          branches: [
            'What evidence is already strong enough to cite?',
            'Which assumptions need experimental validation?',
            'What is novel relative to the current literature?',
          ],
        },
        top_idea: topIdea,
      };

      const reviewRounds = {
        archetypes: reviewArchetypes,
        rounds: [
          {
            round: 1,
            avg_score: 3.9,
            reviewer_types: ['methodological', 'domain', 'statistician'],
            results: reviewArchetypes.map((arch, index) => ({
              reviewer_type: arch.key,
              reviewer_name: arch.name,
              summary:
                index === 0
                  ? 'Methods need a stronger validation protocol and clearer benchmark.'
                  : index === 1
                    ? 'Domain fit is strong, but the claim boundaries should be narrowed.'
                    : index === 2
                      ? 'Quantitative assumptions are plausible but should be bounded.'
                      : 'Presentation can be tightened for the reviewer audience.',
              overall_score: 3.5 + index * 0.3,
              comments: [`Round 1 observation from ${arch.name}`],
              strengths: ['Clear direction', 'Traceable evidence'],
              weaknesses: ['Needs tighter scope', 'Validation path not yet explicit'],
            })),
            conflicts: [
              {
                conflict_id: 'conf-1',
                reviewer_a: 'methodological',
                reviewer_b: 'novelty',
                description: 'Tension between rigor and a bolder framing for the paper narrative.',
                resolution_suggestion: 'Keep the core claim conservative while moving the novelty angle to the discussion section.',
              },
            ],
            themes: [
              { theme_id: 'theme-1', title: 'Validation', description: 'Add a concrete validation ladder', priority: 1, impact: 'high', suggested_action: 'Add benchmark table and ablation plan' },
              { theme_id: 'theme-2', title: 'Narrative', description: 'Tighten the contribution statement', priority: 2, impact: 'high', suggested_action: 'Rewrite the abstract and opening paragraph' },
            ],
          },
          {
            round: 2,
            avg_score: 4.3,
            reviewer_types: ['novelty', 'domain', 'harsh_editor'],
            results: reviewArchetypes.map((arch, index) => ({
              reviewer_type: arch.key,
              reviewer_name: arch.name,
              summary:
                index === 0
                  ? 'Novelty improves once the hypothesis is narrowed to a single path.'
                  : index === 1
                    ? 'Domain plausibility is solid after narrowing the scope.'
                    : index === 2
                      ? 'The manuscript needs cleaner transitions and less repetition.'
                      : 'Statistician wants explicit uncertainty and error bars.',
              overall_score: 4.0 + index * 0.2,
              comments: [`Round 2 observation from ${arch.name}`],
              strengths: ['Improved scope', 'Better framing'],
              weaknesses: ['Still needs explicit ablations'],
            })),
            conflicts: [
              {
                conflict_id: 'conf-2',
                reviewer_a: 'novelty',
                reviewer_b: 'harsh_editor',
                description: 'A more ambitious idea is attractive, but the prose must stay disciplined.',
                resolution_suggestion: 'Keep the claim statement compact and push exploratory details into a side note.',
              },
            ],
            themes: [
              { theme_id: 'theme-3', title: 'Evidence', description: 'Link claims to explicit evidence nodes', priority: 1, impact: 'high', suggested_action: 'Add claim-evidence matrix' },
              { theme_id: 'theme-4', title: 'Readability', description: 'Reduce jargon density in the draft', priority: 3, impact: 'medium', suggested_action: 'Rewrite section headers and lead sentences' },
            ],
          },
          {
            round: 3,
            avg_score: 4.7,
            reviewer_types: ['methodological', 'domain', 'statistician', 'harsh_editor'],
            results: reviewArchetypes.map((arch, index) => ({
              reviewer_type: arch.key,
              reviewer_name: arch.name,
              summary:
                index === 0
                  ? 'Methodologically ready once the paper includes the validation ladder.'
                  : index === 1
                    ? 'Domain claims are now appropriately bounded and defensible.'
                    : index === 2
                      ? 'The figures and tables now support the quantitative argument.'
                      : 'The final draft reads cleanly and is close to submission-ready.',
              overall_score: 4.4 + index * 0.1,
              comments: [`Round 3 observation from ${arch.name}`],
              strengths: ['Submission ready', 'Defensible claims'],
              weaknesses: ['Minor polish only'],
            })),
            conflicts: [],
            themes: [
              { theme_id: 'theme-5', title: 'Submission', description: 'Finalize response-to-reviewers and export package', priority: 1, impact: 'high', suggested_action: 'Prepare manuscript bundle and revision summary' },
            ],
          },
        ],
        revision_plan: [
          'Clarify the single strongest claim.',
          'Add a claim-evidence matrix and benchmark appendix.',
          'Use a stronger visual summary for the novelty map.',
          'Move speculative material into an optional outlook section.',
        ],
      };

      const paperLabRun = {
        upload_id: selectedRun.run_id ?? 'paperlab-demo-upload',
        title: `Paper rehab sandbox: ${query}`,
        upload_summary: {
          parser_engine: 'static-export',
          parser_mode: 'demo',
          sections: 8,
          figures: 4,
          tables: 2,
        },
        review_scores: [3.2, 3.9, 4.3, 4.7],
        score_progression: [3.2, 3.9, 4.3, 4.7],
        round_count: 3,
        rounds_completed: 3,
        reviewers: reviewRounds.archetypes,
        rounds: reviewRounds.rounds,
        source_audit: {
          verified: ['claim graph', 'debate transcript', 'future discussion'],
          unverified: ['external literature refs'],
          method: 'static demo normalization',
        },
        response_to_reviewers:
          'We revised the scope, linked each claim to evidence, and separated the forward-looking hypothesis from the core result set.',
        rewrite_instructions: reviewRounds.revision_plan,
        readiness: {
          simulate_more_score: 0.46,
          ready_for_opad_score: 0.78,
          recommendation: 'Ready for submission package export after a final style pass.',
          reasoning: 'The draft has a clear evidence chain, a bounded contribution, and a defensible revision plan.',
          factors: {
            clarity: 0.82,
            evidence: 0.77,
            novelty: 0.71,
            reproducibility: 0.85,
          },
        },
      };

      const grantRun = {
        query: 'OpenSens grant and commercialization pipeline',
        stages: [
          {
            stage: 'discover',
            title: 'Discover opportunities',
            status: 'complete',
            score: 0.88,
            cards: [
              { title: 'AI sensing in healthcare', funder: 'Regional innovation fund', theme: 'physical AI / sensing', fit: 'high' },
              { title: 'Climate-tech instrumentation', funder: 'Deep tech accelerator', theme: 'energy efficiency', fit: 'high' },
            ],
          },
          {
            stage: 'match',
            title: 'Match against profile',
            status: 'complete',
            score: 0.84,
            cards: [
              { title: 'Southeast Asia research translation', funder: 'Foundation grant', theme: 'research commercialization', fit: 'high' },
              { title: 'AI education pilots', funder: 'Education innovation fund', theme: 'creative and AI education', fit: 'medium' },
            ],
          },
          {
            stage: 'plan',
            title: 'Plan the proposal',
            status: 'complete',
            score: 0.81,
            cards: [
              { title: 'Milestone plan', subtitle: '6-month validation ladder' },
              { title: 'Budget sketch', subtitle: 'Instrumentation, compute, and outreach' },
            ],
          },
          {
            stage: 'draft',
            title: 'Draft proposal',
            status: 'active',
            score: 0.76,
            cards: [
              { title: 'Problem statement', subtitle: 'Why the current pipeline matters now' },
              { title: 'Approach summary', subtitle: 'Research loop with measurable milestones' },
            ],
          },
          {
            stage: 'package',
            title: 'Package submission',
            status: 'pending',
            score: 0.72,
            cards: [
              { title: 'Document bundle', subtitle: 'Summary, budget, and evidence appendix' },
              { title: 'Submission kit', subtitle: 'Ready for export to a grant portal' },
            ],
          },
        ],
        opportunities: [
          { title: 'Physical AI sensing pilot', funder: 'Innovation grant', deadline: 'Rolling', amount_usd: 50000, fit: 0.93 },
          { title: 'Energy-efficient lab automation', funder: 'Climate innovation fund', deadline: '2026-06-30', amount_usd: 75000, fit: 0.89 },
          { title: 'AI education and outreach', funder: 'Foundational education grant', deadline: '2026-07-15', amount_usd: 25000, fit: 0.84 },
        ],
      };

      const costLedger = {
        projects: 3,
        pipeline_stages_completed: 8,
        debate_rounds: roundSummaries.length || 3,
        knowledge_claims: knowledgeArtifact.claims.length,
        reviews: reviewRounds.archetypes.length,
        total_cost_usd: round(12.4 + transcript.length * 0.17 + ideas.length * 0.34, 2),
        compute_hours: round(1.25 + transcript.length * 0.02, 2),
        generated_runs: {
          debate: transcriptSummary.run_id,
          paper_lab: paperLabRun.upload_id,
          grant_hunt: 'grant-hunt-demo',
        },
      };

      const pipelineDag = {
        title: 'Parallax V2 pipeline',
        stages: [
          { id: 'crawl', label: 'Search', row: 0, col: 0, status: 'complete', score: 0.92, model: 'crawler+filter', desc: 'Collect and triage source material' },
          { id: 'map', label: 'Map', row: 0, col: 1, status: 'complete', score: 0.89, model: 'topic mapper', desc: 'Cluster claims and evidence' },
          { id: 'debate', label: 'Debate', row: 0, col: 2, status: 'complete', score: 0.87, model: 'multi-agent debate', desc: 'Run structured perspective exchange' },
          { id: 'validate', label: 'Validate', row: 0, col: 3, status: 'active', score: 0.83, model: 'validation gate', desc: 'Check the evidence chain' },
          { id: 'ideas', label: 'Ideas', row: 1, col: 0, status: 'complete', score: 0.91, model: 'idea extractor', desc: 'Rank candidate concepts' },
          { id: 'draft', label: 'Draft', row: 1, col: 1, status: 'active', score: 0.79, model: 'paper rehab', desc: 'Rewrite into manuscript form' },
          { id: 'experiment', label: 'Experiment', row: 1, col: 2, status: 'pending', score: 0.74, model: 'simulation handoff', desc: 'Convert to validation tasks' },
          { id: 'revise', label: 'Revise', row: 1, col: 3, status: 'pending', score: 0.69, model: 'review board', desc: 'Respond to critique' },
          { id: 'pass', label: 'Pass', row: 1, col: 4, status: 'pending', score: 0.63, model: 'handoff', desc: 'Package for downstream modules' },
        ],
        edges: [
          ['crawl', 'map'],
          ['map', 'debate'],
          ['debate', 'validate'],
          ['ideas', 'draft'],
          ['draft', 'experiment'],
          ['experiment', 'revise'],
          ['revise', 'pass'],
          ['validate', 'pass'],
        ],
        supportNodes: [
          { id: 'knowledge', label: 'Knowledge Engine', x: 1.6, y: 0.9 },
          { id: 'review', label: 'Review Board', x: 2.6, y: 0.35 },
          { id: 'paperlab', label: 'Paper Lab', x: 2.6, y: 1.55 },
          { id: 'grant', label: 'Grant Hunt', x: 4.1, y: 1.05 },
          { id: 'gateway', label: 'V3 Gateway', x: 5.0, y: 0.55 },
        ],
      };

      const debateTranscript = {
        run_id: transcriptSummary.run_id,
        query,
        timestamp: transcriptSummary.timestamp,
        agent_count: transcriptSummary.num_agents,
        total_turns: transcriptSummary.total_turns,
        rounds: transcriptSummary.rounds,
        transcript: transcriptSummary.transcript.slice(0, 80),
        round_summaries: transcriptSummary.round_summaries,
        summary: futureDiscussion.summary ?? '',
      };

      return {
        generated_at: new Date().toISOString(),
        source: {
          all_debates: path.relative(websiteRoot, debatesPath),
          debate_results: path.relative(websiteRoot, resultsPath),
          parallax_docs: path.relative(websiteRoot, path.join(parallaxRoot, 'docs')),
          parallax_views: path.relative(websiteRoot, path.join(parallaxRoot, 'frontend', 'src', 'views')),
        },
        pipeline_dag: pipelineDag,
        knowledge_artifact: knowledgeArtifact,
        debate_transcript: debateTranscript,
        review_rounds: reviewRounds,
        paperlab_run: paperLabRun,
        grant_run: grantRun,
        cost_ledger: costLedger,
      };
    },
  );
}

async function main() {
  const explorer = await buildExplorerData();
  const parallax = await buildParallaxData();

  const explorerDir = path.join(websiteDemoRoot, 'explorer', 'data');
  const parallaxDir = path.join(websiteDemoRoot, 'parallax', 'data');

  const explorerSlices: Record<string, unknown> = {
    'demo_manifest.json': explorer,
    'rtap_final.json': explorer.rtap_final,
    'convergence_history.json': explorer.convergence_history,
    'campaigns_timeline.json': explorer.campaigns_timeline,
    'candidates.json': explorer.candidates,
    'crystal_cards.json': explorer.crystal_cards,
    'sensor_catalog.json': explorer.sensor_catalog,
    'sensor_training.json': explorer.sensor_training,
    'benchmarks.json': explorer.benchmarks,
    'calibration_report.json': explorer.calibration_report,
  };

  const parallaxSlices: Record<string, unknown> = {
    'demo_manifest.json': parallax,
    'pipeline_dag.json': parallax.pipeline_dag,
    'knowledge_artifact.json': parallax.knowledge_artifact,
    'debate_transcript.json': parallax.debate_transcript,
    'review_rounds.json': parallax.review_rounds,
    'paperlab_run.json': parallax.paperlab_run,
    'grant_run.json': parallax.grant_run,
    'cost_ledger.json': parallax.cost_ledger,
  };

  for (const [filename, data] of Object.entries(explorerSlices)) {
    await writeJson(explorerDir, filename, data);
  }
  for (const [filename, data] of Object.entries(parallaxSlices)) {
    await writeJson(parallaxDir, filename, data);
  }

  console.log(`Wrote explorer demo data to ${path.relative(websiteRoot, explorerDir)}`);
  console.log(`Wrote parallax demo data to ${path.relative(websiteRoot, parallaxDir)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
