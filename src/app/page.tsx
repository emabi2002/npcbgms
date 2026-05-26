'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { RiskIndicator } from '@/components/ui/risk-indicator';
import {
  TrendChart,
  DepartmentChart,
  RiskHeatmap,
  StatusPieChart,
} from '@/components/dashboard/DashboardCharts';
import {
  dashboardStats,
  boardResolutions,
  procurementIssues,
  contracts,
  actionItems,
  getUserById,
} from '@/lib/seed-data';
import {
  LayoutDashboard,
  Gavel,
  AlertTriangle,
  FileCheck,
  Clock,
  ShieldAlert,
  Scale,
  ClipboardList,
  ArrowRight,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format } from 'date-fns';

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    setCurrentTime(format(new Date(), 'dd MMM yyyy, HH:mm'));
  }, []);
  // Get recent items for quick view
  const recentResolutions = boardResolutions.slice(0, 5);
  const criticalIssues = procurementIssues.filter(
    (i) => i.risk_level === 'critical' || i.risk_level === 'high'
  );
  const overdueActions = actionItems.filter((a) => a.status === 'overdue');
  const expiringContracts = contracts.filter(
    (c) => c.status === 'expiring' || c.status === 'active'
  ).slice(0, 4);

  return (
    <MainLayout>
      <PageHeader
        title="Executive Dashboard"
        description="National Procurement Commission - Board Resolution Management"
        icon={LayoutDashboard}
        actions={
          <div className="flex items-center gap-2">
            {currentTime && (
              <span className="text-sm text-gray-500 hidden sm:block">
                Last updated: {currentTime}
              </span>
            )}
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-1" />
              Q2 2026
            </Button>
          </div>
        }
      />

      {/* Key Metrics */}
      <StatCardGroup columns={4} className="mb-6">
        <StatCard
          title="Board Resolutions"
          value={dashboardStats.total_resolutions}
          icon={Gavel}
          variant="primary"
          trend={{ value: 12, direction: 'up', label: 'vs last month' }}
        />
        <StatCard
          title="Open Issues"
          value={dashboardStats.open_issues}
          icon={AlertTriangle}
          variant="warning"
        />
        <StatCard
          title="Overdue Actions"
          value={dashboardStats.overdue_actions}
          icon={Clock}
          variant="danger"
        />
        <StatCard
          title="Contracts at Risk"
          value={dashboardStats.contracts_at_risk}
          icon={FileCheck}
          variant="danger"
        />
      </StatCardGroup>

      {/* Secondary Metrics */}
      <StatCardGroup columns={5} className="mb-6">
        <StatCard
          title="Pending NEC Approvals"
          value={dashboardStats.pending_nec_approvals}
          variant="info"
        />
        <StatCard
          title="Legal Clearances"
          value={dashboardStats.pending_legal_clearances}
          variant="info"
        />
        <StatCard
          title="High-Risk Matters"
          value={dashboardStats.high_risk_issues}
          variant="danger"
        />
        <StatCard
          title="Audit Findings"
          value={dashboardStats.open_audit_findings}
          variant="warning"
        />
        <StatCard
          title="Expiring Contracts"
          value={dashboardStats.expiring_contracts}
          variant="warning"
        />
      </StatCardGroup>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <TrendChart />
        <DepartmentChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <StatusPieChart />
        <div className="lg:col-span-2">
          <RiskHeatmap />
        </div>
      </div>

      {/* Quick View Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent Resolutions */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <Gavel className="h-4 w-4 text-blue-600" />
              Recent Board Resolutions
            </h3>
            <Link href="/resolutions">
              <Button variant="ghost" size="sm" className="text-blue-600 h-7">
                View All <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentResolutions.map((res) => (
              <div key={res.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-500">{res.resolution_number}</span>
                      <StatusBadge status={res.status} size="sm" />
                    </div>
                    <p className="text-sm font-medium text-gray-800 mt-1 truncate">{res.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Due: {format(new Date(res.due_date), 'dd MMM yyyy')} | {getUserById(res.responsible_officer_id)?.full_name}
                    </p>
                  </div>
                  <RiskIndicator level={res.priority} showLabel={false} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Issues */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              High-Risk Issues
            </h3>
            <Link href="/issues">
              <Button variant="ghost" size="sm" className="text-blue-600 h-7">
                View All <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {criticalIssues.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                No high-risk issues at this time
              </div>
            ) : (
              criticalIssues.slice(0, 5).map((issue) => (
                <div key={issue.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-gray-500">{issue.reference_number}</span>
                        <StatusBadge status={issue.status} size="sm" />
                      </div>
                      <p className="text-sm font-medium text-gray-800 mt-1 truncate">{issue.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {issue.procuring_entity} | Due: {format(new Date(issue.due_date), 'dd MMM yyyy')}
                      </p>
                    </div>
                    <RiskIndicator level={issue.risk_level} size="sm" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Overdue Actions & Expiring Contracts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overdue Actions */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="h-4 w-4 text-red-600" />
              Overdue Actions ({overdueActions.length})
            </h3>
            <Link href="/meetings">
              <Button variant="ghost" size="sm" className="text-blue-600 h-7">
                View All <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {overdueActions.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                No overdue actions
              </div>
            ) : (
              overdueActions.map((action) => (
                <div key={action.id} className="px-4 py-3 hover:bg-gray-50 transition-colors bg-red-50/50">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{action.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Due: {format(new Date(action.due_date), 'dd MMM yyyy')} |{' '}
                        {getUserById(action.responsible_officer_id)?.full_name}
                      </p>
                    </div>
                    <StatusBadge status="overdue" size="sm" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Expiring Contracts */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-orange-600" />
              Contracts Requiring Attention
            </h3>
            <Link href="/contracts">
              <Button variant="ghost" size="sm" className="text-blue-600 h-7">
                View All <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {expiringContracts.map((contract) => (
              <div key={contract.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-500">{contract.contract_number}</span>
                      <StatusBadge status={contract.status} size="sm" />
                    </div>
                    <p className="text-sm font-medium text-gray-800 mt-1 truncate">{contract.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {contract.supplier_contractor} | Ends: {format(new Date(contract.end_date), 'dd MMM yyyy')}
                    </p>
                  </div>
                  <RiskIndicator level={contract.risk_status} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Summary Placeholder */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200 p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-1">
              AI Executive Summary (Coming Soon)
            </h3>
            <p className="text-sm text-gray-600">
              This section will provide AI-generated insights including risk predictions,
              overdue issue analysis, contract performance summaries, and monthly executive reports.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
