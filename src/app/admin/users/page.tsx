'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  ShieldCheck,
  UserCheck,
  UserX,
  Mail,
} from 'lucide-react';
import { users, departments, getDepartmentById } from '@/lib/seed-data';
import type { User } from '@/types';

const roleLabels: Record<string, string> = {
  board_member: 'Board Member',
  board_secretary: 'Board Secretary',
  ceo: 'CEO',
  executive_manager: 'Executive Manager',
  procurement_officer: 'Procurement Officer',
  contract_manager: 'Contract Manager',
  legal_officer: 'Legal Officer',
  audit_compliance_officer: 'Audit & Compliance Officer',
  system_administrator: 'System Administrator',
  read_only_viewer: 'Read-only Viewer',
};

export default function AdminUsersPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const columns: Column<User>[] = [
    {
      key: 'full_name',
      header: 'User',
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={item.avatar_url} />
            <AvatarFallback className="bg-blue-600 text-white text-sm">
              {item.full_name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-gray-900">{item.full_name}</p>
            <p className="text-xs text-gray-500">{item.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (item) => <span className="text-sm">{item.title}</span>,
    },
    {
      key: 'department_id',
      header: 'Department',
      sortable: true,
      render: (item) => (
        <span className="text-sm">{getDepartmentById(item.department_id)?.name}</span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (item) => (
        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
          {roleLabels[item.role]}
        </span>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      width: '100px',
      render: (item) => (
        <span className={`text-xs px-2 py-1 rounded ${item.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
          {item.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '100px',
      render: (item) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500" onClick={(e) => e.stopPropagation()}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const activeUsers = users.filter(u => u.is_active).length;

  return (
    <MainLayout>
      <PageHeader
        title="User Management"
        description="Manage system users and their access permissions"
        icon={Users}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Administration' },
          { label: 'Users' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            Add User
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">{users.length}</div>
          <div className="text-sm text-gray-500">Total Users</div>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="text-2xl font-bold text-green-700">{activeUsers}</div>
          <div className="text-sm text-green-600">Active</div>
        </div>
        <div className="bg-gray-50 rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-700">{users.length - activeUsers}</div>
          <div className="text-sm text-gray-500">Inactive</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-700">
            {users.filter(u => u.role === 'system_administrator').length}
          </div>
          <div className="text-sm text-blue-600">Administrators</div>
        </div>
      </div>

      <DataTable
        data={users}
        columns={columns}
        title="All Users"
        searchPlaceholder="Search users..."
        onAdd={() => setIsCreateOpen(true)}
        addLabel="Add User"
      />

      {/* Create User Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>Create a new user account</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div>
              <Label>Full Name</Label>
              <Input placeholder="Enter full name" className="mt-1" />
            </div>

            <div>
              <Label>Email Address</Label>
              <Input type="email" placeholder="user@npc.gov" className="mt-1" />
            </div>

            <div>
              <Label>Title/Position</Label>
              <Input placeholder="Job title" className="mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Department</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Role</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch defaultChecked id="active" />
              <Label htmlFor="active">Account Active</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch id="send-invite" />
              <Label htmlFor="send-invite">Send email invitation</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
