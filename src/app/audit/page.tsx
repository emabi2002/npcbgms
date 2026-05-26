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
  Shield,
  Plus,
  Eye,
  Edit,
  Upload,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  FileText,
} from 'lucide-react';
import { auditFindings, getUserById, users, contracts, procurementIssues } from '@/lib/seed-data';
import type { AuditFinding } from '@/types';
import { format } from 'date-fns';

const categoryLabels: Record<string, string> = {
  financial: 'Financial',
  compliance: 'Compliance',
  operational: 'Operational',
  procurement: 'Procurement',
  contract: 'Contract',
  governance: 'Governance',
  risk_management: 'Risk Management',
};

const complianceConfig: Record<string, { bg: string; text: string; icon: typeof CheckCircle }> = {
  compliant: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
  non_compliant: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
  partially_compliant: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: AlertTriangle },
  under_review: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock },
};

export default function AuditPage() {
  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const columns: Column<AuditFinding>[] = [
    {
      key: 'reference',
      header: 'Reference',
      sortable: true,
      width: '120px',
      render: (item) => (
        <span className="font-mono text-sm text-blue-600 font-medium">
          {item.reference}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      width: '130px',
      render: (item) => (
        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
          {categoryLabels[item.category]}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Finding',
      sortable: true,
      render: (item) => (
        <p className="text-sm text-gray-900 max-w-sm truncate">{item.description}</p>
      ),
    },
    {
      key: 'responsible_officer_id',
      header: 'Responsible',
      sortable: true,
      width: '140px',
      render: (item) => (
        <span className="text-sm">{getUserById(item.responsible_officer_id)?.full_name}</span>
      ),
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      width: '100px',
      render: (item) => {
        const isOverdue = new Date(item.due_date) < new Date() && item.status !== 'closed';
        return (
          <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
            {format(new Date(item.due_date), 'dd MMM yy')}
          </span>
        );
      },
    },
    {
      key: 'compliance_status',
      header: 'Compliance',
      width: '140px',
      render: (item) => {
        const config = complianceConfig[item.compliance_status];
        const Icon = config.icon;
        return (
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${config.bg} ${config.text}`}>
            <Icon className="h-3 w-3" />
            {item.compliance_status.replace(/_/g, ' ')}
          </span>
        );
      },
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
      width: '50px',
      render: (item) => (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedFinding(item);
            setIsDetailOpen(true);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const openFindings = auditFindings.filter(f => f.status !== 'closed').length;
  const nonCompliant = auditFindings.filter(f => f.compliance_status === 'non_compliant').length;

  return (
    <MainLayout>
      <PageHeader
        title="Audit & Compliance Tracking"
        description="Monitor audit findings and compliance status"
        icon={Shield}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Audit & Compliance' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            New Finding
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">{auditFindings.length}</div>
          <div className="text-sm text-gray-500">Total Findings</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="text-2xl font-bold text-blue-700">{openFindings}</div>
          <div className="text-sm text-blue-600">Open</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="text-2xl font-bold text-red-700">{nonCompliant}</div>
          <div className="text-sm text-red-600">Non-Compliant</div>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="text-2xl font-bold text-yellow-700">
            {auditFindings.filter(f => f.status === 'pending_verification').length}
          </div>
          <div className="text-sm text-yellow-600">Pending Verification</div>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="text-2xl font-bold text-green-700">
            {auditFindings.filter(f => f.status === 'closed').length}
          </div>
          <div className="text-sm text-green-600">Closed</div>
        </div>
      </div>

      <DataTable
        data={auditFindings}
        columns={columns}
        title="Audit Findings"
        searchPlaceholder="Search findings..."
        onRowClick={(item) => {
          setSelectedFinding(item);
          setIsDetailOpen(true);
        }}
        onAdd={() => setIsCreateOpen(true)}
        addLabel="New Finding"
      />

      {/* Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedFinding && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {selectedFinding.reference}
                  </span>
                  <StatusBadge status={selectedFinding.status} />
                  {(() => {
                    const config = complianceConfig[selectedFinding.compliance_status];
                    const Icon = config.icon;
                    return (
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${config.bg} ${config.text}`}>
                        <Icon className="h-3 w-3" />
                        {selectedFinding.compliance_status.replace(/_/g, ' ')}
                      </span>
                    );
                  })()}
                </div>
                <SheetTitle className="text-left mt-2">
                  {categoryLabels[selectedFinding.category]} Finding
                </SheetTitle>
                <SheetDescription className="text-left">
                  Due: {format(new Date(selectedFinding.due_date), 'dd MMMM yyyy')}
                </SheetDescription>
              </SheetHeader>

              <Tabs defaultValue="details" className="mt-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="evidence">Evidence</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-4 space-y-4">
                  <div>
                    <Label className="text-xs text-gray-500">Finding Description</Label>
                    <p className="mt-1 text-sm text-gray-700 bg-red-50 p-3 rounded border border-red-200">
                      {selectedFinding.description}
                    </p>
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500">Corrective Action Required</Label>
                    <p className="mt-1 text-sm text-gray-700 bg-blue-50 p-3 rounded border border-blue-200">
                      {selectedFinding.corrective_action_required}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Responsible Officer</Label>
                      <p className="mt-1 text-sm font-medium">
                        {getUserById(selectedFinding.responsible_officer_id)?.full_name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Verification Officer</Label>
                      <p className="mt-1 text-sm font-medium">
                        {selectedFinding.verification_officer_id
                          ? getUserById(selectedFinding.verification_officer_id)?.full_name
                          : 'Not assigned'}
                      </p>
                    </div>
                  </div>

                  {selectedFinding.closure_notes && (
                    <div>
                      <Label className="text-xs text-gray-500">Closure Notes</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-green-50 p-3 rounded border border-green-200">
                        {selectedFinding.closure_notes}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Update Finding
                    </Button>
                    {selectedFinding.status !== 'closed' && (
                      <Button className="flex-1 bg-green-600 hover:bg-green-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Resolved
                      </Button>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="actions" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">No corrective actions recorded</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      Add Corrective Action
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="evidence" className="mt-4">
                  {selectedFinding.evidence_documents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                      <p className="text-sm">No evidence uploaded</p>
                      <Button variant="outline" size="sm" className="mt-4">
                        <Upload className="h-4 w-4 mr-1" />
                        Upload Evidence
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedFinding.evidence_documents.map((docId) => (
                        <div key={docId} className="border rounded-lg p-3 flex items-center justify-between">
                          <span className="text-sm">{docId}</span>
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      ))}
                    </div>
                  )}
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
            <DialogTitle>Record New Audit Finding</DialogTitle>
            <DialogDescription>
              Document a new audit finding for tracking and resolution
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Reference Number</Label>
                <Input placeholder="AF/2026/XXX" className="mt-1" />
              </div>
              <div>
                <Label>Category</Label>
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
              <Label>Finding Description</Label>
              <Textarea
                placeholder="Describe the audit finding in detail"
                className="mt-1"
                rows={4}
              />
            </div>

            <div>
              <Label>Corrective Action Required</Label>
              <Textarea
                placeholder="Specify the required corrective action"
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Responsible Officer</Label>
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
                <Label>Due Date</Label>
                <Input type="date" className="mt-1" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Related Contract (Optional)</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select contract" />
                  </SelectTrigger>
                  <SelectContent>
                    {contracts.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.contract_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Related Issue (Optional)</Label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select issue" />
                  </SelectTrigger>
                  <SelectContent>
                    {procurementIssues.map((i) => (
                      <SelectItem key={i.id} value={i.id}>{i.reference_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Record Finding</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
