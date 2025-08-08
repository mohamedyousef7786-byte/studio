'use client';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Spinner } from '@/components/spinner';

export default function Home() {
  const { user, userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (userRole === 'admin') {
          router.replace('/admin/products');
        } else if (userRole === 'customer') {
          router.replace('/dashboard');
        } else {
          router.replace('/login');
        }
      } else {
        router.replace('/login');
      }
    }
  }, [user, userRole, loading, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Spinner size="lg" />
    </div>
  );
}
