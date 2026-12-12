import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { TeamCategory } from '../../types';

export interface CreateTeamFormPayload {
  name: string;
  tagline: string;
  description: string;
  targetCompetition: string;
  category: TeamCategory;
  lookingForRoles: string[];
  meetingSchedule: string;
}

export interface CreateTeamDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTeamFormPayload) => Promise<void>;
  onValidationError: () => void;
}

export const CreateTeamDialog: React.FC<CreateTeamDialogProps> = ({
  isOpen,
  onClose,
  onCreate,
  onValidationError,
}) => {
  const [teamName, setTeamName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [competition, setCompetition] = useState('');
  const [category, setCategory] = useState<TeamCategory>('Hackathon');
  const [lookingRoles, setLookingRoles] = useState('');
  const [meetingSchedule, setMeetingSchedule] = useState('');

  const handleSubmit = async () => {
    if (!teamName.trim() || !tagline.trim()) {
      onValidationError();
      return;
    }

    await onCreate({
      name: teamName.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      targetCompetition: competition.trim() || 'General Innovation',
      category,
      lookingForRoles: lookingRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      meetingSchedule: meetingSchedule.trim() || 'TBD',
    });

    setTeamName('');
    setTagline('');
    setDescription('');
    setCompetition('');
    setLookingRoles('');
    setMeetingSchedule('');
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Register a New Campus Team"
      description="Build a multidisciplinary squad for national competitions and startups."
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Create Team
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-2">
        <Input
          label="Team Name"
          placeholder="e.g. NexusAI Health"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />

        <Input
          label="Short Tagline"
          placeholder="e.g. Autonomous AI triage for rural clinics"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            options={[
              { value: 'Hackathon', label: 'Hackathon' },
              { value: 'Startup', label: 'Startup' },
              { value: 'Research', label: 'Research' },
              { value: 'Course Project', label: 'Course Project' },
            ]}
            value={category}
            onChange={(e) => setCategory(e.target.value as TeamCategory)}
          />

          <Input
            label="Target Competition / Initiative"
            placeholder="e.g. Smart India Hackathon 2026"
            value={competition}
            onChange={(e) => setCompetition(e.target.value)}
          />
        </div>

        <Textarea
          label="Project Description"
          rows={3}
          placeholder="Detail the technical architecture, target problem, and current milestones..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Input
          label="Open Roles Needed (comma-separated)"
          placeholder="e.g. UI/UX Designer, Mobile Flutter Dev"
          value={lookingRoles}
          onChange={(e) => setLookingRoles(e.target.value)}
        />

        <Input
          label="Weekly Meeting Schedule"
          placeholder="e.g. Wednesdays & Sundays 8:00 PM"
          value={meetingSchedule}
          onChange={(e) => setMeetingSchedule(e.target.value)}
        />
      </div>
    </Dialog>
  );
};
