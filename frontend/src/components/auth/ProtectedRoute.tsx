import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/user';
import { ROUTES } from '@/utils/constants';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role_name)) {
    // Redirect to appropriate dashboard based on role
    if (user.role_name === 'admin') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    } else if (user.role_name === 'recruiter') {
      return <Navigate to={ROUTES.RECRUITER_DASHBOARD} replace />;
    } else {
      return <Navigate to={ROUTES.CANDIDATE_DASHBOARD} replace />;
    }
  }

  return <>{children}</>;
};
