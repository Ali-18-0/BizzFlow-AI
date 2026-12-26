import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function RoleGuard({ allowedRoles, requireOnboarded = false, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-xs text-zinc-500 font-medium">Loading workspace...</div>
      </div>
    );
  }

  if (!user) {
    const isAdminPath = location.pathname.startsWith('/admin');
    return <Navigate to={isAdminPath ? '/admin/login' : '/login'} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'SYSTEM_ADMIN' ? '/admin/dashboard' : '/app/dashboard'}
        replace
      />
    );
  }

  if (requireOnboarded && user.role !== 'SYSTEM_ADMIN' && !user.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
