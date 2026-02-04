import apiClient from './client';

export interface MatchCalculateRequest {
  resume_id: number;
  job_id: number;
}

export interface SkillBreakdown {
  required_matched: string[];
  required_missing: string[];
  preferred_matched: string[];
  score_details: Array<{
    skill: string;
    points: number;
    reason: string;
  }>;
}

export interface ExperienceBreakdown {
  level_match: boolean;
  points: number;
  reason?: string;
}

export interface EducationBreakdown {
  degree_match: boolean;
  field_match: boolean;
  points: number;
}

export interface MatchBreakdown {
  skills?: SkillBreakdown;
  experience?: ExperienceBreakdown;
  education?: EducationBreakdown;
}

export interface MatchResponse {
  id: number;
  resume_id: number;
  job_id: number;
  score: number;
  breakdown?: MatchBreakdown;
  created_at: string;
  updated_at: string;
}

export interface MatchListResponse {
  id: number;
  job_id: number;
  job_title: string;
  job_company: string;
  score: number;
  created_at: string;
}

export interface MatchDetailResponse {
  id: number;
  resume_id: number;
  job_id: number;
  job_title: string;
  job_company: string;
  score: number;
  breakdown?: MatchBreakdown;
  created_at: string;
  updated_at: string;
}

export const matchesApi = {
  calculate: async (data: MatchCalculateRequest): Promise<MatchResponse> => {
    const response = await apiClient.post<MatchResponse>('/matches/calculate', data);
    return response.data;
  },

  calculateBatch: async (resumeId: number): Promise<MatchResponse[]> => {
    const response = await apiClient.post<MatchResponse[]>(`/matches/batch/${resumeId}`);
    return response.data;
  },

  getForResume: async (resumeId: number): Promise<MatchListResponse[]> => {
    const response = await apiClient.get<MatchListResponse[]>(`/matches/resume/${resumeId}`);
    return response.data;
  },

  getForJob: async (jobId: number): Promise<MatchDetailResponse[]> => {
    const response = await apiClient.get<MatchDetailResponse[]>(`/matches/job/${jobId}`);
    return response.data;
  },

  get: async (matchId: number): Promise<MatchResponse> => {
    const response = await apiClient.get<MatchResponse>(`/matches/${matchId}`);
    return response.data;
  },
};
