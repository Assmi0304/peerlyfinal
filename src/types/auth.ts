/**
 * Phase 4 — College-Restricted Authentication Domain Models
 * Strictly typed definitions for institutional identity, college mappings, and authentication sessions.
 */

export interface University {
  id: string;
  name: string;
  shortName: string;
  state: string;
  rollNumberPattern?: string;
  rollNumberPlaceholder?: string;
  rollNumberHelpText?: string;
}

export interface College {
  id: string;
  name: string;
  shortName: string;
  universityId: string;
  city: string;
  state: string;
  emailDomain?: string; // e.g. "psit.edu", "iitk.ac.in"
  rollNumberPattern: string; // Regex pattern as string
  rollNumberPlaceholder: string;
  rollNumberHelpText: string;
  active: boolean;
  codePrefix?: string;
}

export interface InstitutionalIdentity {
  collegeId: string;
  collegeName: string;
  universityId: string;
  universityName: string;
  collegeRollNumber: string;
  universityRollNumber?: string;
}

export interface AuthUser {
  id: string;
  studentId?: string; // Linked mock student ID if available
  fullName: string;
  email: string;
  collegeId: string;
  collegeName: string;
  universityId: string;
  universityName: string;
  collegeRollNumber: string;
  universityRollNumber?: string;
  avatarSeed: string;
  avatarBgColor?: string;
  status: 'active' | 'pending_verification' | 'suspended';
  createdAt: string;
  lastLoginAt: string;
}

export interface AuthSession {
  userId: string;
  token: string; // Mock session token
  authenticated: boolean;
  createdAt: string;
  expiresAt: string;
}

export type AuthStatus = 'authenticated' | 'unauthenticated' | 'loading';

export interface AuthState {
  user: AuthUser | null;
  session: AuthSession | null;
  status: AuthStatus;
  error: string | null;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  hint?: string;
}

export interface LoginCredentials {
  identifier: string; // Email or College Roll Number
  password?: string;
}

export interface SignupPayload {
  collegeId: string;
  collegeRollNumber: string;
  universityRollNumber?: string;
  fullName: string;
  email: string;
  password?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  session?: AuthSession;
  error?: string;
}
