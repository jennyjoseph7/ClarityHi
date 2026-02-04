import apiClient from './client';

export type ResumeStatus = 'uploaded' | 'processing' | 'completed' | 'failed';

export interface ResumeUploadResponse {
  id: number;
  user_id: number;
  original_filename: string;
  file_size: number;
  status: ResumeStatus;
  celery_task_id?: string;
  created_at: string;
}

export interface ResumeStatusResponse {
  id: number;
  user_id: number;
  original_filename: string;
  status: ResumeStatus;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ParsedResumeData {
  contact?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  skills?: Array<{
    name: string;
    normalized: string;
    evidence?: string;
  }>;
  experience?: Array<{
    company: string;
    role: string;
    duration: string;
    description?: string;
  }>;
  projects?: Array<{
    title: string;
    technologies: string[];
    description?: string;
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    year?: string;
  }>;
  certifications?: Array<{
    name: string;
    issuer?: string;
    year?: string;
  }>;
}

export interface ResumeDetailResponse {
  id: number;
  user_id: number;
  original_filename: string;
  file_size: number;
  status: ResumeStatus;
  extracted_text?: string;
  parsed_data?: ParsedResumeData;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ResumeListItem {
  id: number;
  original_filename: string;
  status: ResumeStatus;
  created_at: string;
}

export const resumesApi = {
  upload: async (file: File): Promise<ResumeUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ResumeUploadResponse>('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  list: async (): Promise<ResumeListItem[]> => {
    const response = await apiClient.get<ResumeListItem[]>('/resumes/');
    return response.data;
  },

  getStatus: async (resumeId: number): Promise<ResumeStatusResponse> => {
    const response = await apiClient.get<ResumeStatusResponse>(`/resumes/${resumeId}/status`);
    return response.data;
  },

  getDetail: async (resumeId: number): Promise<ResumeDetailResponse> => {
    const response = await apiClient.get<ResumeDetailResponse>(`/resumes/${resumeId}`);
    return response.data;
  },

  delete: async (resumeId: number): Promise<void> => {
    await apiClient.delete(`/resumes/${resumeId}`);
  },
};
