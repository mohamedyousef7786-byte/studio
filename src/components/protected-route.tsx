'use client';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { Spinner } from './spinner';
import type { UserRole } from '@/lib/types';

export default function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}) {
  const { user, userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (userRole && !allowedRoles.includes(userRole)) {
        router.replace(userRole === 'admin' ? '/admin/products' : '/dashboard');
      }
    }
  }, [user, userRole, loading, router, allowedRoles]);

  if (loading || !user || (userRole && !allowedRoles.includes(userRole))) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Spinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}
