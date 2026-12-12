import { IIdeaRepository, ideaRepository } from '../repositories/ideaRepository';
import { ProjectDomain, ProjectIdea } from '../types/teamBuilder';

export interface SubmitIdeaInput {
  description: string;
  domain: ProjectDomain;
  title?: string;
  createdByStudentId?: string;
}

export interface IIdeaService {
  submitIdea(input: SubmitIdeaInput): Promise<ProjectIdea>;
  getActiveIdea(): Promise<ProjectIdea | null>;
  getHistory(): Promise<ProjectIdea[]>;
  clearActiveIdea(): Promise<void>;
}

const DOMAIN_DEFAULT_TITLES: Record<ProjectDomain, string> = {
  'AI/ML': 'Intelligent Campus AI System',
  Web: 'Collaborative Web Platform',
  IoT: 'Smart Connected Sensor Network',
  Space: 'Orbital & Telemetry Mission System',
  Hardware: 'Embedded Mechatronics Prototype',
  Other: 'Interdisciplinary Student Build',
};

export function deriveIdeaTitle(description: string, domain: ProjectDomain, explicitTitle?: string): string {
  const cleanedExplicit = (explicitTitle || '').trim();
  if (cleanedExplicit.length >= 3) {
    return cleanedExplicit;
  }

  const normalized = description.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return DOMAIN_DEFAULT_TITLES[domain];
  }

  const firstClause = normalized.split(/[.!?\n]/)[0]?.trim() || normalized;
  const words = firstClause.split(' ').filter(Boolean).slice(0, 6);
  if (words.length === 0) {
    return DOMAIN_DEFAULT_TITLES[domain];
  }

  const phrase = words.join(' ');
  return phrase.length > 48 ? `${phrase.slice(0, 45).trim()}...` : phrase;
}

export class MockIdeaService implements IIdeaService {
  constructor(private repo: IIdeaRepository = ideaRepository) {}

  async submitIdea(input: SubmitIdeaInput): Promise<ProjectIdea> {
    const description = input.description.trim();
    if (description.length < 10) {
      throw new Error('Please describe your project idea in at least 10 characters so Peerly can break down roles.');
    }

    const idea: ProjectIdea = {
      id: `idea-${Date.now()}`,
      title: deriveIdeaTitle(description, input.domain, input.title),
      description,
      domain: input.domain,
      createdAt: new Date().toISOString(),
      createdByStudentId: input.createdByStudentId,
    };

    return this.repo.saveActiveIdea(idea);
  }

  async getActiveIdea(): Promise<ProjectIdea | null> {
    return this.repo.getActiveIdea();
  }

  async getHistory(): Promise<ProjectIdea[]> {
    return this.repo.getHistory();
  }

  async clearActiveIdea(): Promise<void> {
    return this.repo.clearActiveIdea();
  }
}

export const ideaService: IIdeaService = new MockIdeaService();
