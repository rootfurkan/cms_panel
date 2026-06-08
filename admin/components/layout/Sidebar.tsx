'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import {
  LayoutDashboard, FileText, File, FolderOpen,
  Image, Menu, MessageSquare, Settings, Users,
  Puzzle, BarChart3, Search, Briefcase, Wrench,
  FormInput, GalleryHorizontal, Layout, ChevronDown, ChevronRight, Mail, Star, PanelRight, Palette
} from 'lucide-react';

interface MenuItem {
  href: string;
  label: string;
  icon: any;
  roles?: string[]; // undefined = tüm roller görebilir
  children?: { href: string; label: string }[];
}

const coreMenuItems: MenuItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/posts', label: 'Yazılar', icon: FileText },
  { href: '/dashboard/pages', label: 'Sayfalar', icon: File, roles: ['SUPER_ADMIN', 'EDITOR'] },
  { href: '/dashboard/pages/editor', label: 'Sayfa Editörü', icon: Layout, roles: ['SUPER_ADMIN', 'EDITOR'] },
  { href: '/dashboard/categories', label: 'Kategoriler', icon: FolderOpen },
  { href: '/dashboard/media', label: 'Medya', icon: Image },
  { href: '/dashboard/menus', label: 'Menüler', icon: Menu, roles: ['SUPER_ADMIN', 'EDITOR'] },
  { href: '/dashboard/messages', label: 'Mesajlar', icon: MessageSquare, roles: ['SUPER_ADMIN'] },
  { href: '/dashboard/analytics', label: 'Analitik', icon: BarChart3, roles: ['SUPER_ADMIN', 'EDITOR'] },
];

const moduleMenuItems: Record<string, MenuItem> = {
  seo: { href: '/dashboard/seo', label: 'SEO', icon: Search, roles: ['SUPER_ADMIN', 'EDITOR'] },
  portfolio: {
    href: '/dashboard/portfolio',
    label: 'Portfolyo',
    icon: Briefcase,
    roles: ['SUPER_ADMIN', 'EDITOR'],
    children: [
      { href: '/dashboard/portfolio', label: 'Tüm Projeler' },
      { href: '/dashboard/portfolio/categories', label: 'Kategoriler' },
    ],
  },
  services: { href: '/dashboard/services', label: 'Hizmetler', icon: Wrench, roles: ['SUPER_ADMIN', 'EDITOR'] },
  forms: { href: '/dashboard/forms', label: 'Form Builder', icon: FormInput, roles: ['SUPER_ADMIN', 'EDITOR'] },
  mail: { href: '/dashboard/mail', label: 'Mail Yönetimi', icon: Mail, roles: ['SUPER_ADMIN', 'EDITOR'] },
  gallery: { href: '/dashboard/gallery', label: 'Galeri', icon: GalleryHorizontal, roles: ['SUPER_ADMIN', 'EDITOR'] },
  references: { href: '/dashboard/references', label: 'Referanslar', icon: Star, roles: ['SUPER_ADMIN', 'EDITOR'] },
  sidebar: { href: '/dashboard/sidebar', label: 'Sidebar', icon: PanelRight, roles: ['SUPER_ADMIN', 'EDITOR'] },
};

const bottomMenuItems: MenuItem[] = [
  { href: '/dashboard/modules', label: 'Modüller', icon: Puzzle, roles: ['SUPER_ADMIN'] },
  { href: '/dashboard/users', label: 'Kullanıcılar', icon: Users, roles: ['SUPER_ADMIN', 'EDITOR'] },
  { href: '/dashboard/theme', label: 'Tema', icon: Palette, roles: ['SUPER_ADMIN', 'EDITOR'] },
  { href: '/dashboard/settings', label: 'Ayarlar', icon: Settings, roles: ['SUPER_ADMIN', 'EDITOR'] },
];

function canSee(item: MenuItem, role: string): boolean {
  if (!item.roles) return true;
  return item.roles.includes(role);
}

function SidebarItem({ item, pathname }: { item: MenuItem; pathname: string }) {
  const isActive = pathname === item.href;
  const isChildActive = item.children?.some((c) => pathname === c.href);
  const [open, setOpen] = useState(isChildActive || false);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            isChildActive
              ? 'bg-primary text-primary-foreground'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
          )}
        >
          <item.icon className="h-4 w-4" />
          <span className="flex-1 text-left">{item.label}</span>
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
        {open && (
          <div className="ml-7 mt-1 space-y-1">
            {item.children.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                className={cn(
                  'flex items-center px-3 py-1.5 rounded-lg text-sm transition-colors',
                  pathname === child.href
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700',
                )}
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
        isActive
          ? 'bg-primary text-primary-foreground'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
      )}
    >
      <item.icon className="h-4 w-4" />
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [activeModules, setActiveModules] = useState<string[]>([]);

  const role = user?.role ?? 'AUTHOR';

  useEffect(() => {
    api.get('/modules').then((res) => {
      const active = res.data.filter((m: any) => m.isActive).map((m: any) => m.slug);
      setActiveModules(active);
    }).catch(() => {});
  }, [pathname]);

  const activeModuleItems = activeModules
    .filter((slug) => moduleMenuItems[slug])
    .map((slug) => moduleMenuItems[slug])
    .filter((item) => canSee(item, role));

  const visibleCoreItems = coreMenuItems.filter((item) => canSee(item, role));
  const visibleBottomItems = bottomMenuItems.filter((item) => canSee(item, role));

  const allItems = [...visibleCoreItems, ...activeModuleItems];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <img src="/crm-logo-dark.png" width={180} />
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {allItems.map((item) => (
          <SidebarItem key={item.href} item={item} pathname={pathname} />
        ))}
        {visibleBottomItems.length > 0 && (
          <div className="pt-4 border-t mt-4 space-y-1">
            {visibleBottomItems.map((item) => (
              <SidebarItem key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        )}
      </nav>
    </aside>
  );
}
