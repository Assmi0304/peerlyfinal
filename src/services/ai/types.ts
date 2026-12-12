import { AvatarConfig } from '../../types/avatar';
import { Match, StudentProfile } from '../../types';

export interface AvatarSynthesisRequest {
  prompt: string;
  preferredGender?: 'feminine' | 'masculine' | 'neutral';
}

export interface AvatarSynthesisResponse {
  config: AvatarConfig;
  source: 'mock' | 'backend-api';
}

export interface MatchExplanationRequest {
  currentStudent: StudentProfile;
  candidate: StudentProfile;
  match: Match;
}

export interface MatchExplanationResponse {
  summary: string;
  source: 'mock' | 'backend-api';
}

export interface IAiService {
  synthesizeAvatar(request: AvatarSynthesisRequest): Promise<AvatarSynthesisResponse>;
  generateMatchNarrative(request: MatchExplanationRequest): Promise<MatchExplanationResponse>;
}
