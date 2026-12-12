import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight, CheckCircle2, CircleDot, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { ProjectIdea, ProjectRole } from '../../types/teamBuilder';

export interface RoleBreakdownStepProps {
  idea: ProjectIdea;
  roles: ProjectRole[];
  currentStudentId?: string;
  isFindingTeams: boolean;
  onChangeRoles: (roles: ProjectRole[]) => void;
  onEditIdea: () => void;
  onFindTeams: () => void;
}

export const RoleBreakdownStep: React.FC<RoleBreakdownStepProps> = ({
  idea,
  roles,
  currentStudentId,
  isFindingTeams,
  onChangeRoles,
  onEditIdea,
  onFindTeams,
}) => {
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newRoleSkills, setNewRoleSkills] = useState('');
  const [showAddRole, setShowAddRole] = useState(false);

  const handleUpdateRoleTitle = (roleId: string, title: string) => {
    onChangeRoles(roles.map((r) => (r.id === roleId ? { ...r, title } : r)));
  };

  const handleToggleRoleStatus = (roleId: string) => {
    onChangeRoles(
      roles.map((r) => {
        if (r.id !== roleId) return r;
        const nextStatus = r.status === 'Filled' ? 'Open' : 'Filled';
        return {
          ...r,
          status: nextStatus,
          assignedStudentId:
            nextStatus === 'Filled' ? r.assignedStudentId || currentStudentId : undefined,
        };
      })
    );
  };

  const handleRemoveSkill = (roleId: string, skill: string) => {
    onChangeRoles(
      roles.map((r) =>
        r.id === roleId
          ? { ...r, requiredSkills: r.requiredSkills.filter((s) => s !== skill) }
          : r
      )
    );
  };

  const handleAddSkill = (roleId: string) => {
    const draft = (skillDrafts[roleId] || '').trim();
    if (!draft) return;

    onChangeRoles(
      roles.map((r) => {
        if (r.id !== roleId) return r;
        if (r.requiredSkills.some((s) => s.toLowerCase() === draft.toLowerCase())) return r;
        return { ...r, requiredSkills: [...r.requiredSkills, draft] };
      })
    );
    setSkillDrafts((prev) => ({ ...prev, [roleId]: '' }));
  };

  const handleRemoveRole = (roleId: string) => {
    if (roles.length <= 1) return;
    onChangeRoles(roles.filter((r) => r.id !== roleId));
  };

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRoleTitle.trim();
    if (!trimmed) return;

    const skills = newRoleSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const added: ProjectRole = {
      id: `role-custom-${Date.now()}`,
      title: trimmed,
      description: 'Custom project role added by team builder.',
      requiredSkills: skills.length > 0 ? skills : ['Collaboration', 'Problem Solving'],
      status: 'Open',
    };

    onChangeRoles([...roles, added]);
    setNewRoleTitle('');
    setNewRoleSkills('');
    setShowAddRole(false);
  };

  return (
    <div className="space-y-6">
      {/* Idea Summary Header */}
      <Card variant="default" className="p-5 border-[#1A1F26] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="tech" size="sm">{idea.domain}</Badge>
            <span className="text-xs font-mono text-[#8E97A4]">ACTIVE IDEA BLUEPRINT</span>
          </div>
          <h2 className="text-lg font-bold text-white">{idea.title}</h2>
          <p className="text-xs sm:text-sm text-[#A7ADB5] line-clamp-2">{idea.description}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onEditIdea} className="shrink-0">
          Edit Idea
        </Button>
      </Card>

      {/* Role Cards Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-white">Role Breakdown ({roles.length})</h3>
          <p className="text-xs sm:text-sm text-[#A7ADB5]">
            Edit role titles, adjust required skills, or mark slots as Filled or Open before matching.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowAddRole((prev) => !prev)}
        >
          Add Role
        </Button>
      </div>

      {/* Add Role Inline Panel */}
      {showAddRole && (
        <Card variant="default" className="p-4 border-[#2563FF]/40 bg-[#0B0D10]">
          <form onSubmit={handleAddRole} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <Input
                label="New Role Title"
                placeholder="e.g. QA & Demo Engineer"
                value={newRoleTitle}
                onChange={(e) => setNewRoleTitle(e.target.value)}
              />
            </div>
            <div className="sm:col-span-6">
              <Input
                label="Required Skills (comma-separated)"
                placeholder="e.g. Playwright, TypeScript, Docker"
                value={newRoleSkills}
                onChange={(e) => setNewRoleSkills(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <Button type="submit" variant="primary" size="md" className="w-full">
                Add
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {roles.map((role) => {
          const isFilled = role.status === 'Filled';
          return (
            <Card
              key={role.id}
              variant="default"
              className="p-5 border-[#1A1F26] flex flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <label htmlFor={`role-title-${role.id}`} className="sr-only">
                      Role title
                    </label>
                    <input
                      id={`role-title-${role.id}`}
                      type="text"
                      value={role.title}
                      onChange={(e) => handleUpdateRoleTitle(role.id, e.target.value)}
                      className="w-full bg-transparent text-base font-bold text-white border-b border-transparent hover:border-[#1E2530] focus:border-[#2563FF] focus:outline-none pb-0.5"
                      aria-label={`Role title for ${role.title}`}
                    />
                    <p className="text-xs text-[#8E97A4] mt-1">{role.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleRoleStatus(role.id)}
                      aria-pressed={isFilled}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                        isFilled
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-[#2563FF]/15 text-[#38BDF8] border-[#2563FF]/30'
                      }`}
                    >
                      {isFilled ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CircleDot className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {role.status}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveRole(role.id)}
                      disabled={roles.length <= 1}
                      aria-label={`Remove role ${role.title}`}
                      className="p-1.5 rounded-lg text-[#8E97A4] hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Required Skills */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
                    Required Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {role.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#11151A] border border-[#1E2530] text-xs text-white"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(role.id, skill)}
                          aria-label={`Remove skill ${skill} from ${role.title}`}
                          className="text-[#8E97A4] hover:text-rose-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add Skill Inline Input */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#1A1F26]">
                <input
                  type="text"
                  value={skillDrafts[role.id] || ''}
                  onChange={(e) =>
                    setSkillDrafts((prev) => ({ ...prev, [role.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(role.id);
                    }
                  }}
                  placeholder="Add skill (e.g. GraphQL)"
                  aria-label={`Add required skill to ${role.title}`}
                  className="flex-1 h-9 bg-[#080A0C] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-lg px-3 text-xs text-white placeholder:text-[#8E97A4]"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleAddSkill(role.id)}
                >
                  Add skill
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Bottom Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#1A1F26]">
        <p className="text-xs text-[#8E97A4] font-mono">
          {roles.filter((r) => r.status === 'Filled').length} Filled •{' '}
          {roles.filter((r) => r.status === 'Open').length} Open roles to match
        </p>
        <Button
          type="button"
          variant="primary"
          size="lg"
          isLoading={isFindingTeams}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          onClick={onFindTeams}
          className="w-full sm:w-auto"
        >
          Find my team
        </Button>
      </div>
    </div>
  );
};
