import apiClient from './client';

export interface SystemMetricsResponse {
  total_users: number;
  total_jobs: number;
  total_resumes: number;
  total_applications: number;
  total_matches: number;
  active_jobs: number;
  recent_signups: number;
  recent_job_posts: number;
}

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  user_email: string;
  action: string;
  resource_type: string;
  resource_id: number;
  details: Record<string, any>;
}

export interface AuditLogsResponse {
  logs: AuditLogEntry[];
  total_count: number;
}

export const adminApi = {
  getMetrics: async (): Promise<SystemMetricsResponse> => {
    const response = await apiClient.get<SystemMetricsResponse>('/admin/metrics');
    return response.data;
  },

  getAuditLogs: async (limit: number = 50, offset: number = 0): Promise<AuditLogsResponse> => {
    const response = await apiClient.get<AuditLogsResponse>('/admin/audit-logs', {
      params: { limit, offset }
    });
    return response.data;
  },
};