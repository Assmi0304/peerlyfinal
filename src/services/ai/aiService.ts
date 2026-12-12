import { apiClient, isRemoteApiEnabled } from '../../lib/api';
import { mockAiProvider } from './mockAiProvider';
import {
  AvatarSynthesisRequest,
  AvatarSynthesisResponse,
  IAiService,
  MatchExplanationRequest,
  MatchExplanationResponse,
} from './types';

/**
 * Peerly AI Service Boundary
 * Browser code never calls external AI APIs directly.
 * When VITE_API_BASE_URL is configured, requests route through the backend `/ai/*` endpoints.
 * Otherwise, deterministic mock data is returned locally.
 */
export class AiService implements IAiService {
  async synthesizeAvatar(request: AvatarSynthesisRequest): Promise<AvatarSynthesisResponse> {
    if (isRemoteApiEnabled()) {
      return apiClient.post<AvatarSynthesisResponse>('/ai/avatar/synthesize', request);
    }
    return mockAiProvider.synthesizeAvatar(request);
  }

  async generateMatchNarrative(request: MatchExplanationRequest): Promise<MatchExplanationResponse> {
    if (isRemoteApiEnabled()) {
      return apiClient.post<MatchExplanationResponse>('/ai/matches/explain', request);
    }
    return mockAiProvider.generateMatchNarrative(request);
  }
}

export const aiService = new AiService();
