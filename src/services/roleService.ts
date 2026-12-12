import { IRoleRepository, roleRepository } from '../repositories/roleRepository';
import { StudentProfile } from '../types';
import { ProjectDomain, ProjectIdea, ProjectRole } from '../types/teamBuilder';

export interface IRoleService {
  generateRolesForIdea(idea: ProjectIdea, currentStudent?: StudentProfile | null): Promise<ProjectRole[]>;
  getRolesForIdea(ideaId: string): Promise<ProjectRole[]>;
  saveRolesForIdea(ideaId: string, roles: ProjectRole[]): Promise<ProjectRole[]>;
}

interface RoleTemplate {
  title: string;
  description: string;
  requiredSkills: string[];
}

const DOMAIN_ROLE_TEMPLATES: Record<ProjectDomain, RoleTemplate[]> = {
  'AI/ML': [
    {
      title: 'ML Engineer',
      description: 'Train, quantize, and serve inference pipelines and evaluation benchmarks.',
      requiredSkills: ['Python', 'PyTorch', 'FastAPI'],
    },
    {
      title: 'Frontend Engineer',
      description: 'Build interactive dashboards, visualizations, and responsive user flows.',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      title: 'Backend Engineer',
      description: 'Design APIs, data pipelines, authentication, and model orchestration.',
      requiredSkills: ['Node.js', 'PostgreSQL', 'Docker'],
    },
    {
      title: 'UI/UX Designer',
      description: 'Craft user journeys, interaction prototypes, and accessible visual hierarchy.',
      requiredSkills: ['Figma', 'UI/UX Design', 'Design Systems'],
    },
  ],
  Web: [
    {
      title: 'Frontend Engineer',
      description: 'Deliver fast, accessible web interfaces and state management.',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      title: 'Backend Engineer',
      description: 'Build REST APIs, database schemas, and scalable server services.',
      requiredSkills: ['Node.js', 'PostgreSQL', 'System Design'],
    },
    {
      title: 'UI/UX Designer',
      description: 'Design end-to-end flows, wireframes, and component tokens.',
      requiredSkills: ['Figma', 'UI/UX Design', 'User Research'],
    },
    {
      title: 'Product Strategist',
      description: 'Coordinate scope, user validation, and demo pitch narrative.',
      requiredSkills: ['Product Management', 'Market Research', 'Agile / Scrum'],
    },
  ],
  IoT: [
    {
      title: 'Embedded & Firmware Engineer',
      description: 'Program microcontrollers, sensor buses, and low-power edge telemetry.',
      requiredSkills: ['Embedded C', 'ESP32', 'MQTT'],
    },
    {
      title: 'Cloud & Backend Engineer',
      description: 'Ingest real-time MQTT streams and expose telemetry APIs.',
      requiredSkills: ['AWS IoT', 'Python', 'Node.js'],
    },
    {
      title: 'Frontend Dashboard Engineer',
      description: 'Visualize live device metrics, alerts, and control panels.',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      title: 'Hardware / Mechanical Lead',
      description: 'Design enclosures, power budgets, and PCB/sensor integration.',
      requiredSkills: ['Circuit Design', 'SolidWorks', '3D Printing'],
    },
  ],
  Space: [
    {
      title: 'Systems & Simulation Engineer',
      description: 'Model orbital mechanics, kinematics, and mission telemetry constraints.',
      requiredSkills: ['MATLAB', 'Python', 'C++'],
    },
    {
      title: 'Embedded Avionics Engineer',
      description: 'Develop flight/sensor firmware and resilient telemetry protocols.',
      requiredSkills: ['Embedded C', 'ESP32', 'Robotics'],
    },
    {
      title: 'Telemetry Frontend Engineer',
      description: 'Build mission control dashboards and real-time pass tracking UI.',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    },
    {
      title: 'Mechanical / Airframe Lead',
      description: 'Run structural FEA, CAD assemblies, and lightweight payload mounts.',
      requiredSkills: ['SolidWorks', 'ANSYS', '3D Printing'],
    },
  ],
  Hardware: [
    {
      title: 'Hardware & PCB Lead',
      description: 'Architect schematics, sensor interfaces, and embedded control loops.',
      requiredSkills: ['Embedded C', 'Circuit Design', 'C++'],
    },
    {
      title: 'Mechanical & CAD Engineer',
      description: 'Design housings, thermal paths, and rapid 3D-printed assemblies.',
      requiredSkills: ['SolidWorks', '3D Printing', 'ANSYS'],
    },
    {
      title: 'Companion Software Engineer',
      description: 'Build companion diagnostics web/app dashboard and firmware bridge.',
      requiredSkills: ['React', 'TypeScript', 'Python'],
    },
    {
      title: 'Product & Field Validation Lead',
      description: 'Own BOM costing, testing protocols, and deployment readiness.',
      requiredSkills: ['Product Management', 'Market Research', 'Pitch Decks'],
    },
  ],
  Other: [
    {
      title: 'Full-Stack Lead',
      description: 'Own core architecture, API integration, and primary user flows.',
      requiredSkills: ['React', 'TypeScript', 'Node.js'],
    },
    {
      title: 'Domain & Data Specialist',
      description: 'Handle domain research, analytics, and validation modeling.',
      requiredSkills: ['Python', 'Data Analysis', 'SQL'],
    },
    {
      title: 'UI/UX Designer',
      description: 'Design clear user journeys, wireframes, and demo assets.',
      requiredSkills: ['Figma', 'UI/UX Design', 'Design Systems'],
    },
    {
      title: 'Product Strategist',
      description: 'Drive milestone pacing, user interviews, and pitch delivery.',
      requiredSkills: ['Product Management', 'Agile / Scrum', 'Pitch Decks'],
    },
  ],
};

function countSkillOverlap(student: StudentProfile, skills: string[]): number {
  const studentNorm = new Set(student.skills.map((s) => s.toLowerCase().trim()));
  return skills.filter((skill) => studentNorm.has(skill.toLowerCase().trim())).length;
}

function appendKeywordRoles(idea: ProjectIdea, baseRoles: RoleTemplate[]): RoleTemplate[] {
  const text = idea.description.toLowerCase();
  const roles = [...baseRoles];

  const hasRoleKeyword = (term: string) =>
    roles.some((r) => r.title.toLowerCase().includes(term));

  if ((text.includes('bio') || text.includes('health') || text.includes('medical')) && !hasRoleKeyword('bio')) {
    roles[roles.length - 1] = {
      title: 'Health / Bio Data Specialist',
      description: 'Validate clinical/biological datasets, safety rules, and domain metrics.',
      requiredSkills: ['Python', 'Data Analysis', 'SQL'],
    };
  } else if ((text.includes('devops') || text.includes('cloud') || text.includes('kubernetes')) && !hasRoleKeyword('devops')) {
    roles[roles.length - 1] = {
      title: 'Cloud & DevOps Engineer',
      description: 'Automate container builds, CI/CD pipelines, and cloud security.',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS'],
    };
  } else if ((text.includes('startup') || text.includes('market') || text.includes('pitch')) && !hasRoleKeyword('product')) {
    roles[roles.length - 1] = {
      title: 'Product & Pitch Lead',
      description: 'Define go-to-market positioning, user validation, and pitch deck.',
      requiredSkills: ['Product Management', 'Market Research', 'Pitch Decks'],
    };
  }

  return roles;
}

export class MockRoleService implements IRoleService {
  constructor(private repo: IRoleRepository = roleRepository) {}

  async generateRolesForIdea(
    idea: ProjectIdea,
    currentStudent?: StudentProfile | null
  ): Promise<ProjectRole[]> {
    if (!idea || !idea.description.trim()) {
      throw new Error('A valid project idea is required to generate roles.');
    }

    const existing = await this.repo.getRolesForIdea(idea.id);
    if (existing.length > 0) {
      return existing;
    }

    const baseTemplates = DOMAIN_ROLE_TEMPLATES[idea.domain] || DOMAIN_ROLE_TEMPLATES.Other;
    const templates = appendKeywordRoles(idea, baseTemplates);

    let bestRoleIndex = -1;
    if (currentStudent) {
      let bestScore = -1;
      templates.forEach((tpl, idx) => {
        const overlap = countSkillOverlap(currentStudent, tpl.requiredSkills);
        const titleBoost = currentStudent.preferredRoles.some((r) =>
          tpl.title.toLowerCase().includes(r.toLowerCase().split(' ')[0] || '')
        )
          ? 2
          : 0;
        const score = overlap + titleBoost;
        if (score > bestScore) {
          bestScore = score;
          bestRoleIndex = idx;
        }
      });
    }

    const generated: ProjectRole[] = templates.map((tpl, idx) => {
      const isFilledByCreator = Boolean(currentStudent && idx === bestRoleIndex);
      return {
        id: `role-${idea.id}-${idx + 1}`,
        title: tpl.title,
        description: tpl.description,
        requiredSkills: [...tpl.requiredSkills],
        status: isFilledByCreator ? 'Filled' : 'Open',
        assignedStudentId: isFilledByCreator && currentStudent ? currentStudent.id : undefined,
      };
    });

    return this.repo.saveRolesForIdea(idea.id, generated);
  }

  async getRolesForIdea(ideaId: string): Promise<ProjectRole[]> {
    return this.repo.getRolesForIdea(ideaId);
  }

  async saveRolesForIdea(ideaId: string, roles: ProjectRole[]): Promise<ProjectRole[]> {
    if (roles.length === 0) {
      throw new Error('Keep at least one role before searching for teammates.');
    }
    return this.repo.saveRolesForIdea(ideaId, roles);
  }
}

export const roleService: IRoleService = new MockRoleService();
