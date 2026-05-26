import { cn } from '@/lib/utils';
import type {
  ResolutionStatus,
  IssueStatus,
  ContractStatus,
  AuditStatus,
  ActionStatus,
  Priority,
  RiskLevel,
} from '@/types';

type StatusType =
  | ResolutionStatus
  | IssueStatus
  | ContractStatus
  | AuditStatus
  | ActionStatus
  | Priority
  | RiskLevel
  | string;

interface StatusBadgeProps {
  status: StatusType;
  variant?: 'default' | 'dot' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  // Resolution & Action Status
  open: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Open' },
  in_progress: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'In Progress' },
  completed: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: 'Completed' },
  overdue: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Overdue' },
  escalated: { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Escalated' },
  closed: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400', label: 'Closed' },
  resolved: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: 'Resolved' },
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },

  // Contract Status
  draft: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400', label: 'Draft' },
  active: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: 'Active' },
  expiring: { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Expiring' },
  expired: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Expired' },
  terminated: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Terminated' },
  renewed: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Renewed' },

  // Audit Status
  pending_verification: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500', label: 'Pending Verification' },

  // Priority
  low: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400', label: 'Low' },
  medium: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Medium' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', label: 'High' },
  critical: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Critical' },

  // Risk Level
  moderate: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Moderate' },

  // Compliance Status
  compliant: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', label: 'Compliant' },
  non_compliant: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Non-Compliant' },
  partially_compliant: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Partially Compliant' },
  under_review: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Under Review' },

  // Meeting Status
  scheduled: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Scheduled' },
  cancelled: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400', label: 'Cancelled' },
};

export function StatusBadge({ status, variant = 'default', size = 'md', className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    dot: 'bg-gray-400',
    label: status.replace(/_/g, ' '),
  };

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-2.5 py-1',
  };

  if (variant === 'dot') {
    return (
      <span className={cn('inline-flex items-center gap-1.5', className)}>
        <span className={cn('h-2 w-2 rounded-full', config.dot)} />
        <span className={cn('capitalize', config.text, size === 'sm' ? 'text-xs' : 'text-sm')}>
          {config.label}
        </span>
      </span>
    );
  }

  if (variant === 'outline') {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full font-medium border',
          sizeClasses[size],
          'border-current bg-transparent',
          config.text,
          className
        )}
      >
        {config.label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        sizeClasses[size],
        config.bg,
        config.text,
        className
      )}
    >
      {config.label}
    </span>
  );
}
