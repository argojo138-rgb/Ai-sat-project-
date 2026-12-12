import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Skeleton from '../ui/Skeleton';

const RoleGuard = ({ roles = ['admin'], children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8"><Skeleton className="h-48" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

export default RoleGuard;
