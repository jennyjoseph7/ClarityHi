import apiClient from './client';

export type JobStatus = 'draft' | 'published' | 'closed';
export type WorkType = 'remote' | 'hybrid' | 'onsite';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'executive';

export interface JobCreateRequest {
  title: string;
  company: string;
  location?: string;
  work_type?: WorkType;
  experience_level?: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  description: string;
}

export interface JobUpdateRequest {
  title?: string;
  company?: string;
  location?: string;
  work_type?: WorkType;
  experience_level?: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  description?: string;
  status?: JobStatus;
}

export interface RequiredSkill {
  name: string;
  years_preferred?: number;
}

export interface PreferredSkill {
  name: string;
}

export interface EducationRequirement {
  level?: string;
  field?: string;
}

export interface ExperienceYears {
  min?: number;
  max?: number;
}

export interface ExtractedRequirements {
  required_skills: RequiredSkill[];
  preferred_skills: PreferredSkill[];
  education?: EducationRequirement;
  experience_years?: ExperienceYears;
}

export interface QualityIssue {
  type: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

export interface JobResponse {
  id: number;
  recruiter_id: number;
  title: string;
  company: string;
  location?: string;
  work_type?: WorkType;
  experience_level?: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  description: string;
  status: JobStatus;
  extracted_requirements?: ExtractedRequirements;
  quality_score?: number;
  quality_issues?: QualityIssue[];
  created_at: string;
  updated_at: string;
}

export interface JobListResponse {
  id: number;
  title: string;
  company: string;
  location?: string;
  work_type?: WorkType;
  experience_level?: ExperienceLevel;
  status: JobStatus;
  quality_score?: number;
  created_at: string;
}

export interface JobAnalysisResponse {
  extracted_requirements: ExtractedRequirements;
  quality_score: number;
  quality_issues: QualityIssue[];
}

export const jobsApi = {
  create: async (data: JobCreateRequest): Promise<JobResponse> => {
    const response = await apiClient.post<JobResponse>('/jobs/', data);
    return response.data;
  },

  list: async (): Promise<JobListResponse[]> => {
    const response = await apiClient.get<JobListResponse[]>('/jobs/');
    return response.data;
  },

  listPublic: async (): Promise<JobListResponse[]> => {
    const response = await apiClient.get<JobListResponse[]>('/jobs/public');
    return response.data;
  },

  get: async (jobId: number): Promise<JobResponse> => {
    const response = await apiClient.get<JobResponse>(`/jobs/${jobId}`);
    return response.data;
  },

  update: async (jobId: number, data: JobUpdateRequest): Promise<JobResponse> => {
    const response = await apiClient.put<JobResponse>(`/jobs/${jobId}`, data);
    return response.data;
  },

  delete: async (jobId: number): Promise<void> => {
    await apiClient.delete(`/jobs/${jobId}`);
  },

  publish: async (jobId: number): Promise<JobResponse> => {
    const response = await apiClient.post<JobResponse>(`/jobs/${jobId}/publish`);
    return response.data;
  },

  analyze: async (jobId: number): Promise<JobAnalysisResponse> => {
    const response = await apiClient.post<JobAnalysisResponse>(`/jobs/${jobId}/analyze`);
    return response.data;
  },
};
