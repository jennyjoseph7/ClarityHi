export const ROLES = {
  CANDIDATE: 'candidate',
  RECRUITER: 'recruiter',
  ADMIN: 'admin',
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  CANDIDATE_DASHBOARD: '/dashboard/candidate',
  RECRUITER_DASHBOARD: '/dashboard/recruiter',
  ADMIN_DASHBOARD: '/dashboard/admin',
} as const;

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
