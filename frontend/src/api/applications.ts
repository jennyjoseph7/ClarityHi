import apiClient from './client';

export interface ApplicationCreateRequest {
  job_id: number;
  resume_id: number;
  cover_letter?: string;
}

export interface ApplicationUpdateRequest {
  status?: 'submitted' | 'reviewed' | 'interview' | 'offer' | 'accepted' | 'rejected' | 'withdrawn';
  cover_letter?: string;
}

export interface ApplicationResponse {
  id: number;
  candidate_id: number;
  job_id: number;
  resume_id: number;
  job_title: string;
  job_company: string;
  resume_filename: string;
  status: 'submitted' | 'reviewed' | 'interview' | 'offer' | 'accepted' | 'rejected' | 'withdrawn';
  cover_letter?: string;
  submitted_at: string;
  status_updated_at: string;
}

export interface ApplicationListResponse {
  id: number;
  job_id: number;
  job_title: string;
  job_company: string;
  resume_id: number;
  resume_filename: string;
  status: 'submitted' | 'reviewed' | 'interview' | 'offer' | 'accepted' | 'rejected' | 'withdrawn';
  submitted_at: string;
}

export const applicationsApi = {
  create: async (data: ApplicationCreateRequest): Promise<ApplicationResponse> => {
    const response = await apiClient.post<ApplicationResponse>('/applications/', data);
    return response.data;
  },

  list: async (): Promise<ApplicationListResponse[]> => {
    const response = await apiClient.get<ApplicationListResponse[]>('/applications/');
    return response.data;
  },

  get: async (applicationId: number): Promise<ApplicationResponse> => {
    const response = await apiClient.get<ApplicationResponse>(`/applications/${applicationId}`);
    return response.data;
  },

  update: async (applicationId: number, data: ApplicationUpdateRequest): Promise<ApplicationResponse> => {
    const response = await apiClient.put<ApplicationResponse>(`/applications/${applicationId}`, data);
    return response.data;
  },

  delete: async (applicationId: number): Promise<void> => {
    await apiClient.delete(`/applications/${applicationId}`);
  },
};