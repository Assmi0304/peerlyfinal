import {
  StudentProfile,
  Match,
  MatchDimensions,
  MatchingSignal,
  MatchAnalysis,
} from '../../types';

export const MATCH_DIMENSION_WEIGHTS = {
  skillsSynergy: 0.30,
  roleCompatibility: 0.25,
  interestOverlap: 0.20,
  projectGoals: 0.15,
  scheduleFit: 0.10,
} as const;

type SkillCategory = 'Frontend' | 'Backend' | 'AIML' | 'Hardware' | 'Design' | 'Product' | 'DevOps' | 'General';

const SKILL_CATEGORY_MAP: Record<string, SkillCategory> = {
  // Frontend
  react: 'Frontend',
  typescript: 'Frontend',
  javascript: 'Frontend',
  vue: 'Frontend',
  'next.js': 'Frontend',
  tailwind: 'Frontend',
  'tailwind css': 'Frontend',
  'framer motion': 'Frontend',
  html: 'Frontend',
  css: 'Frontend',
  frontend: 'Frontend',

  // Design
  figma: 'Design',
  'ui/ux design': 'Design',
  'ui/ux': 'Design',
  'design systems': 'Design',
  'user research': 'Design',
  'creative coding': 'Design',

  // Backend / Systems
  'node.js': 'Backend',
  node: 'Backend',
  go: 'Backend',
  golang: 'Backend',
  python: 'Backend',
  fastapi: 'Backend',
  express: 'Backend',
  postgresql: 'Backend',
  sql: 'Backend',
  docker: 'Backend',
  kubernetes: 'Backend',
  'system design': 'Backend',
  raft: 'Backend',
  grpc: 'Backend',
  'c++': 'Backend',
  rust: 'Backend',

  // AI / ML / Data
  pytorch: 'AIML',
  tensorflow: 'AIML',
  'computer vision': 'AIML',
  nlp: 'AIML',
  langchain: 'AIML',
  'scikit-learn': 'AIML',
  'deep learning': 'AIML',
  'data analytics': 'AIML',
  'data analysis': 'AIML',
  biopython: 'AIML',
  onnx: 'AIML',
  r: 'AIML',
  tableau: 'AIML',

  // Hardware / Embedded / Robotics
  'embedded c': 'Hardware',
  esp32: 'Hardware',
  mqtt: 'Hardware',
  lorawan: 'Hardware',
  'circuit design': 'Hardware',
  kicad: 'Hardware',
  solidworks: 'Hardware',
  ansys: 'Hardware',
  '3d printing': 'Hardware',
  matlab: 'Hardware',
  robotics: 'Hardware',
  'aws iot': 'Hardware',

  // Product / Business
  'product management': 'Product',
  'market research': 'Product',
  'pitch decks': 'Product',
  'financial modeling': 'Product',
  'agile / scrum': 'Product',
  'gtm strategy': 'Product',

  // DevOps
  terraform: 'DevOps',
  aws: 'DevOps',
  'ci/cd pipelines': 'DevOps',
  linux: 'DevOps',
};

function getSkillCategory(skill: string): SkillCategory {
  const norm = skill.toLowerCase().trim();
  return SKILL_CATEGORY_MAP[norm] || 'General';
}

function normalize(str: string): string {
  return str.toLowerCase().trim();
}

/**
 * Calculates deterministic compatibility between two students.
 */
export function calculateStudentCompatibility(
  currentStudent: StudentProfile,
  candidate: StudentProfile
): Match {
  const signals: MatchingSignal[] = [];

  // ==========================================
  // 1. Skills Synergy (Weight: 30%)
  // ==========================================
  const studentSkills = currentStudent.skills || [];
  const candidateSkills = candidate.skills || [];

  const studentSkillNorms = new Set(studentSkills.map(normalize));
  const candidateSkillNorms = new Set(candidateSkills.map(normalize));

  // Shared skills
  const sharedSkills = studentSkills.filter((s) => candidateSkillNorms.has(normalize(s)));

  // Categories present
  const studentCats = new Set(studentSkills.map(getSkillCategory));
  const candidateCats = new Set(candidateSkills.map(getSkillCategory));

  let skillSynergyScore = 55; // baseline

  // Shared foundation bonus
  if (sharedSkills.length > 0) {
    const boost = Math.min(25, sharedSkills.length * 8);
    skillSynergyScore += boost;
    signals.push({
      type: 'skill',
      label: 'Shared Foundation',
      detail: `Both proficient in ${sharedSkills.slice(0, 3).join(', ')}`,
      strength: 'high',
    });
  }

  // Cross-domain complementary bonus
  const isFullStackSynergy =
    (studentCats.has('Frontend') && candidateCats.has('Backend')) ||
    (studentCats.has('Backend') && candidateCats.has('Frontend'));

  const isAISynergy =
    (candidateCats.has('AIML') && (studentCats.has('Frontend') || studentCats.has('Backend'))) ||
    (studentCats.has('AIML') && (candidateCats.has('Frontend') || candidateCats.has('Backend')));

  const isDesignSynergy =
    (candidateCats.has('Design') && (studentCats.has('Frontend') || studentCats.has('Backend'))) ||
    (studentCats.has('Design') && (candidateCats.has('Frontend') || candidateCats.has('Backend')));

  const isHardwareSynergy =
    candidateCats.has('Hardware') && (studentCats.has('Frontend') || studentCats.has('Backend'));

  const isProductSynergy =
    candidateCats.has('Product') && (studentCats.has('Frontend') || studentCats.has('Backend'));

  if (isFullStackSynergy) {
    skillSynergyScore += 18;
    signals.push({
      type: 'skill',
      label: 'Full-Stack Synergy',
      detail: 'Complementary UI layer and backend systems architecture',
      strength: 'synergy',
    });
  } else if (isAISynergy) {
    skillSynergyScore += 18;
    signals.push({
      type: 'skill',
      label: 'AI/ML Pipeline Synergy',
      detail: 'Deep learning models integrate directly with software interfaces',
      strength: 'synergy',
    });
  } else if (isDesignSynergy) {
    skillSynergyScore += 16;
    signals.push({
      type: 'skill',
      label: 'Design-Engineering Fit',
      detail: 'High-fidelity Figma & motion design elevates core engineering',
      strength: 'synergy',
    });
  } else if (isHardwareSynergy) {
    skillSynergyScore += 16;
    signals.push({
      type: 'skill',
      label: 'Hardware-Software Bridge',
      detail: 'Physical IoT computing bridged with software dashboards',
      strength: 'synergy',
    });
  } else if (isProductSynergy) {
    skillSynergyScore += 16;
    signals.push({
      type: 'skill',
      label: 'Product Strategy Fit',
      detail: 'Technical prototype paired with market validation and pitch strategy',
      strength: 'synergy',
    });
  }

  const skillsSynergy = Math.min(98, Math.max(45, skillSynergyScore));

  // ==========================================
  // 2. Role Compatibility (Weight: 25%)
  // ==========================================
  const studentRoles = (currentStudent.preferredRoles || []).map(normalize);
  const candidateRoles = (candidate.preferredRoles || []).map(normalize);

  let roleScore = 70;
  const isOpposingLead =
    studentRoles.some((r) => r.includes('lead')) && candidateRoles.some((r) => r.includes('lead'));

  const hasComplementaryRoles =
    (studentRoles.some((r) => r.includes('frontend') || r.includes('full-stack')) &&
      candidateRoles.some((r) => r.includes('backend') || r.includes('systems'))) ||
    (studentRoles.some((r) => r.includes('backend') || r.includes('full-stack')) &&
      candidateRoles.some((r) => r.includes('frontend') || r.includes('ui/ux') || r.includes('design'))) ||
    (candidateRoles.some((r) => r.includes('ml') || r.includes('data')) &&
      studentRoles.some((r) => r.includes('developer') || r.includes('full-stack'))) ||
    (candidateRoles.some((r) => r.includes('product') || r.includes('business')) &&
      studentRoles.some((r) => r.includes('developer') || r.includes('engineer')));

  if (hasComplementaryRoles) {
    roleScore = 93;
    signals.push({
      type: 'role',
      label: 'Balanced Team Roles',
      detail: `${currentStudent.preferredRoles[0] || 'Developer'} + ${candidate.preferredRoles[0] || 'Specialist'} provides natural division of responsibilities`,
      strength: 'high',
    });
  } else if (isOpposingLead) {
    roleScore = 78;
    signals.push({
      type: 'role',
      label: 'Dual Leadership',
      detail: 'Both students bring leadership orientation; role delegation should be aligned early',
      strength: 'medium',
    });
  } else {
    roleScore = 84;
  }

  // Experience level factor
  if (currentStudent.experienceLevel === 'Advanced' && candidate.experienceLevel === 'Advanced') {
    roleScore += 3;
  } else if (
    (currentStudent.experienceLevel === 'Advanced' && candidate.experienceLevel === 'Intermediate') ||
    (currentStudent.experienceLevel === 'Intermediate' && candidate.experienceLevel === 'Advanced')
  ) {
    roleScore += 5; // Optimal collaborative velocity
  }

  const roleCompatibility = Math.min(98, Math.max(50, roleScore));

  // ==========================================
  // 3. Interest Overlap (Weight: 20%)
  // ==========================================
  const studentInterests = (currentStudent.interests || []).map(normalize);
  const candidateInterests = (candidate.interests || []).map(normalize);

  const sharedInterests = (currentStudent.interests || []).filter((i) =>
    candidateInterests.includes(normalize(i))
  );

  let interestScore = 55;
  if (sharedInterests.length >= 3) {
    interestScore = 95;
    signals.push({
      type: 'interest',
      label: 'Deep Interest Overlap',
      detail: `Shared enthusiasm in ${sharedInterests.slice(0, 3).join(', ')}`,
      strength: 'high',
    });
  } else if (sharedInterests.length >= 2) {
    interestScore = 88;
    signals.push({
      type: 'interest',
      label: 'Aligned Project Domain',
      detail: `Both passionate about ${sharedInterests.join(' & ')}`,
      strength: 'high',
    });
  } else if (sharedInterests.length === 1) {
    interestScore = 78;
    signals.push({
      type: 'interest',
      label: 'Shared Domain Interest',
      detail: `Common interest in ${sharedInterests[0]}`,
      strength: 'medium',
    });
  } else {
    // Check related domain tags
    const bothTech = studentSkills.length > 0 && candidateSkills.length > 0;
    interestScore = bothTech ? 68 : 50;
  }

  const interestOverlap = Math.min(98, Math.max(45, interestScore));

  // ==========================================
  // 4. Project Goals Alignment (Weight: 15%)
  // ==========================================
  const studentGoalsText = `${(currentStudent.goals || []).join(' ')} ${currentStudent.bio} ${currentStudent.headline}`.toLowerCase();
  const candidateGoalsText = `${(candidate.goals || []).join(' ')} ${candidate.bio} ${candidate.headline}`.toLowerCase();

  let goalScore = 65;

  const bothSIH =
    (studentGoalsText.includes('sih') || studentGoalsText.includes('hackathon')) &&
    (candidateGoalsText.includes('sih') || candidateGoalsText.includes('hackathon'));

  const bothStartup =
    (studentGoalsText.includes('startup') || studentGoalsText.includes('commercialize') || studentGoalsText.includes('production')) &&
    (candidateGoalsText.includes('startup') || candidateGoalsText.includes('commercialize') || candidateGoalsText.includes('production'));

  const bothResearch =
    (studentGoalsText.includes('research') || studentGoalsText.includes('paper') || studentGoalsText.includes('neurips')) &&
    (candidateGoalsText.includes('research') || candidateGoalsText.includes('paper') || candidateGoalsText.includes('neurips'));

  const bothOpenSource =
    (studentGoalsText.includes('open-source') || studentGoalsText.includes('library') || studentGoalsText.includes('tool')) &&
    (candidateGoalsText.includes('open-source') || candidateGoalsText.includes('library') || candidateGoalsText.includes('tool'));

  if (bothSIH) {
    goalScore = 95;
    signals.push({
      type: 'goal',
      label: 'Hackathon Alignment',
      detail: 'Shared ambition for national hackathons (SIH / collegiate sprints)',
      strength: 'high',
    });
  } else if (bothStartup) {
    goalScore = 92;
    signals.push({
      type: 'goal',
      label: 'Startup / Production Ambition',
      detail: 'Both targeting production deployments or startup commercialization',
      strength: 'high',
    });
  } else if (bothResearch) {
    goalScore = 92;
    signals.push({
      type: 'goal',
      label: 'Academic Research Alignment',
      detail: 'Both focused on publishing research and technical exploration',
      strength: 'high',
    });
  } else if (bothOpenSource) {
    goalScore = 88;
    signals.push({
      type: 'goal',
      label: 'Open Source Synergy',
      detail: 'Both interested in building open-source developer tooling',
      strength: 'high',
    });
  } else {
    goalScore = 76;
  }

  const projectGoals = Math.min(98, Math.max(50, goalScore));

  // ==========================================
  // 5. Schedule Fit / Availability (Weight: 10%)
  // ==========================================
  let scheduleScore = 75;
  const sAvail = currentStudent.availability;
  const cAvail = candidate.availability;

  if (sAvail === 'Actively Looking' && cAvail === 'Actively Looking') {
    scheduleScore = 96;
    signals.push({
      type: 'schedule',
      label: 'Immediate Readiness',
      detail: 'Both students are actively seeking teammates for upcoming builds',
      strength: 'high',
    });
  } else if (
    (sAvail === 'Actively Looking' && cAvail === 'Open to Collaboration') ||
    (sAvail === 'Open to Collaboration' && cAvail === 'Actively Looking')
  ) {
    scheduleScore = 90;
    signals.push({
      type: 'schedule',
      label: 'Compatible Schedule',
      detail: 'Aligned availability for weekly sprints and milestone sessions',
      strength: 'high',
    });
  } else if (sAvail === 'Open to Collaboration' && cAvail === 'Open to Collaboration') {
    scheduleScore = 84;
  } else if (cAvail === 'Focused on Current Team') {
    scheduleScore = 60;
  } else if (cAvail === 'Unavailable') {
    scheduleScore = 35;
  }

  const scheduleFit = Math.min(98, Math.max(30, scheduleScore));

  // ==========================================
  // Overall Weighted Score
  // ==========================================
  const overallScore = Math.round(
    skillsSynergy * MATCH_DIMENSION_WEIGHTS.skillsSynergy +
      roleCompatibility * MATCH_DIMENSION_WEIGHTS.roleCompatibility +
      interestOverlap * MATCH_DIMENSION_WEIGHTS.interestOverlap +
      projectGoals * MATCH_DIMENSION_WEIGHTS.projectGoals +
      scheduleFit * MATCH_DIMENSION_WEIGHTS.scheduleFit
  );

  const dimensionScores: MatchDimensions = {
    skillsSynergy,
    roleCompatibility,
    interestOverlap,
    projectGoals,
    scheduleFit,
  };

  // ==========================================
  // Explainability & Analysis
  // ==========================================
  const analysis = generateMatchAnalysis(currentStudent, candidate, dimensionScores, signals);
  const explanation = generateExplanationText(currentStudent, candidate, dimensionScores, signals);

  return {
    id: `match-${currentStudent.id}-${candidate.id}`,
    studentId: currentStudent.id,
    targetStudentId: candidate.id,
    targetStudent: candidate,
    overallScore,
    skillCompatibility: skillsSynergy,
    roleCompatibility,
    availabilityCompatibility: scheduleFit,
    dimensionScores,
    explanation,
    analysis,
    matchingSignals: signals,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Builds a plain-language narrative explaining why this match was scored.
 */
function generateExplanationText(
  currentStudent: StudentProfile,
  candidate: StudentProfile,
  dimensions: MatchDimensions,
  signals: MatchingSignal[]
): string {
  const parts: string[] = [];

  // Skill part
  const primarySkillSignal = signals.find((s) => s.type === 'skill');
  if (primarySkillSignal) {
    parts.push(primarySkillSignal.detail);
  } else {
    parts.push(`Compatible tech stack: ${candidate.skills.slice(0, 3).join(', ')}`);
  }

  // Goal or interest part
  const goalSignal = signals.find((s) => s.type === 'goal');
  const interestSignal = signals.find((s) => s.type === 'interest');
  if (goalSignal) {
    parts.push(goalSignal.detail.toLowerCase());
  } else if (interestSignal) {
    parts.push(interestSignal.detail.toLowerCase());
  }

  // Schedule part
  if (dimensions.scheduleFit >= 85) {
    parts.push('aligned availability for collaborative build sprints');
  }

  const sentence = parts.join('. ').replace(/\.\./g, '.');
  return `${sentence}. Formulated by Peerly deterministic compatibility scoring.`;
}

/**
 * Derives concrete strengths, gaps, and recommendation note.
 */
function generateMatchAnalysis(
  currentStudent: StudentProfile,
  candidate: StudentProfile,
  dimensions: MatchDimensions,
  signals: MatchingSignal[]
): MatchAnalysis {
  const strengths: string[] = [];
  const potentialGaps: string[] = [];

  // Strengths derived from signals and candidate traits
  if (signals.length > 0) {
    signals.slice(0, 3).forEach((s) => {
      strengths.push(`${s.label}: ${s.detail}`);
    });
  }

  if (candidate.hackathonsCount >= 3 || candidate.projectsCount >= 5) {
    strengths.push(
      `Proven delivery track record: ${candidate.hackathonsCount} hackathons completed and ${candidate.projectsCount} deployed projects`
    );
  }

  // Gaps derived from realistic constraints
  if (dimensions.roleCompatibility < 80) {
    potentialGaps.push(
      'Both students have strong project leadership orientation; role division should be clarified early'
    );
  } else if (candidate.availability === 'Focused on Current Team') {
    potentialGaps.push(
      'Candidate is currently focused on an active project; confirm weekly bandwidth before team commitment'
    );
  } else if (candidate.branch !== currentStudent.branch) {
    potentialGaps.push(
      `Interdisciplinary collaboration across ${currentStudent.branch.split(' ')[0]} and ${candidate.branch.split(' ')[0]}; require sync on shared academic deadlines`
    );
  } else {
    potentialGaps.push(
      'Coordinate development workflow and preferred communication channels (Discord/Slack/WhatsApp) upon connecting'
    );
  }

  // Recommendation note
  let recommendationNote = `Recommended collaborator for campus projects and hackathons.`;
  if (dimensions.skillsSynergy >= 88 && dimensions.projectGoals >= 88) {
    recommendationNote = `Ideal candidate for high-velocity 36-48h hackathon teams and competitive build tracks.`;
  } else if (candidate.skills.some((s) => s.toLowerCase().includes('design') || s.toLowerCase().includes('figma'))) {
    recommendationNote = `Crucial visual and product engineering partner for competitive demo judging and UI grading.`;
  } else if (candidate.skills.some((s) => s.toLowerCase().includes('pytorch') || s.toLowerCase().includes('vision'))) {
    recommendationNote = `Strong specialist recommendation for AI/ML challenge tracks and intelligent system integration.`;
  } else if (candidate.preferredRoles.some((r) => r.toLowerCase().includes('product') || r.toLowerCase().includes('pitch'))) {
    recommendationNote = `Essential product strategist and pitch partner for incubator demos and venture competitions.`;
  }

  return {
    strengths: strengths.slice(0, 3),
    potentialGaps: potentialGaps.slice(0, 2),
    recommendationNote,
  };
}
