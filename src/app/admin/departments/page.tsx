'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Building2, Plus, Edit, Trash2, Users } from 'lucide-react';
import { departments, users, getUserById } from '@/lib/seed-data';
import type { Department } from '@/types';

export default function AdminDepartmentsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const getUserCount = (deptId: string) => users.filter(u => u.department_id === deptId).length;

  const columns: Column<Department>[] = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      width: '80px',
      render: (item) => (
        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
          {item.code}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Department Name',
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-gray-900">{item.name}</p>
          {item.description && (
            <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">{item.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'head_id',
      header: 'Department Head',
      render: (item) => (
        <span className="text-sm">
          {item.head_id ? getUserById(item.head_id)?.full_name : 'Not assigned'}
        </span>
      ),
    },
    {
      key: 'users',
      header: 'Staff',
      width: '80px',
      render: (item) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-gray-400" />
          <span className="text-sm">{getUserCount(item.id)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '100px',
      render: () => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <MainLayout>
      <PageHeader
        title="Department Management"
        description="Manage organizational departments and structure"
        icon={Building2}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Administration' },
          { label: 'Departments' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            Add Department
          </Button>
        }
      />

      <DataTable
        data={departments}
        columns={columns}
        title="All Departments"
        searchPlaceholder="Search departments..."
        onAdd={() => setIsCreateOpen(true)}
        addLabel="Add Department"
        showPagination={false}
      />

      {/* Create Department Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
            <DialogDescription>Create a new department in the organization</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Code</Label>
                <Input placeholder="DEPT" className="mt-1" />
              </div>
              <div className="col-span-2">
                <Label>Department Name</Label>
                <Input placeholder="Department name" className="mt-1" />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea placeholder="Brief description of the department" className="mt-1" rows={3} />
            </div>

            <div>
              <Label>Department Head</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select department head" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>{user.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Parent Department (Optional)</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Create Department</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
