import { StudentProfile, ProfileCompletenessAnalysis } from '../../types';

export function calculateProfileCompleteness(
  student: StudentProfile | null
): ProfileCompletenessAnalysis {
  if (!student) {
    return {
      score: 0,
      isComplete: false,
      missingFields: ['Student Profile', 'Skills', 'Interests', 'Preferred Roles', 'Goals', 'Availability'],
      tips: ['Sign in or complete onboarding to enable AI peer matching.'],
    };
  }

  const missingFields: string[] = [];
  const tips: string[] = [];
  let score = 0;

  // 1. Skills (25 points)
  const skillsCount = student.skills?.length || 0;
  if (skillsCount >= 4) {
    score += 25;
  } else if (skillsCount >= 2) {
    score += 18;
    tips.push('Add 2+ more technical skills to optimize technology synergy scores.');
  } else if (skillsCount >= 1) {
    score += 10;
    missingFields.push('Additional Skills');
    tips.push('Add specific frameworks or languages you work with.');
  } else {
    missingFields.push('Technical Skills');
    tips.push('List at least 3 skills to unlock skill compatibility scoring.');
  }

  // 2. Preferred Roles (20 points)
  const rolesCount = student.preferredRoles?.length || 0;
  if (rolesCount >= 2) {
    score += 20;
  } else if (rolesCount === 1) {
    score += 15;
    tips.push('Specify a secondary preferred role (e.g. Full-Stack or UI Lead).');
  } else {
    missingFields.push('Preferred Roles');
    tips.push('Select your primary collaboration roles for team balance matching.');
  }

  // 3. Interests (20 points)
  const interestsCount = student.interests?.length || 0;
  if (interestsCount >= 3) {
    score += 20;
  } else if (interestsCount >= 1) {
    score += 12;
    tips.push('Add more project interests (e.g. AI Research, Hackathons, Web3).');
  } else {
    missingFields.push('Collaboration Interests');
    tips.push('Add project domain interests to calculate interest overlap.');
  }

  // 4. Goals (15 points)
  const goalsCount = student.goals?.length || 0;
  if (goalsCount >= 2) {
    score += 15;
  } else if (goalsCount === 1) {
    score += 10;
  } else {
    missingFields.push('Project Goals');
    tips.push('Define your target competitions or collaboration goals (e.g., SIH, Startup).');
  }

  // 5. Availability Status (10 points)
  if (student.availability && student.availability !== 'Unavailable') {
    score += 10;
  } else if (student.availability === 'Unavailable') {
    score += 5;
    tips.push('Set your availability to "Actively Looking" to increase match priority.');
  } else {
    missingFields.push('Availability Status');
    tips.push('Set your collaboration availability.');
  }

  // 6. Bio / Headline (10 points)
  const hasHeadline = Boolean(student.headline && student.headline.trim().length > 5);
  const hasBio = Boolean(student.bio && student.bio.trim().length > 15);
  if (hasHeadline && hasBio) {
    score += 10;
  } else if (hasHeadline || hasBio) {
    score += 6;
  } else {
    missingFields.push('Bio & Headline');
    tips.push('Write a short bio detailing what kind of projects excite you.');
  }

  return {
    score: Math.min(100, score),
    isComplete: score >= 75 && missingFields.length === 0,
    missingFields,
    tips,
  };
}
