'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Package, ReceiptText, Users, Building2 } from 'lucide-react';
import { PlasticIcon } from '@/components/icons';

const navItems = [
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/transactions', label: 'Transactions', icon: ReceiptText },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col border-r bg-background sm:flex">
        <div className="flex h-16 items-center border-b px-6">
            <Link href="/admin/products" className="flex items-center gap-2 font-semibold">
                <PlasticIcon className="h-6 w-6 text-primary" />
                <span>Plastic Track</span>
            </Link>
        </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <Button
            key={item.href}
            variant={pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
            className="w-full justify-start"
            asChild
          >
            <Link href={item.href}>
              <item.icon className="mr-2 h-4 w-4" />
              {item.label}
            </Link>
          </Button>
        ))}
      </nav>
    </aside>
  );
}
