'use client';

import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { ShieldX } from 'lucide-react';
import Link from 'next/link';

// Her route için minimum gerekli rol seviyesi
// 'prefix' mantığıyla çalışır: /dashboard/posts/new de /dashboard/posts kuralına tabi olur
const routeRules: { prefix: string; roles: string[] }[] = [
  // Sadece SUPER_ADMIN
  { prefix: '/dashboard/modules', roles: ['SUPER_ADMIN'] },

  // SUPER_ADMIN + EDITOR
  { prefix: '/dashboard/pages',     roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/menus',     roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/messages',  roles: ['SUPER_ADMIN'] },
  { prefix: '/dashboard/analytics', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/seo',       roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/portfolio', roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/services',  roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/forms',     roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/mail',      roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/gallery',     roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/references',  roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/users',       roles: ['SUPER_ADMIN', 'EDITOR'] },
  { prefix: '/dashboard/settings',  roles: ['SUPER_ADMIN', 'EDITOR'] },
];

function isAllowed(pathname: string, role: string): boolean {
  // En uzun eşleşen prefix'i bul (daha spesifik kural kazanır)
  const matched = routeRules
    .filter((r) => pathname === r.prefix || pathname.startsWith(r.prefix + '/'))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];

  if (!matched) return true; // Kuralsız route → herkese açık
  return matched.roles.includes(role);
}

export default function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const role = user?.role ?? 'AUTHOR';

  if (!isAllowed(pathname, role)) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4 max-w-sm px-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
              <ShieldX className="w-8 h-8 text-red-500" />
            </div>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Yetkisiz Erişim
          </h1>
          <p className="text-sm text-muted-foreground">
            Bu sayfayı görüntülemek için yetkiniz bulunmuyor. Lütfen yöneticinizle iletişime geçin.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gray-900 text-white hover:bg-black transition-colors"
          >
            Dashboard'a Dön
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
