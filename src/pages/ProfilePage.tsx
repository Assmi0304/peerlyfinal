import { useState } from 'react';
import { User, FolderGit2, Code2, Laptop } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../hooks/useAuth';
import { AppRoute, StudentProfile, StudentProject, AvailabilityStatus, YearOfStudy } from '../types';
import { AvatarConfig } from '../types/avatar';
import { avatarService } from '../services/avatarService';
import { ProfileBannerCard } from '../components/profile/ProfileBannerCard';
import { ProfileOverviewTab } from '../components/profile/ProfileOverviewTab';
import { ProfileSkillsTab } from '../components/profile/ProfileSkillsTab';
import { ProfileProjectsTab } from '../components/profile/ProfileProjectsTab';
import { ProfilePreferencesTab } from '../components/profile/ProfilePreferencesTab';
import {
  ProfileEditModals,
  ProfileEditFormState,
  NewProjectFormState,
} from '../components/profile/ProfileEditModals';

interface ProfilePageProps {
  onNavigate?: (route: AppRoute) => void;
}

type ProfileTab = 'overview' | 'skills' | 'projects' | 'preferences';

export function ProfilePage({ onNavigate: _onNavigate }: ProfilePageProps) {
  const { toast } = useToast();
  const { user } = useAuth();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAvatarStudioOpen, setIsAvatarStudioOpen] = useState(false);
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

  const [profile, setProfile] = useState<StudentProfile>(() => {
    const saved = sessionStorage.getItem('peerly_student_profile');
    if (saved) {
      try {
        return JSON.parse(saved) as StudentProfile;
      } catch {
        // fallback to default profile below
      }
    }

    return {
      id: user?.id || 'student-current',
      name: user?.fullName || 'Assmi Singh',
      avatarSeed: user?.avatarSeed || 'assmi-singh',
      avatarBgColor: '#0B0D10',
      college: user?.collegeName ? user.collegeName.split(',')[0] : 'PSIT Kanpur',
      branch: 'Computer Science & Engineering',
      year: '3rd Year' as YearOfStudy,
      rollNumber: user?.collegeRollNumber || '2101640100088',
      universityRollNumber: user?.universityRollNumber || 'AKTU-2101640100088',
      headline: 'Full-Stack Developer & Distributed Systems Architect',
      bio: 'Passionate about building scalable web platforms, microservices in Go & TypeScript, and zero-slop dark user interfaces. Currently leading backend development for national hackathon teams.',
      skills: ['React', 'TypeScript', 'Node.js', 'Go', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'GraphQL', 'System Design'],
      interests: ['Distributed Systems', 'Open Source', 'Hackathons', 'Developer Tooling', 'Fintech'],
      goals: [
        'Win Smart India Hackathon 2026',
        'Publish an open-source high-throughput API gateway',
        'Contribute to core developer infrastructure',
      ],
      experienceLevel: 'Advanced',
      availability: 'Actively Looking' as AvailabilityStatus,
      preferredRoles: ['Full-Stack Lead', 'Backend Engineer', 'Systems Architect'],
      hackathonsCount: 4,
      projectsCount: 3,
      endorsementsCount: 28,
      githubHandle: 'assmi-singh',
      linkedinHandle: 'assmisingh',
      joinedDate: 'August 2024',
      status: 'online',
      projects: [
        {
          id: 'p-1',
          title: 'Peerly College Networking Engine',
          description: 'College-restricted peer discovery, AI match scoring, and team formation workspace for engineering universities.',
          role: 'Lead Architect',
          techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Express'],
          githubUrl: 'https://github.com/assmi-singh/peerly',
          date: 'Aug 2026',
        },
        {
          id: 'p-2',
          title: 'KubeGuard Microservice Mesh',
          description: 'Lightweight service discovery and health monitoring agent with automated failover and telemetry metrics.',
          role: 'Backend Engineer',
          techStack: ['Go', 'gRPC', 'Docker', 'PostgreSQL'],
          githubUrl: 'https://github.com/assmi-singh/kubeguard',
          date: 'June 2026',
        },
        {
          id: 'p-3',
          title: 'NeuralTrace Vision Diagnostics',
          description: 'Multimodal computer vision pipeline for automated defect recognition in high-speed manufacturing lines.',
          role: 'Full-Stack Lead',
          techStack: ['Python', 'PyTorch', 'React', 'FastAPI'],
          githubUrl: 'https://github.com/assmi-singh/neuraltrace',
          date: 'April 2026',
        },
      ],
    };
  });

  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(() => {
    const decoded = avatarService.decodeConfig(profile.avatarSeed);
    return decoded || avatarService.getDefaultConfig(profile.avatarSeed);
  });

  const [endorsedSkills, setEndorsedSkills] = useState<Record<string, number>>({
    React: 14,
    TypeScript: 18,
    Go: 9,
    'Node.js': 12,
    PostgreSQL: 8,
    Docker: 6,
    'System Design': 15,
  });

  const [userEndorsed, setUserEndorsed] = useState<Record<string, boolean>>({});

  const [editForm, setEditForm] = useState<ProfileEditFormState>({
    name: profile.name,
    headline: profile.headline,
    bio: profile.bio,
    branch: profile.branch,
    year: profile.year,
    githubHandle: profile.githubHandle || '',
    linkedinHandle: profile.linkedinHandle || '',
  });

  const [newProject, setNewProject] = useState<NewProjectFormState>({
    title: '',
    description: '',
    role: '',
    techStack: '',
    githubUrl: '',
    liveUrl: '',
  });

  const [newSkillInput, setNewSkillInput] = useState('');

  const saveProfileState = (updated: StudentProfile) => {
    setProfile(updated);
    sessionStorage.setItem('peerly_student_profile', JSON.stringify(updated));
  };

  const handleSaveProfile = () => {
    const updated: StudentProfile = {
      ...profile,
      name: editForm.name,
      headline: editForm.headline,
      bio: editForm.bio,
      branch: editForm.branch,
      year: editForm.year,
      githubHandle: editForm.githubHandle,
      linkedinHandle: editForm.linkedinHandle,
    };
    saveProfileState(updated);
    setIsEditOpen(false);
    toast.success('Profile Updated', 'Your identity card has been updated.');
  };

  const handleSaveAvatar = (newConfig: AvatarConfig, encodedSeed: string) => {
    setAvatarConfig(newConfig);
    saveProfileState({ ...profile, avatarSeed: encodedSeed });
    toast.success('Avatar Saved', 'Your canonical Peerly avatar identity is updated.');
  };

  const handleToggleAvailability = (newStatus: AvailabilityStatus) => {
    saveProfileState({ ...profile, availability: newStatus });
    toast.info('Status Updated', `Availability set to ${newStatus}.`);
  };

  const handleEndorseSkill = (skill: string) => {
    if (userEndorsed[skill]) {
      setUserEndorsed((prev) => ({ ...prev, [skill]: false }));
      setEndorsedSkills((prev) => ({ ...prev, [skill]: Math.max((prev[skill] || 1) - 1, 0) }));
      toast.info('Endorsement Removed', `Removed endorsement for ${skill}.`);
    } else {
      setUserEndorsed((prev) => ({ ...prev, [skill]: true }));
      setEndorsedSkills((prev) => ({ ...prev, [skill]: (prev[skill] || 0) + 1 }));
      setProfile((prev) => ({ ...prev, endorsementsCount: (prev.endorsementsCount || 0) + 1 }));
      toast.success('Skill Endorsed!', `You endorsed ${skill}.`);
    }
  };

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !profile.skills.includes(trimmed)) {
      saveProfileState({ ...profile, skills: [...profile.skills, trimmed] });
      setEndorsedSkills((prev) => ({ ...prev, [trimmed]: 1 }));
      setNewSkillInput('');
      toast.success('Skill Added', `${trimmed} added to your verified stack.`);
    }
  };

  const handleAddProject = () => {
    if (!newProject.title.trim() || !newProject.description.trim()) {
      toast.warning('Required Fields', 'Please provide project title and description.');
      return;
    }

    const createdProj: StudentProject = {
      id: `p-${Date.now()}`,
      title: newProject.title,
      description: newProject.description,
      role: newProject.role || 'Contributor',
      techStack: newProject.techStack.split(',').map((t) => t.trim()).filter(Boolean),
      githubUrl: newProject.githubUrl || undefined,
      liveUrl: newProject.liveUrl || undefined,
      date: 'Aug 2026',
    };

    saveProfileState({
      ...profile,
      projects: [createdProj, ...(profile.projects || [])],
      projectsCount: (profile.projectsCount || 0) + 1,
    });
    setIsAddProjectOpen(false);
    setNewProject({ title: '', description: '', role: '', techStack: '', githubUrl: '', liveUrl: '' });
    toast.success('Project Showcased', `${createdProj.title} has been added to your profile.`);
  };

  const handleDeleteProject = (projId: string) => {
    saveProfileState({
      ...profile,
      projects: (profile.projects || []).filter((p) => p.id !== projId),
      projectsCount: Math.max((profile.projectsCount || 1) - 1, 0),
    });
    toast.info('Project Removed', 'Project removed from showcase.');
  };

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        <ProfileBannerCard
          profile={profile}
          avatarConfig={avatarConfig}
          onOpenAvatarStudio={() => setIsAvatarStudioOpen(true)}
          onOpenEditProfile={() => {
            setEditForm({
              name: profile.name,
              headline: profile.headline,
              bio: profile.bio,
              branch: profile.branch,
              year: profile.year,
              githubHandle: profile.githubHandle || '',
              linkedinHandle: profile.linkedinHandle || '',
            });
            setIsEditOpen(true);
          }}
          onChangeAvailability={handleToggleAvailability}
        />

        <div className="mt-8 pb-3 border-b border-[#1A1F26] overflow-x-auto no-scrollbar">
          <Tabs
            variant="pill"
            size="sm"
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as ProfileTab)}
            tabs={[
              { id: 'overview', label: 'Overview & Mission', icon: <User className="w-4 h-4" /> },
              {
                id: 'skills',
                label: 'Skills & Endorsements',
                count: profile.skills.length,
                icon: <Code2 className="w-4 h-4" />,
              },
              {
                id: 'projects',
                label: 'Projects Showcase',
                count: profile.projects?.length || 0,
                icon: <FolderGit2 className="w-4 h-4" />,
              },
              { id: 'preferences', label: 'Collaboration Preferences', icon: <Laptop className="w-4 h-4" /> },
            ]}
          />
        </div>

        <div role="tabpanel" aria-label={activeTab}>
          {activeTab === 'overview' && (
            <ProfileOverviewTab
              profile={profile}
              onOpenAvatarStudio={() => setIsAvatarStudioOpen(true)}
            />
          )}

          {activeTab === 'skills' && (
            <ProfileSkillsTab
              skills={profile.skills}
              endorsedSkills={endorsedSkills}
              userEndorsed={userEndorsed}
              newSkillInput={newSkillInput}
              onNewSkillInputChange={setNewSkillInput}
              onAddSkill={handleAddSkill}
              onEndorseSkill={handleEndorseSkill}
            />
          )}

          {activeTab === 'projects' && (
            <ProfileProjectsTab
              projects={profile.projects}
              onOpenAddProject={() => setIsAddProjectOpen(true)}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'preferences' && (
            <ProfilePreferencesTab
              profile={profile}
              onToggleWomenOnlyOptIn={(nextValue) => {
                saveProfileState({ ...profile, womenOnlyTeamOptIn: nextValue });
                toast.info(
                  'Preference Saved',
                  nextValue
                    ? 'Women-Only Team matching opt-in enabled.'
                    : 'Women-Only Team matching opt-in disabled.'
                );
              }}
            />
          )}
        </div>

        <ProfileEditModals
          isAvatarStudioOpen={isAvatarStudioOpen}
          onCloseAvatarStudio={() => setIsAvatarStudioOpen(false)}
          avatarConfig={avatarConfig}
          onSaveAvatar={handleSaveAvatar}
          isEditOpen={isEditOpen}
          onCloseEdit={() => setIsEditOpen(false)}
          editForm={editForm}
          onEditFormChange={setEditForm}
          onSaveProfile={handleSaveProfile}
          isAddProjectOpen={isAddProjectOpen}
          onCloseAddProject={() => setIsAddProjectOpen(false)}
          newProject={newProject}
          onNewProjectChange={setNewProject}
          onAddProject={handleAddProject}
        />
      </Container>
    </div>
  );
}
