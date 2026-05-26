'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { RiskIndicator, RiskProgress } from '@/components/ui/risk-indicator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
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
  FileCheck,
  Plus,
  Eye,
  Edit,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { contracts } from '@/lib/seed-data';
import type { Contract } from '@/types';
import { format, differenceInDays } from 'date-fns';

function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ContractsPage() {
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const columns: Column<Contract>[] = [
    {
      key: 'contract_number',
      header: 'Contract #',
      sortable: true,
      width: '140px',
      render: (item) => (
        <span className="font-mono text-sm text-blue-600 font-medium">
          {item.contract_number}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Contract Title',
      sortable: true,
      render: (item) => (
        <div className="max-w-sm">
          <p className="font-medium text-gray-900 truncate">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{item.supplier_contractor}</p>
        </div>
      ),
    },
    {
      key: 'procuring_entity',
      header: 'Procuring Entity',
      sortable: true,
      width: '150px',
      render: (item) => <span className="text-sm">{item.procuring_entity}</span>,
    },
    {
      key: 'contract_value',
      header: 'Value',
      sortable: true,
      width: '120px',
      align: 'right',
      render: (item) => (
        <span className="font-medium">{formatCurrency(item.contract_value, item.currency)}</span>
      ),
    },
    {
      key: 'end_date',
      header: 'End Date',
      sortable: true,
      width: '100px',
      render: (item) => {
        const daysLeft = differenceInDays(new Date(item.end_date), new Date());
        const isExpiring = daysLeft <= 60 && daysLeft > 0;
        const isExpired = daysLeft < 0;
        return (
          <div>
            <span className={isExpired ? 'text-red-600 font-medium' : isExpiring ? 'text-orange-600' : 'text-gray-700'}>
              {format(new Date(item.end_date), 'dd MMM yy')}
            </span>
            {isExpiring && !isExpired && (
              <p className="text-xs text-orange-600">{daysLeft} days left</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'sla_compliance_percentage',
      header: 'SLA',
      width: '80px',
      render: (item) => {
        const color = item.sla_compliance_percentage >= 90 ? 'text-green-600' :
          item.sla_compliance_percentage >= 70 ? 'text-yellow-600' : 'text-red-600';
        return <span className={`font-medium ${color}`}>{item.sla_compliance_percentage}%</span>;
      },
    },
    {
      key: 'risk_status',
      header: 'Risk',
      sortable: true,
      width: '100px',
      render: (item) => <RiskIndicator level={item.risk_status} size="sm" />,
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
      width: '50px',
      render: (item) => (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedContract(item);
            setIsDetailOpen(true);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const totalValue = contracts.reduce((sum, c) => sum + c.contract_value, 0);
  const atRiskCount = contracts.filter(c => c.risk_status === 'high' || c.risk_status === 'critical').length;
  const expiringCount = contracts.filter(c => c.status === 'expiring').length;

  return (
    <MainLayout>
      <PageHeader
        title="Contract Monitoring Dashboard"
        description="Track contract performance, milestones, and risk status"
        icon={FileCheck}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Contracts' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            New Contract
          </Button>
        }
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <FileText className="h-4 w-4" />
            <span className="text-xs">Total Contracts</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{contracts.length}</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <DollarSign className="h-4 w-4" />
            <span className="text-xs">Total Value</span>
          </div>
          <div className="text-2xl font-bold text-blue-700">{formatCurrency(totalValue)}</div>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <CheckCircle className="h-4 w-4" />
            <span className="text-xs">Active</span>
          </div>
          <div className="text-2xl font-bold text-green-700">
            {contracts.filter(c => c.status === 'active').length}
          </div>
        </div>
        <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
          <div className="flex items-center gap-2 text-orange-600 mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs">Expiring Soon</span>
          </div>
          <div className="text-2xl font-bold text-orange-700">{expiringCount}</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs">At Risk</span>
          </div>
          <div className="text-2xl font-bold text-red-700">{atRiskCount}</div>
        </div>
      </div>

      <DataTable
        data={contracts}
        columns={columns}
        title="All Contracts"
        searchPlaceholder="Search contracts..."
        onRowClick={(item) => {
          setSelectedContract(item);
          setIsDetailOpen(true);
        }}
        onAdd={() => setIsCreateOpen(true)}
        addLabel="New Contract"
      />

      {/* Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full sm:max-w-3xl overflow-y-auto">
          {selectedContract && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {selectedContract.contract_number}
                  </span>
                  <StatusBadge status={selectedContract.status} />
                  <RiskIndicator level={selectedContract.risk_status} size="sm" />
                </div>
                <SheetTitle className="text-left mt-2">{selectedContract.title}</SheetTitle>
                <SheetDescription className="text-left">
                  {selectedContract.supplier_contractor} | {selectedContract.procuring_entity}
                </SheetDescription>
              </SheetHeader>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Contract Value</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(selectedContract.contract_value, selectedContract.currency)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">SLA Compliance</p>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedContract.sla_compliance_percentage}%
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Performance</p>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedContract.performance_rating}/5.0
                  </p>
                </div>
              </div>

              <Tabs defaultValue="overview" className="mt-6">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="milestones">Milestones</TabsTrigger>
                  <TabsTrigger value="payments">Payments</TabsTrigger>
                  <TabsTrigger value="variations">Variations</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Start Date</Label>
                      <p className="mt-1 text-sm font-medium">
                        {format(new Date(selectedContract.start_date), 'dd MMMM yyyy')}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">End Date</Label>
                      <p className="mt-1 text-sm font-medium">
                        {format(new Date(selectedContract.end_date), 'dd MMMM yyyy')}
                      </p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs text-gray-500">Contract Progress</Label>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Start</span>
                        <span>End</span>
                      </div>
                      <Progress
                        value={Math.min(100, Math.max(0, (
                          (new Date().getTime() - new Date(selectedContract.start_date).getTime()) /
                          (new Date(selectedContract.end_date).getTime() - new Date(selectedContract.start_date).getTime())
                        ) * 100))}
                        className="h-2"
                      />
                    </div>
                  </div>

                  <div>
                    <RiskProgress value={selectedContract.sla_compliance_percentage} />
                  </div>

                  {selectedContract.renewal_notes && (
                    <div>
                      <Label className="text-xs text-gray-500">Renewal Notes</Label>
                      <p className="mt-1 text-sm text-gray-700 bg-yellow-50 p-3 rounded border border-yellow-200">
                        {selectedContract.renewal_notes}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit Contract
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      Add Variation
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="milestones" className="mt-4">
                  {selectedContract.milestones.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                      <p className="text-sm">No milestones defined</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedContract.milestones.map((milestone) => (
                        <div key={milestone.id} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{milestone.title}</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Due: {format(new Date(milestone.due_date), 'dd MMM yyyy')}
                              </p>
                            </div>
                            <StatusBadge status={milestone.status} size="sm" />
                          </div>
                          {(milestone.delay_days ?? 0) > 0 && (
                            <p className="text-xs text-red-600 mt-2">
                              Delayed by {milestone.delay_days} days
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="payments" className="mt-4">
                  {selectedContract.payment_stages.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <DollarSign className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                      <p className="text-sm">No payment stages defined</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedContract.payment_stages.map((payment) => (
                        <div key={payment.id} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{payment.stage_name}</p>
                              <p className="text-lg font-bold text-gray-900">
                                {formatCurrency(payment.amount, selectedContract.currency)}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Due: {format(new Date(payment.due_date), 'dd MMM yyyy')}
                              </p>
                            </div>
                            <StatusBadge status={payment.status} size="sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="variations" className="mt-4">
                  {selectedContract.variations.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <TrendingUp className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                      <p className="text-sm">No variations recorded</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedContract.variations.map((variation) => (
                        <div key={variation.id} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-mono text-xs text-blue-600">{variation.variation_number}</p>
                              <p className="font-medium text-sm mt-1">{variation.description}</p>
                              <p className="text-xs text-gray-500 mt-0.5">{variation.reason}</p>
                            </div>
                            <span className={`font-bold ${variation.value_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {variation.value_change >= 0 ? '+' : ''}{formatCurrency(variation.value_change, selectedContract.currency)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="documents" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">No documents attached</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      Upload Document
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Contract</DialogTitle>
            <DialogDescription>
              Register a new contract in the system
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Contract Number</Label>
                <Input placeholder="NPC/CONT/2026/XXX" className="mt-1" />
              </div>
              <div>
                <Label>Contract Value</Label>
                <Input placeholder="0.00" type="number" className="mt-1" />
              </div>
            </div>

            <div>
              <Label>Contract Title</Label>
              <Input placeholder="Enter contract title" className="mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Supplier/Contractor</Label>
                <Input placeholder="Supplier name" className="mt-1" />
              </div>
              <div>
                <Label>Procuring Entity</Label>
                <Input placeholder="Ministry/Department" className="mt-1" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input type="date" className="mt-1" />
              </div>
              <div>
                <Label>End Date</Label>
                <Input type="date" className="mt-1" />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Create Contract</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
