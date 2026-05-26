'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart3,
  FileText,
  Download,
  Printer,
  Calendar,
  Play,
  Clock,
  FileSpreadsheet,
  PieChart,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Shield,
  Users,
} from 'lucide-react';
import { users, departments } from '@/lib/seed-data';

const reportTypes = [
  {
    id: 'board_resolution_status',
    title: 'Board Resolution Status Report',
    description: 'Status of all board resolutions by period and responsible officer',
    icon: FileText,
    color: 'text-blue-600 bg-blue-100',
    category: 'governance',
  },
  {
    id: 'outstanding_issues',
    title: 'Outstanding Issues Report',
    description: 'All open procurement issues with risk levels and escalation status',
    icon: AlertTriangle,
    color: 'text-orange-600 bg-orange-100',
    category: 'procurement',
  },
  {
    id: 'contract_risk',
    title: 'Contract Risk Report',
    description: 'Contracts at risk with performance metrics and compliance status',
    icon: TrendingUp,
    color: 'text-red-600 bg-red-100',
    category: 'contracts',
  },
  {
    id: 'audit_compliance',
    title: 'Audit Compliance Report',
    description: 'Audit findings status and compliance metrics by category',
    icon: Shield,
    color: 'text-purple-600 bg-purple-100',
    category: 'audit',
  },
  {
    id: 'overdue_action',
    title: 'Overdue Action Report',
    description: 'All overdue actions with responsible officers and escalation details',
    icon: Clock,
    color: 'text-yellow-600 bg-yellow-100',
    category: 'actions',
  },
  {
    id: 'executive_summary',
    title: 'Executive Summary Report',
    description: 'High-level summary for board and executive management',
    icon: PieChart,
    color: 'text-green-600 bg-green-100',
    category: 'executive',
  },
  {
    id: 'monthly_board_performance',
    title: 'Monthly Board Performance Report',
    description: 'Monthly metrics on resolutions, meetings, and action completion',
    icon: BarChart3,
    color: 'text-cyan-600 bg-cyan-100',
    category: 'performance',
  },
  {
    id: 'department_workload',
    title: 'Department Workload Report',
    description: 'Distribution of work across departments and officers',
    icon: Users,
    color: 'text-indigo-600 bg-indigo-100',
    category: 'operations',
  },
];

const recentReports = [
  { id: '1', name: 'Executive Summary - May 2026', type: 'executive_summary', date: '2026-05-20', format: 'PDF' },
  { id: '2', name: 'Outstanding Issues - Q2 2026', type: 'outstanding_issues', date: '2026-05-15', format: 'XLSX' },
  { id: '3', name: 'Contract Risk Analysis', type: 'contract_risk', date: '2026-05-10', format: 'PDF' },
  { id: '4', name: 'Audit Compliance Report - April', type: 'audit_compliance', date: '2026-05-01', format: 'PDF' },
];

export default function ReportsPage() {
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  const handleGenerateReport = (reportId: string) => {
    setSelectedReport(reportId);
    setIsGenerateOpen(true);
  };

  const selectedReportDetails = reportTypes.find(r => r.id === selectedReport);

  return (
    <MainLayout>
      <PageHeader
        title="Reports"
        description="Generate and export governance reports"
        icon={BarChart3}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports' },
        ]}
      />

      {/* Report Types */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Available Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            return (
              <Card key={report.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleGenerateReport(report.id)}>
                <CardHeader className="pb-2">
                  <div className={`w-10 h-10 rounded-lg ${report.color} flex items-center justify-center mb-2`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-sm">{report.title}</CardTitle>
                  <CardDescription className="text-xs">{report.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" className="w-full">
                    <Play className="h-4 w-4 mr-1" />
                    Generate
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Recently Generated Reports</h3>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </div>
        <div className="divide-y">
          {recentReports.map((report) => {
            const reportType = reportTypes.find(r => r.id === report.type);
            const Icon = reportType?.icon || FileText;
            return (
              <div key={report.id} className="px-4 py-3 hover:bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${reportType?.color || 'bg-gray-100 text-gray-600'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{report.name}</p>
                    <p className="text-xs text-gray-500">Generated on {report.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">{report.format}</span>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Printer className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generate Report Dialog */}
      <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Generate {selectedReportDetails?.title}</DialogTitle>
            <DialogDescription>
              {selectedReportDetails?.description}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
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

            <div>
              <Label>Status Filter</Label>
              <Select defaultValue="all">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Responsible Officer</Label>
              <Select defaultValue="all">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Officers</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>{user.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Division</Label>
              <Select defaultValue="all">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Divisions</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Export Format</Label>
              <Select defaultValue="pdf">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Document</SelectItem>
                  <SelectItem value="xlsx">Excel Spreadsheet</SelectItem>
                  <SelectItem value="csv">CSV File</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGenerateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">
              <Play className="h-4 w-4 mr-1" />
              Generate Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
