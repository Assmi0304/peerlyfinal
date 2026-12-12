import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { AvatarCreatorModal } from '../avatar/AvatarCreatorModal';
import { AvatarConfig } from '../../types/avatar';
import { YearOfStudy } from '../../types';

export interface ProfileEditFormState {
  name: string;
  headline: string;
  bio: string;
  branch: string;
  year: YearOfStudy;
  githubHandle: string;
  linkedinHandle: string;
}

export interface NewProjectFormState {
  title: string;
  description: string;
  role: string;
  techStack: string;
  githubUrl: string;
  liveUrl: string;
}

interface ProfileEditModalsProps {
  isAvatarStudioOpen: boolean;
  onCloseAvatarStudio: () => void;
  avatarConfig: AvatarConfig;
  onSaveAvatar: (newConfig: AvatarConfig, encodedSeed: string) => void;
  isEditOpen: boolean;
  onCloseEdit: () => void;
  editForm: ProfileEditFormState;
  onEditFormChange: (next: ProfileEditFormState) => void;
  onSaveProfile: () => void;
  isAddProjectOpen: boolean;
  onCloseAddProject: () => void;
  newProject: NewProjectFormState;
  onNewProjectChange: (next: NewProjectFormState) => void;
  onAddProject: () => void;
}

export const ProfileEditModals: React.FC<ProfileEditModalsProps> = ({
  isAvatarStudioOpen,
  onCloseAvatarStudio,
  avatarConfig,
  onSaveAvatar,
  isEditOpen,
  onCloseEdit,
  editForm,
  onEditFormChange,
  onSaveProfile,
  isAddProjectOpen,
  onCloseAddProject,
  newProject,
  onNewProjectChange,
  onAddProject,
}) => {
  return (
    <>
      <AvatarCreatorModal
        isOpen={isAvatarStudioOpen}
        onClose={onCloseAvatarStudio}
        initialConfig={avatarConfig}
        onSave={onSaveAvatar}
      />

      <Dialog
        isOpen={isEditOpen}
        onClose={onCloseEdit}
        title="Edit Profile Information"
        description="Update your academic headline, collaboration bio, and handle links."
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button variant="ghost" size="sm" onClick={onCloseEdit}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={onSaveProfile}>
              Save Changes
            </Button>
          </div>
        }
      >
        <div className="space-y-4 pt-2">
          <Input
            label="Full Name"
            value={editForm.name}
            onChange={(e) => onEditFormChange({ ...editForm, name: e.target.value })}
          />
          <Input
            label="Student Headline"
            value={editForm.headline}
            onChange={(e) => onEditFormChange({ ...editForm, headline: e.target.value })}
          />
          <Textarea
            label="Collaboration Bio"
            value={editForm.bio}
            onChange={(e) => onEditFormChange({ ...editForm, bio: e.target.value })}
            rows={4}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="GitHub Handle"
              value={editForm.githubHandle}
              onChange={(e) => onEditFormChange({ ...editForm, githubHandle: e.target.value })}
              placeholder="e.g. assmi-singh"
            />
            <Input
              label="LinkedIn Handle"
              value={editForm.linkedinHandle}
              onChange={(e) => onEditFormChange({ ...editForm, linkedinHandle: e.target.value })}
              placeholder="e.g. assmisingh"
            />
          </div>
        </div>
      </Dialog>

      <Dialog
        isOpen={isAddProjectOpen}
        onClose={onCloseAddProject}
        title="Add Project to Showcase"
        description="Demonstrate your tech stack and past engineering work."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button variant="ghost" size="sm" onClick={onCloseAddProject}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={onAddProject}>
              Publish Project
            </Button>
          </div>
        }
      >
        <div className="space-y-3.5 pt-2">
          <Input
            label="Project Title"
            value={newProject.title}
            onChange={(e) => onNewProjectChange({ ...newProject, title: e.target.value })}
            placeholder="e.g. Microservice Mesh Controller"
            required
          />
          <Input
            label="Your Role"
            value={newProject.role}
            onChange={(e) => onNewProjectChange({ ...newProject, role: e.target.value })}
            placeholder="e.g. Lead Architect / Full-Stack Engineer"
          />
          <Textarea
            label="Project Description"
            value={newProject.description}
            onChange={(e) => onNewProjectChange({ ...newProject, description: e.target.value })}
            placeholder="Brief description of the challenge, architecture, and impact..."
            rows={3}
            required
          />
          <Input
            label="Tech Stack (comma-separated)"
            value={newProject.techStack}
            onChange={(e) => onNewProjectChange({ ...newProject, techStack: e.target.value })}
            placeholder="e.g. React, TypeScript, Go, PostgreSQL"
          />
          <Input
            label="GitHub Repository URL (optional)"
            value={newProject.githubUrl}
            onChange={(e) => onNewProjectChange({ ...newProject, githubUrl: e.target.value })}
            placeholder="https://github.com/..."
          />
        </div>
      </Dialog>
    </>
  );
};
