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
  AlertTriangle,
  Plus,
  Eye,
  Edit,
  FileText,
  MessageSquare,
  History,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { procurementIssues, getUserById, getDepartmentById, users, departments } from '@/lib/seed-data';
import type { ProcurementIssue } from '@/types';
import { format } from 'date-fns';

const categoryLabels: Record<string, string> = {
  delayed_evaluation: 'Delayed Evaluation',
  pending_approval: 'Pending Approval',
  legal_issue: 'Legal Issue',
  contract_dispute: 'Contract Dispute',
  supplier_complaint: 'Supplier Complaint',
  audit_finding: 'Audit Finding',
  compliance_breach: 'Compliance Breach',
};

const escalationLabels: Record<string, { label: string; color: string }> = {
  none: { label: 'None', color: 'bg-gray-100 text-gray-700' },
  escalated_to_management: { label: 'Management', color: 'bg-yellow-100 text-yellow-700' },
  escalated_to_board: { label: 'Board', color: 'bg-orange-100 text-orange-700' },
  escalated_to_nec: { label: 'NEC', color: 'bg-red-100 text-red-700' },
};

export default function IssuesPage() {
  const [selectedIssue, setSelectedIssue] = useState<ProcurementIssue | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const columns: Column<ProcurementIssue>[] = [
    {
      key: 'reference_number',
      header: 'Reference #',
      sortable: true,
      width: '110px',
      render: (item) => (
        <span className="font-mono text-sm text-blue-600 font-medium">
          {item.reference_number}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Issue Title',
      sortable: true,
      render: (item) => (
        <div className="max-w-xs">
          <p className="font-medium text-gray-900 truncate">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{item.procuring_entity}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      width: '140px',
      render: (item) => (
        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
          {categoryLabels[item.category]}
        </span>
      ),
    },
    {
      key: 'responsible_officer_id',
      header: 'Assigned To',
      sortable: true,
      render: (item) => {
        const user = getUserById(item.responsible_officer_id);
        return <span className="text-sm">{user?.full_name || 'Unassigned'}</span>;
      },
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      width: '100px',
      render: (item) => {
        const isOverdue = new Date(item.due_date) < new Date() && item.status !== 'resolved' && item.status !== 'closed';
        return (
          <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'}>
            {format(new Date(item.due_date), 'dd MMM yy')}
          </span>
        );
      },
    },
    {
      key: 'risk_level',
      header: 'Risk',
      sortable: true,
      width: '100px',
      render: (item) => <RiskIndicator level={item.risk_level} size="sm" />,
    },
    {
      key: 'escalation_status',
      header: 'Escalation',
      width: '100px',
      render: (item) => {
        const esc = escalationLabels[item.escalation_status];
        return (
          <span className={`text-xs px-2 py-1 rounded ${esc.color}`}>
            {esc.label}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: '100px',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: '',
      width: '60px',
      render: (item) => (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedIssue(item);
            setIsDetailOpen(true);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const highRiskCount = procurementIssues.filter(i => i.risk_level === 'high' || i.risk_level === 'critical').length;
  const escalatedCount = procurementIssues.filter(i => i.escalation_status !== 'none').length;

  return (
    <MainLayout>
      <PageHeader
        title="Outstanding Procurement Issues"
        description="Track and resolve procurement-related issues and escalations"
        icon={AlertTriangle}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Procurement Issues' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            Report Issue
          </Button>
        }
      />

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">{procurementIssues.length}</div>
          <div className="text-sm text-gray-500">Total Issues</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-700">
            {procurementIssues.filter(i => i.status === 'open').length}
          </div>
          <div className="text-sm text-blue-600">Open</div>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="text-2xl font-bold text-yellow-700">
            {procurementIssues.filter(i => i.status === 'in_progress').length}
          </div>
          <div className="text-sm text-yellow-600">In Progress</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="text-2xl font-bold text-red-700">{highRiskCount}</div>
          <div className="text-sm text-red-600">High Risk</div>
        </div>
        <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
          <div className="text-2xl font-bold text-orange-700">{escalatedCount}</div>
          <div className="text-sm text-orange-600">Escalated</div>
        </div>
      </div>

      <DataTable
        data={procurementIssues}
        columns={columns}
        title="All Issues"
        searchPlaceholder="Search issues..."
        onRowClick={(item) => {
          setSelectedIssue(item);
          setIsDetailOpen(true);
        }}
        onAdd={() => setIsCreateOpen(true)}
        addLabel="Report Issue"
      />

      {/* Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedIssue && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {selectedIssue.reference_number}
                  </span>
                  <StatusBadge status={selectedIssue.status} />
                  <RiskIndicator level={selectedIssue.risk_level} size="sm" />
                </div>
                <SheetTitle className="text-left mt-2">{selectedIssue.title}</SheetTitle>
                <SheetDescription className="text-left">
                  {selectedIssue.procuring_entity} | Raised: {format(new Date(selectedIssue.date_raised), 'dd MMM yyyy')}
                </SheetDescription>
              </SheetHeader>

              <Tabs defaultValue="details" className="mt-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-4 space-y-4">
                  <div>
                    <Label className="text-xs text-gray-500">Category</Label>
                    <p className="mt-1 text-sm font-medium">{categoryLabels[selectedIssue.category]}</p>
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500">Description</Label>
                    <p className="mt-1 text-sm text-gray-700">{selectedIssue.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Responsible Officer</Label>
                      <p className="mt-1 text-sm font-medium">
                        {getUserById(selectedIssue.responsible_officer_id)?.full_name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Division</Label>
                      <p className="mt-1 text-sm font-medium">
                        {getDepartmentById(selectedIssue.assigned_division_id)?.name}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Due Date</Label>
                      <p className="mt-1 text-sm font-medium">
                        {format(new Date(selectedIssue.due_date), 'dd MMMM yyyy')}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Escalation Status</Label>
                      <div className="mt-1">
                        <span className={`text-xs px-2 py-1 rounded ${escalationLabels[selectedIssue.escalation_status].color}`}>
                          {escalationLabels[selectedIssue.escalation_status].label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedIssue.corrective_action && (
                    <div>
                      <Label className="text-xs text-gray-500">Corrective Action</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-blue-50 p-3 rounded border border-blue-200">
                        {selectedIssue.corrective_action}
                      </p>
                    </div>
                  )}

                  {selectedIssue.closure_remarks && (
                    <div>
                      <Label className="text-xs text-gray-500">Closure Remarks</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-green-50 p-3 rounded border border-green-200">
                        {selectedIssue.closure_remarks}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" className="flex-1 text-orange-600 hover:text-orange-700">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Escalate
                    </Button>
                    {selectedIssue.status !== 'resolved' && selectedIssue.status !== 'closed' && (
                      <Button className="flex-1 bg-green-600 hover:bg-green-700">
                        Resolve Issue
                      </Button>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="actions" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">No action items linked to this issue</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      Create Action Item
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                  <div className="space-y-3">
                    <div className="flex gap-3 text-sm">
                      <div className="w-1 bg-blue-200 rounded-full" />
                      <div>
                        <p className="font-medium">Issue Raised</p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(selectedIssue.date_raised), 'dd MMM yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-sm">
                      <div className="w-1 bg-gray-200 rounded-full" />
                      <div>
                        <p className="font-medium">Last Updated</p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(selectedIssue.updated_at), 'dd MMM yyyy, HH:mm')}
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
            <DialogTitle>Report New Issue</DialogTitle>
            <DialogDescription>
              Document a new procurement issue for tracking and resolution
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="reference">Reference Number</Label>
                <Input id="reference" placeholder="PI/2026/XXX" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="title">Issue Title</Label>
              <Input id="title" placeholder="Brief description of the issue" className="mt-1" />
            </div>

            <div>
              <Label htmlFor="procuring_entity">Procuring Entity</Label>
              <Input id="procuring_entity" placeholder="e.g., Ministry of Health" className="mt-1" />
            </div>

            <div>
              <Label htmlFor="description">Detailed Description</Label>
              <Textarea
                id="description"
                placeholder="Provide full details of the issue"
                className="mt-1"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="responsible">Responsible Officer</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select officer" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>{user.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="risk_level">Risk Level</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select risk level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="due_date">Resolution Due Date</Label>
              <Input id="due_date" type="date" className="mt-1" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Submit Issue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
