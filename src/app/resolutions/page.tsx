'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { RiskIndicator } from '@/components/ui/risk-indicator';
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Gavel,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  FileText,
  MessageSquare,
  History,
  Upload,
  Calendar,
} from 'lucide-react';
import { boardResolutions, getUserById, getDepartmentById, users, departments } from '@/lib/seed-data';
import type { BoardResolution } from '@/types';
import { format } from 'date-fns';

export default function ResolutionsPage() {
  const [selectedResolution, setSelectedResolution] = useState<BoardResolution | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const columns: Column<BoardResolution>[] = [
    {
      key: 'resolution_number',
      header: 'Resolution #',
      sortable: true,
      width: '120px',
      render: (item) => (
        <span className="font-mono text-sm text-blue-600 font-medium">
          {item.resolution_number}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (item) => (
        <div className="max-w-xs">
          <p className="font-medium text-gray-900 truncate">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Meeting: {format(new Date(item.meeting_date), 'dd MMM yyyy')}
          </p>
        </div>
      ),
    },
    {
      key: 'responsible_officer_id',
      header: 'Responsible Officer',
      sortable: true,
      render: (item) => {
        const user = getUserById(item.responsible_officer_id);
        const dept = getDepartmentById(item.responsible_division_id);
        return (
          <div>
            <p className="text-sm">{user?.full_name || 'Unassigned'}</p>
            <p className="text-xs text-gray-500">{dept?.name}</p>
          </div>
        );
      },
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      width: '110px',
      render: (item) => {
        const isOverdue = new Date(item.due_date) < new Date() && item.status !== 'completed' && item.status !== 'closed';
        return (
          <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'}>
            {format(new Date(item.due_date), 'dd MMM yyyy')}
          </span>
        );
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      width: '100px',
      render: (item) => <RiskIndicator level={item.priority} size="sm" />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: '120px',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: '',
      width: '80px',
      render: (item) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedResolution(item);
              setIsDetailOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <MainLayout>
      <PageHeader
        title="Board Resolution Register"
        description="Track and manage all board resolutions and their implementation status"
        icon={Gavel}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Board Resolutions' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            New Resolution
          </Button>
        }
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">
            {boardResolutions.length}
          </div>
          <div className="text-sm text-gray-500">Total Resolutions</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-700">
            {boardResolutions.filter(r => r.status === 'open' || r.status === 'in_progress').length}
          </div>
          <div className="text-sm text-blue-600">Active</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="text-2xl font-bold text-red-700">
            {boardResolutions.filter(r => r.status === 'overdue').length}
          </div>
          <div className="text-sm text-red-600">Overdue</div>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="text-2xl font-bold text-green-700">
            {boardResolutions.filter(r => r.status === 'completed').length}
          </div>
          <div className="text-sm text-green-600">Completed</div>
        </div>
      </div>

      <DataTable
        data={boardResolutions}
        columns={columns}
        title="All Resolutions"
        searchPlaceholder="Search resolutions..."
        onRowClick={(item) => {
          setSelectedResolution(item);
          setIsDetailOpen(true);
        }}
        onFilter={() => setIsFilterOpen(true)}
        onExport={() => alert('Export functionality would be implemented here')}
        onAdd={() => setIsCreateOpen(true)}
        addLabel="New Resolution"
      />

      {/* Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedResolution && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {selectedResolution.resolution_number}
                  </span>
                  <StatusBadge status={selectedResolution.status} />
                  <RiskIndicator level={selectedResolution.priority} size="sm" />
                </div>
                <SheetTitle className="text-left mt-2">{selectedResolution.title}</SheetTitle>
                <SheetDescription className="text-left">
                  Meeting Date: {format(new Date(selectedResolution.meeting_date), 'dd MMMM yyyy')}
                </SheetDescription>
              </SheetHeader>

              <Tabs defaultValue="details" className="mt-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="comments">Comments</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-4 space-y-4">
                  <div>
                    <Label className="text-xs text-gray-500">Description</Label>
                    <p className="mt-1 text-sm text-gray-700">{selectedResolution.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Responsible Officer</Label>
                      <p className="mt-1 text-sm font-medium">
                        {getUserById(selectedResolution.responsible_officer_id)?.full_name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Division</Label>
                      <p className="mt-1 text-sm font-medium">
                        {getDepartmentById(selectedResolution.responsible_division_id)?.name}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Due Date</Label>
                      <p className="mt-1 text-sm font-medium">
                        {format(new Date(selectedResolution.due_date), 'dd MMMM yyyy')}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Priority</Label>
                      <div className="mt-1">
                        <RiskIndicator level={selectedResolution.priority} />
                      </div>
                    </div>
                  </div>

                  {selectedResolution.board_comments && (
                    <div>
                      <Label className="text-xs text-gray-500">Board Comments</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-yellow-50 p-3 rounded border border-yellow-200">
                        {selectedResolution.board_comments}
                      </p>
                    </div>
                  )}

                  {selectedResolution.completion_notes && (
                    <div>
                      <Label className="text-xs text-gray-500">Completion Notes</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-green-50 p-3 rounded border border-green-200">
                        {selectedResolution.completion_notes}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <Upload className="h-4 w-4 mr-1" />
                      Upload Document
                    </Button>
                    {selectedResolution.status !== 'completed' && (
                      <Button className="flex-1 bg-green-600 hover:bg-green-700">
                        Mark Complete
                      </Button>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="documents" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">
                      {selectedResolution.supporting_documents.length > 0
                        ? `${selectedResolution.supporting_documents.length} document(s) attached`
                        : 'No documents attached'}
                    </p>
                    <Button variant="outline" size="sm" className="mt-4">
                      <Upload className="h-4 w-4 mr-1" />
                      Upload Document
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="comments" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">No comments yet</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      Add Comment
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                  <div className="space-y-3">
                    <div className="flex gap-3 text-sm">
                      <div className="w-1 bg-blue-200 rounded-full" />
                      <div>
                        <p className="font-medium">Resolution Created</p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(selectedResolution.created_at), 'dd MMM yyyy, HH:mm')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-sm">
                      <div className="w-1 bg-gray-200 rounded-full" />
                      <div>
                        <p className="font-medium">Last Updated</p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(selectedResolution.updated_at), 'dd MMM yyyy, HH:mm')}
                        </p>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Resolution</DialogTitle>
            <DialogDescription>
              Add a new board resolution to the register
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="resolution_number">Resolution Number</Label>
                <Input id="resolution_number" placeholder="BR/2026/XXX" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="meeting_date">Meeting Date</Label>
                <Input id="meeting_date" type="date" className="mt-1" />
              </div>
            </div>

            <div>
              <Label htmlFor="title">Resolution Title</Label>
              <Input id="title" placeholder="Enter resolution title" className="mt-1" />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter detailed description of the resolution"
                className="mt-1"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="responsible_officer">Responsible Officer</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select officer" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="division">Responsible Division</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="due_date">Due Date</Label>
                <Input id="due_date" type="date" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="board_comments">Board Comments</Label>
              <Textarea
                id="board_comments"
                placeholder="Any specific comments or directives from the board"
                className="mt-1"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-green-600 hover:bg-green-700">
              Create Resolution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Filter Resolutions</DialogTitle>
            <DialogDescription>
              Apply filters to narrow down the resolution list
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div>
              <Label>Status</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Priority</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="All priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Responsible Officer</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="All officers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Officers</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date From</Label>
                <Input type="date" className="mt-1" />
              </div>
              <div>
                <Label>Date To</Label>
                <Input type="date" className="mt-1" />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFilterOpen(false)}>
              Reset
            </Button>
            <Button onClick={() => setIsFilterOpen(false)}>
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
