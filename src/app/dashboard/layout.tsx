import ProtectedRoute from '@/components/protected-route';
import Header from '@/components/header';
import { PlasticIcon } from '@/components/icons';
import Link from 'next/link';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['customer', 'admin']}>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
            <Link href="/dashboard" className="flex items-center gap-2">
                <PlasticIcon className="h-6 w-6 text-primary" />
                <span className="hidden text-xl font-bold sm:inline-block">Express Plastics</span>
            </Link>
            
            <Header />
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
