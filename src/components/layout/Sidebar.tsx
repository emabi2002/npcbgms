'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  AlertTriangle,
  FileCheck,
  Users,
  Shield,
  FolderOpen,
  BarChart3,
  Bell,
  Settings,
  ChevronDown,
  ChevronRight,
  Building2,
  Gavel,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: 'red' | 'yellow' | 'blue';
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Board Resolutions',
    href: '/resolutions',
    icon: Gavel,
    badge: 3,
    badgeColor: 'red',
  },
  {
    label: 'Procurement Issues',
    href: '/issues',
    icon: AlertTriangle,
    badge: 5,
    badgeColor: 'yellow',
  },
  {
    label: 'Contracts',
    href: '/contracts',
    icon: FileCheck,
  },
  {
    label: 'Meetings & Actions',
    href: '/meetings',
    icon: Users,
  },
  {
    label: 'Audit & Compliance',
    href: '/audit',
    icon: Shield,
  },
  {
    label: 'Documents',
    href: '/documents',
    icon: FolderOpen,
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: BarChart3,
  },
  {
    label: 'Notifications',
    href: '/notifications',
    icon: Bell,
    badge: 4,
    badgeColor: 'blue',
  },
  {
    label: 'Administration',
    icon: Building2,
    children: [
      { label: 'Users', href: '/admin/users', icon: Users },
      { label: 'Departments', href: '/admin/departments', icon: Building2 },
      { label: 'Roles & Permissions', href: '/admin/roles', icon: Shield },
    ],
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
  },
];

interface SidebarItemProps {
  item: MenuItem;
  isCollapsed?: boolean;
}

function SidebarItem({ item, isCollapsed }: SidebarItemProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const isActive = item.href === pathname;
  const hasChildren = item.children && item.children.length > 0;
  const Icon = item.icon;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 rounded-md transition-colors cursor-pointer hover:bg-gray-700/50 hover:text-white',
            isOpen && 'bg-gray-700/30'
          )}
        >
          <Icon className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </>
          )}
        </button>
        {isOpen && !isCollapsed && (
          <div className="ml-4 mt-1 space-y-1 border-l border-gray-700 pl-4">
            {item.children?.map((child) => (
              <SidebarItem key={child.href} item={child} isCollapsed={isCollapsed} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href || '#'}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 rounded-md transition-colors cursor-pointer hover:bg-gray-700/50 hover:text-white',
        isActive && 'bg-blue-600 text-white hover:bg-blue-700'
      )}
    >
      <Icon className="h-5 w-5 flex-shrink-0" />
      {!isCollapsed && (
        <>
          <span className="flex-1">{item.label}</span>
          {item.badge !== undefined && (
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-xs font-medium',
                item.badgeColor === 'red' && 'bg-red-500 text-white',
                item.badgeColor === 'yellow' && 'bg-yellow-500 text-white',
                item.badgeColor === 'blue' && 'bg-blue-500 text-white'
              )}
            >
              {item.badge}
            </span>
          )}
        </>
      )}
    </Link>
  );
}

interface SidebarProps {
  isCollapsed?: boolean;
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-gray-900 text-white transition-all duration-300 z-40 flex flex-col',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">N</span>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sm">NPC</span>
              <span className="text-xs text-gray-400">Governance System</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {menuItems.map((item) => (
          <SidebarItem key={item.label} item={item} isCollapsed={isCollapsed} />
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        {!isCollapsed && (
          <div className="text-xs text-gray-500 text-center">
            <p>NPC Board Resolution</p>
            <p>Management System v1.0</p>
          </div>
        )}
      </div>
    </aside>
  );
}
