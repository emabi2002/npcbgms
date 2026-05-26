'use client';

import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Shield,
  Users,
  Eye,
  Edit,
  Trash2,
  Plus,
  Check,
  X,
} from 'lucide-react';
import { users } from '@/lib/seed-data';

const roles = [
  {
    id: 'board_member',
    name: 'Board Member',
    description: 'Access to board resolutions and high-level reports',
    userCount: users.filter(u => u.role === 'board_member').length,
    permissions: {
      dashboard: { view: true, edit: false, create: false },
      resolutions: { view: true, edit: false, create: false },
      issues: { view: true, edit: false, create: false },
      contracts: { view: true, edit: false, create: false },
      meetings: { view: true, edit: false, create: false },
      audit: { view: true, edit: false, create: false },
      documents: { view: true, edit: false, create: false },
      reports: { view: true, edit: false, create: false },
      admin: { view: false, edit: false, create: false },
    },
  },
  {
    id: 'board_secretary',
    name: 'Board Secretary',
    description: 'Full access to board-related functions and document management',
    userCount: users.filter(u => u.role === 'board_secretary').length,
    permissions: {
      dashboard: { view: true, edit: true },
      resolutions: { view: true, edit: true, create: true },
      issues: { view: true, edit: true, create: true },
      contracts: { view: true, edit: false, create: false },
      meetings: { view: true, edit: true, create: true },
      audit: { view: true, edit: false, create: false },
      documents: { view: true, edit: true, create: true },
      reports: { view: true, edit: true, create: true },
      admin: { view: false, edit: false, create: false },
    },
  },
  {
    id: 'ceo',
    name: 'CEO',
    description: 'Full system access with executive oversight',
    userCount: users.filter(u => u.role === 'ceo').length,
    permissions: {
      dashboard: { view: true, edit: true },
      resolutions: { view: true, edit: true, create: true },
      issues: { view: true, edit: true, create: true },
      contracts: { view: true, edit: true, create: true },
      meetings: { view: true, edit: true, create: true },
      audit: { view: true, edit: true, create: true },
      documents: { view: true, edit: true, create: true },
      reports: { view: true, edit: true, create: true },
      admin: { view: true, edit: true, create: true },
    },
  },
  {
    id: 'procurement_officer',
    name: 'Procurement Officer',
    description: 'Access to procurement and issue management',
    userCount: users.filter(u => u.role === 'procurement_officer').length,
    permissions: {
      dashboard: { view: true, edit: false },
      resolutions: { view: true, edit: false, create: false },
      issues: { view: true, edit: true, create: true },
      contracts: { view: true, edit: false, create: false },
      meetings: { view: true, edit: false, create: false },
      audit: { view: true, edit: false, create: false },
      documents: { view: true, edit: true, create: true },
      reports: { view: true, edit: false, create: false },
      admin: { view: false, edit: false, create: false },
    },
  },
  {
    id: 'contract_manager',
    name: 'Contract Manager',
    description: 'Full access to contract management functions',
    userCount: users.filter(u => u.role === 'contract_manager').length,
    permissions: {
      dashboard: { view: true, edit: false },
      resolutions: { view: true, edit: false, create: false },
      issues: { view: true, edit: true, create: true },
      contracts: { view: true, edit: true, create: true },
      meetings: { view: true, edit: false, create: false },
      audit: { view: true, edit: false, create: false },
      documents: { view: true, edit: true, create: true },
      reports: { view: true, edit: false, create: true },
      admin: { view: false, edit: false, create: false },
    },
  },
  {
    id: 'system_administrator',
    name: 'System Administrator',
    description: 'Full system access including administration',
    userCount: users.filter(u => u.role === 'system_administrator').length,
    permissions: {
      dashboard: { view: true, edit: true },
      resolutions: { view: true, edit: true, create: true },
      issues: { view: true, edit: true, create: true },
      contracts: { view: true, edit: true, create: true },
      meetings: { view: true, edit: true, create: true },
      audit: { view: true, edit: true, create: true },
      documents: { view: true, edit: true, create: true },
      reports: { view: true, edit: true, create: true },
      admin: { view: true, edit: true, create: true },
    },
  },
];

const modules = [
  'dashboard',
  'resolutions',
  'issues',
  'contracts',
  'meetings',
  'audit',
  'documents',
  'reports',
  'admin',
];

export default function AdminRolesPage() {
  return (
    <MainLayout>
      <PageHeader
        title="Roles & Permissions"
        description="Manage user roles and access permissions"
        icon={Shield}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Administration' },
          { label: 'Roles & Permissions' },
        ]}
        actions={
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            Create Role
          </Button>
        }
      />

      <div className="space-y-6">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    {role.name}
                  </CardTitle>
                  <CardDescription className="mt-1">{role.description}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Users className="h-3 w-3" />
                    {role.userCount} users
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 text-gray-600 font-medium">Module</th>
                      <th className="text-center py-2 px-3 text-gray-600 font-medium">View</th>
                      <th className="text-center py-2 px-3 text-gray-600 font-medium">Edit</th>
                      <th className="text-center py-2 px-3 text-gray-600 font-medium">Create</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((module) => {
                      const perms = role.permissions[module as keyof typeof role.permissions];
                      return (
                        <tr key={module} className="border-b last:border-0">
                          <td className="py-2 px-3 font-medium capitalize">{module}</td>
                          <td className="py-2 px-3 text-center">
                            {perms.view ? (
                              <Check className="h-4 w-4 text-green-600 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-gray-300 mx-auto" />
                            )}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {perms.edit ? (
                              <Check className="h-4 w-4 text-green-600 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-gray-300 mx-auto" />
                            )}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {perms.create ? (
                              <Check className="h-4 w-4 text-green-600 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-gray-300 mx-auto" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </MainLayout>
  );
}
