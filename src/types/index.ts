/**
 * Peerly Domain & Application Types
 * Phase 1-12 Unified Domain Models
 */

import type {
  ProjectDomain,
  TeamActivityItem,
  TeamChatMessage,
  TeamInvite,
  TeamRiskAssessment,
  TeamScoreBreakdown,
  TeamTaskItem,
  WeeklyAvailability,
  WorkStyleProfile,
} from './teamBuilder';

export type YearOfStudy = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'Postgraduate' | 'Alumni';

export type AvailabilityStatus = 'Actively Looking' | 'Open to Collaboration' | 'Focused on Current Team' | 'Unavailable';

export interface Skill {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'AI / ML' | 'Mobile' | 'Design' | 'DevOps' | 'Hardware' | 'Product' | 'Data';
  level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface Interest {
  id: string;
  name: string;
  tag: string;
}

export interface StudentProject {
  id: string;
  title: string;
  description: string;
  role: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  date: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  avatarSeed: string;
  avatarBgColor?: string;
  college: string;
  branch: string;
  year: YearOfStudy;
  rollNumber?: string;
  universityRollNumber?: string;
  headline: string;
  bio: string;
  skills: string[];
  interests: string[];
  goals: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  availability: AvailabilityStatus;
  preferredRoles: string[];
  hackathonsCount: number;
  projectsCount: number;
  matchScore?: number;
  matchReason?: string;
  githubHandle?: string;
  linkedinHandle?: string;
  projects?: StudentProject[];
  endorsementsCount?: number;
  joinedDate?: string;
  status?: 'online' | 'busy' | 'away' | 'offline';
  weeklyAvailability?: WeeklyAvailability;
  workStyleProfile?: WorkStyleProfile;
  womenOnlyTeamOptIn?: boolean;
}

export interface TeamMember {
  studentId: string;
  name?: string;
  avatarSeed?: string;
  role: string;
  joinedAt: string;
  isLead?: boolean;
}

export interface TeamMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export type TeamCategory = 'Hackathon' | 'Startup' | 'Research' | 'Course Project' | 'Open Source';

export interface Team {
  id: string;
  name: string;
  tagline: string;
  description: string;
  targetCompetition?: string;
  category?: TeamCategory;
  lookingForRoles: string[];
  members: TeamMember[];
  openSpots: number;
  createdAt: string;
  strengthScore?: number;
  status: 'Forming' | 'Active' | 'Complete';
  milestones?: TeamMilestone[];
  repositoryUrl?: string;
  meetingSchedule?: string;
  domain?: ProjectDomain;
  projectIdea?: string;
  invites?: TeamInvite[];
  tasks?: TeamTaskItem[];
  chatMessages?: TeamChatMessage[];
  activityFeed?: TeamActivityItem[];
  riskAssessment?: TeamRiskAssessment;
  scoreBreakdown?: TeamScoreBreakdown;
  lockedFromBuilder?: boolean;
}

export type PostCategory = 
  | 'Hackathon' 
  | 'Startup' 
  | 'Research' 
  | 'Coursework' 
  | 'Open Source' 
  | 'Design Project' 
  | 'Technical Project';

export type ProjectType = 
  | 'Web / Full-Stack' 
  | 'AI / Machine Learning' 
  | 'Mobile App' 
  | 'Hardware / IoT' 
  | 'UI / UX Design' 
  | 'Robotics' 
  | 'Systems & DevOps' 
  | 'Data Science' 
  | 'Interdisciplinary';

export type PostUrgency = 'High' | 'Normal' | 'Flexible';

export type PostStatus = 'Open' | 'Filled' | 'Archived';

export type PostSortOption = 'newest' | 'relevance' | 'engagement' | 'urgency';

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatarSeed: string;
  authorAvatarBgColor?: string;
  authorCollege: string;
  authorBranch: string;
  content: string;
  createdAt: string;
}

export interface CollaborationInterest {
  id: string;
  postId: string;
  studentId: string;
  studentName: string;
  studentAvatarSeed: string;
  studentAvatarBgColor?: string;
  studentCollege: string;
  studentBranch: string;
  note?: string;
  createdAt: string;
}

export interface PostEngagementState {
  postId: string;
  likesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  hasApplied: boolean;
  commentsCount: number;
}

export interface CollaborationPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarSeed: string;
  authorAvatarBgColor?: string;
  authorCollege: string;
  authorBranch: string;
  title: string;
  description: string;
  category: PostCategory;
  collaborationType?: string;
  projectType?: string;
  requiredRoles: string[];
  preferredRoles?: string[];
  requiredSkills: string[];
  teamSize: string;
  urgency: PostUrgency;
  availability?: string;
  deadline?: string;
  createdAt: string;
  updatedAt?: string;
  applicantsCount: number;
  likesCount?: number;
  commentsCount?: number;
  status: PostStatus;
  isBookmarked?: boolean;
  viewsCount?: number;
}

export interface PostFilterOptions {
  query?: string;
  category?: string;
  projectType?: string;
  urgency?: string;
  skill?: string;
  role?: string;
  availability?: string;
  status?: PostStatus | 'All';
  tab?: 'all' | 'my-posts' | 'bookmarked';
  authorId?: string;
  sortBy?: PostSortOption;
}

export interface CreatePostPayload {
  title: string;
  description: string;
  category: PostCategory;
  projectType?: string;
  requiredRoles: string[];
  preferredRoles?: string[];
  requiredSkills: string[];
  teamSize: string;
  urgency: PostUrgency;
  availability?: string;
  deadline?: string;
}

export interface UpdatePostPayload {
  title?: string;
  description?: string;
  category?: PostCategory;
  projectType?: string;
  requiredRoles?: string[];
  preferredRoles?: string[];
  requiredSkills?: string[];
  teamSize?: string;
  urgency?: PostUrgency;
  availability?: string;
  deadline?: string;
  status?: PostStatus;
}

export interface MatchDimensions {
  skillsSynergy: number;
  roleCompatibility: number;
  interestOverlap: number;
  projectGoals: number;
  scheduleFit: number;
}

export interface MatchingSignal {
  type: 'skill' | 'interest' | 'schedule' | 'role' | 'goal' | 'academic';
  label: string;
  detail: string;
  strength: 'high' | 'medium' | 'synergy';
}

export interface MatchAnalysis {
  strengths: string[];
  potentialGaps: string[];
  recommendationNote: string;
}

export interface Match {
  id: string;
  studentId: string;
  targetStudentId: string;
  targetStudent: StudentProfile;
  overallScore: number;
  skillCompatibility: number;
  roleCompatibility: number;
  availabilityCompatibility: number;
  dimensionScores?: MatchDimensions;
  explanation: string;
  analysis: MatchAnalysis;
  matchingSignals?: MatchingSignal[];
  calculatedAt?: string;
}

export interface ProfileCompletenessAnalysis {
  score: number;
  isComplete: boolean;
  missingFields: string[];
  tips: string[];
}

export type ConnectionStatus = 'connected' | 'requested' | 'pending_approval' | 'declined' | 'none';

export interface Connection {
  id: string;
  studentId: string; // The peer student ID relative to perspective
  student: StudentProfile; // The peer student profile
  requesterId?: string; // ID of student who sent the request
  recipientId?: string; // ID of student who received the request
  requester?: StudentProfile;
  recipient?: StudentProfile;
  status: 'connected' | 'requested' | 'pending_approval' | 'declined';
  connectedSince?: string;
  createdAt?: string;
  updatedAt?: string;
  mutualConnectionsCount: number;
  note?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarSeed: string;
  text: string;
  timestamp: string;
  isSelf?: boolean;
  codeSnippet?: {
    language: string;
    code: string;
  };
}

export interface Conversation {
  id: string;
  participant: StudentProfile;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned?: boolean;
  messages: ChatMessage[];
}

export interface ChatroomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarSeed: string;
  senderRole?: string;
  text: string;
  timestamp: string;
  pinned?: boolean;
}

export interface Chatroom {
  id: string;
  name: string;
  tagline: string;
  category: 'Hackathons' | 'Tech Guilds' | 'Design & UX' | 'Campus Hubs' | 'Startups & Ideas';
  memberCount: number;
  activeCount: number;
  iconName: string;
  tags: string[];
  isJoined: boolean;
  messages: ChatroomMessage[];
}

export interface Notification {
  id: string;
  type: 'connection_request' | 'match_alert' | 'team_invite' | 'message' | 'post_interest' | 'system';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  actor?: {
    name: string;
    avatarSeed: string;
  };
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  name: string;
  avatarSeed: string;
  college: string;
  branch: string;
  year: string;
  reputationScore: number;
  collaborationsCompleted: number;
  hackathonWins: number;
  endorsements: number;
  tier: 'Diamond' | 'Platinum' | 'Gold' | 'Silver';
  topSkills: string[];
}

export type ProfileVisibility = 'college_only' | 'public_verified' | 'private';

export type ConnectionTab = 'connected' | 'pending' | 'requested';

export interface UserSettings {
  profileVisibility: ProfileVisibility;
  allowTeamInvites: boolean;
  emailMatchAlerts: boolean;
  emailDirectMessages: boolean;
  instantChatSound: boolean;
  themePreference: 'dark_editorial';
  universityDomainLock: string;
}

export type AppRoute = 
  | '/'
  | '/about'
  | '/login'
  | '/signup'
  | '/onboarding'
  | '/dashboard'
  | '/discover'
  | '/profile'
  | '/posts'
  | '/community'
  | '/faculty'
  | '/matches'
  | '/connections'
  | '/messages'
  | '/chatrooms'
  | '/teams'
  | '/team-builder'
  | '/leaderboard'
  | '/notifications'
  | '/settings'
  | '/pilot'
  | '/design-system';

export interface RouteMeta {
  path: AppRoute;
  label: string;
  description: string;
  category: 'public' | 'application';
  phase: number;
  iconName?: string;
}

export * from './auth';
export * from './teamBuilder';
