import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Plus, 
  Trash2, 
  Clock, 
  Users, 
  Layers, 
  Briefcase, 
  Flame, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Badge } from '../ui/Badge';
import { 
  CollaborationPost, 
  CreatePostPayload, 
  UpdatePostPayload, 
  PostCategory, 
  PostUrgency, 
  PostStatus 
} from '../../types';

export interface CreateEditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postToEdit?: CollaborationPost | null;
  onSubmit: (data: CreatePostPayload | UpdatePostPayload) => Promise<void>;
  isSubmitting?: boolean;
}

const CATEGORIES: PostCategory[] = [
  'Hackathon',
  'Startup',
  'Research',
  'Open Source',
  'Coursework',
  'Design Project',
  'Technical Project',
];

const PROJECT_TYPES = [
  'Web / Full-Stack',
  'AI / Machine Learning',
  'Mobile App',
  'Hardware / IoT',
  'UI / UX Design',
  'Robotics',
  'Systems & DevOps',
  'Data Science',
  'Interdisciplinary',
];

const SUGGESTED_ROLES = [
  'Frontend Engineer',
  'Backend Developer',
  'UI/UX Designer',
  'ML Engineer',
  'Full-Stack Developer',
  'Mobile (Flutter/React Native)',
  'Hardware / IoT Engineer',
  'Robotics Lead',
  'Technical Co-Founder',
];

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Python',
  'PyTorch',
  'Figma',
  'Node.js',
  'FastAPI',
  'Go',
  'Docker',
  'Tailwind CSS',
  'OpenCV',
  'Flutter',
  'PostgreSQL',
];

export const CreateEditPostModal: React.FC<CreateEditPostModalProps> = ({
  isOpen,
  onClose,
  postToEdit,
  onSubmit,
  isSubmitting = false,
}) => {
  const isEditMode = Boolean(postToEdit);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PostCategory>('Hackathon');
  const [projectType, setProjectType] = useState<string>('Web / Full-Stack');
  const [urgency, setUrgency] = useState<PostUrgency>('Normal');
  const [teamSize, setTeamSize] = useState('3-4 Students');
  const [availability, setAvailability] = useState('10-15 hrs/week');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<PostStatus>('Open');

  // Dynamic tags
  const [requiredRoles, setRequiredRoles] = useState<string[]>([]);
  const [roleInput, setRoleInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  // Validation
  const [validationError, setValidationError] = useState<string | null>(null);

  // Reset or initialize values
  useEffect(() => {
    if (postToEdit) {
      setTitle(postToEdit.title);
      setDescription(postToEdit.description);
      setCategory(postToEdit.category);
      setProjectType(postToEdit.projectType || 'Web / Full-Stack');
      setUrgency(postToEdit.urgency);
      setTeamSize(postToEdit.teamSize);
      setAvailability(postToEdit.availability || '10-15 hrs/week');
      setDeadline(postToEdit.deadline || '');
      setStatus(postToEdit.status);
      setRequiredRoles([...postToEdit.requiredRoles]);
      setRequiredSkills([...postToEdit.requiredSkills]);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Hackathon');
      setProjectType('Web / Full-Stack');
      setUrgency('Normal');
      setTeamSize('3-4 Students');
      setAvailability('10-15 hrs/week');
      setDeadline('');
      setStatus('Open');
      setRequiredRoles(['Full-Stack Developer']);
      setRequiredSkills(['React', 'TypeScript']);
    }
    setRoleInput('');
    setSkillInput('');
    setValidationError(null);
  }, [postToEdit, isOpen]);

  const handleAddRole = (roleToAdd: string) => {
    const clean = roleToAdd.trim();
    if (!clean) return;
    if (!requiredRoles.includes(clean)) {
      setRequiredRoles((prev) => [...prev, clean]);
    }
    setRoleInput('');
  };

  const handleRemoveRole = (roleToRemove: string) => {
    setRequiredRoles((prev) => prev.filter((r) => r !== roleToRemove));
  };

  const handleAddSkill = (skillToAdd: string) => {
    const clean = skillToAdd.trim();
    if (!clean) return;
    if (!requiredSkills.includes(clean)) {
      setRequiredSkills((prev) => [...prev, clean]);
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setRequiredSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validation
    if (title.trim().length < 5) {
      setValidationError('Project title must be at least 5 characters long.');
      return;
    }
    if (description.trim().length < 20) {
      setValidationError('Project description must be at least 20 characters to explain the opportunity clearly.');
      return;
    }
    if (requiredRoles.length === 0) {
      setValidationError('Please specify at least one role you are looking for.');
      return;
    }
    if (requiredSkills.length === 0) {
      setValidationError('Please specify at least one required skill or technology.');
      return;
    }

    try {
      if (isEditMode) {
        const payload: UpdatePostPayload = {
          title: title.trim(),
          description: description.trim(),
          category,
          projectType,
          urgency,
          teamSize,
          availability,
          deadline: deadline.trim() || undefined,
          status,
          requiredRoles,
          requiredSkills,
        };
        await onSubmit(payload);
      } else {
        const payload: CreatePostPayload = {
          title: title.trim(),
          description: description.trim(),
          category,
          projectType,
          urgency,
          teamSize,
          availability,
          deadline: deadline.trim() || undefined,
          requiredRoles,
          requiredSkills,
        };
        await onSubmit(payload);
      }
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save collaboration post.';
      setValidationError(msg);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Collaboration Post' : 'Create Collaboration Post'}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 pt-2">
        {validationError && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono text-[#A7ADB5] block">
            Post Title <span className="text-rose-400">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Looking for a Senior UI/UX Designer for Smart India Hackathon"
            className="text-sm font-medium"
            required
          />
          <p className="text-[11px] font-mono text-[#8E97A4]">
            A clear, specific headline describing your project goal and key collaborator needed.
          </p>
        </div>

        {/* Category & Project Type Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Collaboration Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PostCategory)}
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0D10] text-white border border-[#1A1F26] focus:outline-none focus:border-[#2563FF]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Project Domain <span className="text-rose-400">*</span>
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0D10] text-white border border-[#1A1F26] focus:outline-none focus:border-[#2563FF]"
            >
              {PROJECT_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Urgency & Commitment & Team Size */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Urgency Level
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as PostUrgency)}
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0D10] text-white border border-[#1A1F26] focus:outline-none focus:border-[#2563FF]"
            >
              <option value="High">🔥 High (Immediate Need)</option>
              <option value="Normal">⚡ Normal (Upcoming)</option>
              <option value="Flexible">🌱 Flexible (Ongoing)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Target Team Size
            </label>
            <Input
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              placeholder="e.g. 4 Students (2 confirmed)"
              className="text-xs font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Weekly Commitment
            </label>
            <Input
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              placeholder="e.g. 10-15 hrs/week"
              className="text-xs font-mono"
            />
          </div>
        </div>

        {/* Deadline & Edit Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Application Deadline / Milestone Date
            </label>
            <Input
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g. Sep 15, 2026 or Next Friday"
              className="text-xs font-mono"
            />
          </div>

          {isEditMode && (
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[#A7ADB5] block">
                Post Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PostStatus)}
                className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0D10] text-white border border-[#1A1F26] focus:outline-none focus:border-[#2563FF]"
              >
                <option value="Open">🟢 Open (Accepting Applications)</option>
                <option value="Filled">🟡 Filled (Team Formed)</option>
                <option value="Archived">⚪ Archived (Closed)</option>
              </select>
            </div>
          )}
        </div>

        {/* Required Roles */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-[#A7ADB5] block">
            Roles Needed <span className="text-rose-400">*</span>
          </label>
          <div className="flex gap-2">
            <Input
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRole(roleInput);
                }
              }}
              placeholder="Add role (e.g. Frontend Engineer, ML Specialist) and press Enter"
              className="text-xs font-mono flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleAddRole(roleInput)}
              className="shrink-0 text-xs font-mono"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add
            </Button>
          </div>

          {/* Role pills */}
          {requiredRoles.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {requiredRoles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-[#161B22] text-[#38BDF8] border border-[#2563FF]/30"
                >
                  {role}
                  <button
                    type="button"
                    onClick={() => handleRemoveRole(role)}
                    className="hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Suggestions */}
          <div className="flex flex-wrap gap-1 pt-1">
            <span className="text-[10px] font-mono text-[#8E97A4] mr-1 self-center">Suggestions:</span>
            {SUGGESTED_ROLES.filter((r) => !requiredRoles.includes(r)).slice(0, 4).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleAddRole(role)}
                className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#11151A] text-[#8E97A4] hover:text-[#A7ADB5] border border-[#1A1F26] cursor-pointer"
              >
                + {role}
              </button>
            ))}
          </div>
        </div>

        {/* Required Skills */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-[#A7ADB5] block">
            Required Technologies & Skills <span className="text-rose-400">*</span>
          </label>
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(skillInput);
                }
              }}
              placeholder="Add skill (e.g. React, PyTorch, Figma) and press Enter"
              className="text-xs font-mono flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleAddSkill(skillInput)}
              className="shrink-0 text-xs font-mono"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add
            </Button>
          </div>

          {/* Skill pills */}
          {requiredSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-[#11151A] text-[#A7ADB5] border border-[#1A1F26]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Skill suggestions */}
          <div className="flex flex-wrap gap-1 pt-1">
            <span className="text-[10px] font-mono text-[#8E97A4] mr-1 self-center">Suggestions:</span>
            {SUGGESTED_SKILLS.filter((s) => !requiredSkills.includes(s)).slice(0, 5).map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => handleAddSkill(skill)}
                className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#11151A] text-[#8E97A4] hover:text-[#A7ADB5] border border-[#1A1F26] cursor-pointer"
              >
                + {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-[#A7ADB5] block">
              Project Description & Pitch <span className="text-rose-400">*</span>
            </label>
            <span className="text-[10px] font-mono text-[#8E97A4]">
              {description.length} chars (min 20)
            </span>
          </div>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe what you are building, the current progress, what responsibilities the collaborator will have, and what makes this opportunity compelling..."
            className="text-xs leading-relaxed"
            required
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1A1F26]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs font-mono text-[#A7ADB5]"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
            className="text-xs font-mono min-w-28"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Saving...</span>
              </span>
            ) : isEditMode ? (
              'Save Changes'
            ) : (
              'Publish Opportunity'
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
