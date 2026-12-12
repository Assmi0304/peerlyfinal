import React, { useState } from 'react';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { ideaService } from '../../services/ideaService';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { ProjectDomain, ProjectIdea } from '../../types/teamBuilder';
import { AppRoute } from '../../types';

export const PROJECT_DOMAINS: ProjectDomain[] = [
  'AI/ML',
  'Web',
  'IoT',
  'Space',
  'Hardware',
  'Other',
];

export interface ProjectIdeaBuilderCardProps {
  onNavigate?: (route: AppRoute) => void;
  onIdeaCreated?: (idea: ProjectIdea) => void;
  initialIdea?: ProjectIdea | null;
}

export const ProjectIdeaBuilderCard: React.FC<ProjectIdeaBuilderCardProps> = ({
  onNavigate,
  onIdeaCreated,
  initialIdea,
}) => {
  const { currentStudent } = useCurrentStudent();
  const [description, setDescription] = useState(initialIdea?.description || '');
  const [domain, setDomain] = useState<ProjectDomain>(initialIdea?.domain || 'AI/ML');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const createdIdea = await ideaService.submitIdea({
        description,
        domain,
        createdByStudentId: currentStudent?.id,
      });

      if (onIdeaCreated) {
        onIdeaCreated(createdIdea);
      } else if (onNavigate) {
        onNavigate('/team-builder');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start team builder.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      variant="elevated"
      className="p-6 sm:p-7 border-[#1E2530] bg-gradient-to-br from-[#0B0D10] via-[#0B0D10] to-[#111827]/70"
    >
      <form onSubmit={handleSubmit} className="space-y-5" aria-label="Project-driven team builder">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Project-Driven Team Builder
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Pitch an idea. Assemble a compatible squad.
            </h2>
            <p className="text-sm text-[#A7ADB5] mt-1">
              Describe what you want to build and Peerly will break it into roles, suggest balanced teams, and check pair chemistry before sending invites.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#A7ADB5] shrink-0">
            <Layers className="w-3.5 h-3.5 text-[#2563FF]" aria-hidden="true" />
            4-Step Flow
          </div>
        </div>

        <Textarea
          id="dashboard-project-idea-input"
          label="Project Idea"
          placeholder="Example: Build an offline-first rural clinic triage assistant using lightweight PyTorch vision models, FastAPI inference, and a React clinician dashboard..."
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (error) setError(null);
          }}
          error={error || undefined}
          helperText="Minimum 10 characters. Include target users, stack preferences, or hardware needs for sharper role extraction."
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5]">
              Project Domain
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Project domain">
              {PROJECT_DOMAINS.map((chip) => {
                const isSelected = domain === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setDomain(chip)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                      isSelected
                        ? 'bg-[#2563FF] text-white border-[#2563FF] font-semibold shadow-sm'
                        : 'bg-[#080A0C] text-[#A7ADB5] border-[#1A1F26] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="shrink-0">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
              className="w-full sm:w-auto"
            >
              Build my team
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
};
