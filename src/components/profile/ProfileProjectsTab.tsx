import React from 'react';
import { Plus, ExternalLink, Trash2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StudentProject } from '../../types';

interface ProfileProjectsTabProps {
  projects?: StudentProject[];
  onOpenAddProject: () => void;
  onDeleteProject: (projectId: string) => void;
}

export const ProfileProjectsTab: React.FC<ProfileProjectsTabProps> = ({
  projects,
  onOpenAddProject,
  onDeleteProject,
}) => {
  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">Showcased Engineering &amp; Design Projects</h3>
          <p className="text-xs text-[#A7ADB5]">Demonstrate your technical depth to teammates and hackathon organizers.</p>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={onOpenAddProject}
        >
          Add Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects?.map((proj) => (
          <Card key={proj.id} variant="default" className="p-6 border-[#1A1F26] flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h4 className="font-bold text-white text-base">{proj.title}</h4>
                  <span className="text-xs font-mono text-[#38BDF8]">{proj.role} • {proj.date}</span>
                </div>

                <div className="flex items-center gap-1">
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-md hover:bg-white/10 text-[#A7ADB5] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                      aria-label={`View ${proj.title} repository`}
                      title="View Repository"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    className="p-1.5 rounded-md hover:bg-rose-500/20 text-[#8E97A4] hover:text-rose-400 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    aria-label={`Delete ${proj.title}`}
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#A7ADB5] leading-relaxed mt-2">
                {proj.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#1A1F26]">
              {proj.techStack.map((tech) => (
                <Badge key={tech} variant="dark" size="sm">
                  {tech}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
