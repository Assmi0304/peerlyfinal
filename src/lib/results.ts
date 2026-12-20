/** Static figures copied from the evaluation scripts. ALL of them come from SYNTHETIC data.
 * Re-run the scripts (see docs/STEP6B.md) and update this file if the numbers change. */

export interface BaselineRow {
  method: string;
  valid: string;
  score: string;
  skill: string;
  schedule: string;
  highlight?: boolean;
}

export const BASELINES_NOTE =
  'Synthetic cohort: 120 students, 30 projects per seed, 10 seeds, hard profile, stand-in embeddings. Mean ± spread. A team that breaks the schedule rule scores 0.';

export const BASELINES: BaselineRow[] = [
  { method: 'Random', valid: '9% ± 3%', score: '0.043', skill: '0.506', schedule: '0.339' },
  { method: 'Friend-formed', valid: '12% ± 6%', score: '0.056', skill: '0.507', schedule: '0.331' },
  { method: 'Skill-only', valid: '11% ± 17%', score: '0.082', skill: '1.000', schedule: '0.370' },
  { method: 'Greedy', valid: '9% ± 14%', score: '0.075', skill: '0.998', schedule: '0.325' },
  { method: 'Greedy (rule-aware)', valid: '97% ± 10%', score: '0.759', skill: '0.963', schedule: '0.733' },
  { method: 'Peerly (no pair terms)', valid: '100%', score: '0.804', skill: '0.990', schedule: '0.712' },
  { method: 'Peerly (full)', valid: '100%', score: '0.825', skill: '0.978', schedule: '0.919', highlight: true },
];

export const RISK_NOTE =
  'Risk model trained on SYNTHETIC outcomes (no public dataset of real student team outcomes exists). 5 seeds; 46% of projects stalled in the test sets.';

export const RISK_ROWS = [
  { method: 'Hand-written rule', precision: '0.546', recall: '0.979', f1: '0.700', auc: 'n/a' },
  { method: 'Logistic regression', precision: '0.830', recall: '0.730', f1: '0.776', auc: '0.874', highlight: true },
];

export const ROLES_NOTE =
  'Role extraction on 104 hand-labelled ideas. The Qwen model run is still to be done on a laptop, so only the keyword baseline is shown.';

export const ROLES_ROWS = [{ method: 'Keyword rules', f1: '0.670', exact: '7.7%' }];

export const EMBED_NOTE =
  'Embedding test: 30 queries x 3 seeds. The hash baseline is shown. The real model and the fine-tuned model are measured on Colab and added later.';

export const EMBED_ROWS = [{ model: 'Hash (baseline)', top1: '0.133', p5: '0.191' }];
