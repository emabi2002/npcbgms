'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  AlertTriangle,
  FileText,
  AlertCircle,
  Info,
  CheckCircle,
  Settings,
  Trash2,
  Eye,
} from 'lucide-react';
import { notifications, getUserById } from '@/lib/seed-data';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

const notificationTypeConfig: Record<string, { icon: typeof AlertCircle; color: string; bg: string }> = {
  error: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
  warning: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100' },
  info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100' },
  success: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
};

const entityLinks: Record<string, string> = {
  resolution: '/resolutions',
  contract: '/contracts',
  action: '/meetings',
  issue: '/issues',
  audit: '/audit',
};

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read'>('all');

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === 'unread') return !n.is_read;
    if (activeTab === 'read') return n.is_read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <MainLayout>
      <PageHeader
        title="Notifications"
        description="Stay updated with system alerts and updates"
        icon={Bell}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Notifications' },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <CheckCheck className="h-4 w-4 mr-1" />
              Mark All Read
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">{notifications.length}</div>
          <div className="text-sm text-gray-500">Total Notifications</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-700">{unreadCount}</div>
          <div className="text-sm text-blue-600">Unread</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="text-2xl font-bold text-red-700">
            {notifications.filter((n) => n.type === 'error').length}
          </div>
          <div className="text-sm text-red-600">Alerts</div>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="text-2xl font-bold text-yellow-700">
            {notifications.filter((n) => n.type === 'warning').length}
          </div>
          <div className="text-sm text-yellow-600">Warnings</div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="px-4 py-3 border-b">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('all')}
              className={cn(
                'text-sm font-medium pb-1 border-b-2 transition-colors',
                activeTab === 'all'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab('unread')}
              className={cn(
                'text-sm font-medium pb-1 border-b-2 transition-colors',
                activeTab === 'unread'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              Unread ({unreadCount})
            </button>
            <button
              onClick={() => setActiveTab('read')}
              className={cn(
                'text-sm font-medium pb-1 border-b-2 transition-colors',
                activeTab === 'read'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              Read ({notifications.length - unreadCount})
            </button>
          </div>
        </div>

        <div className="divide-y">
          {filteredNotifications.length === 0 ? (
            <div className="px-4 py-12 text-center text-gray-500">
              <Bell className="h-12 w-12 mx-auto text-gray-300 mb-2" />
              <p className="text-sm">No notifications to display</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const config = notificationTypeConfig[notification.type];
              const Icon = config.icon;
              const entityLink = notification.entity_type
                ? entityLinks[notification.entity_type]
                : null;

              return (
                <div
                  key={notification.id}
                  className={cn(
                    'px-4 py-4 hover:bg-gray-50 transition-colors',
                    !notification.is_read && 'bg-blue-50/30'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn('p-2 rounded-lg', config.bg)}>
                      <Icon className={cn('h-5 w-5', config.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                          <p className="text-sm text-gray-600 mt-0.5">{notification.message}</p>
                        </div>
                        {!notification.is_read && (
                          <span className="h-2 w-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                        </span>
                        {entityLink && (
                          <Link
                            href={entityLink}
                            className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            View Details
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {!notification.is_read && (
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {filteredNotifications.length > 0 && (
          <div className="px-4 py-3 border-t text-center">
            <Button variant="ghost" size="sm" className="text-blue-600">
              Load More
            </Button>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
