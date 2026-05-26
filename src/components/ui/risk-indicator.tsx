import { cn } from '@/lib/utils';
import type { RiskLevel, Priority } from '@/types';
import { AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';

interface RiskIndicatorProps {
  level: RiskLevel | Priority;
  showLabel?: boolean;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const riskConfig: Record<string, { color: string; bg: string; icon: typeof AlertTriangle; label: string }> = {
  low: {
    color: 'text-green-600',
    bg: 'bg-green-100',
    icon: CheckCircle,
    label: 'Low',
  },
  moderate: {
    color: 'text-yellow-600',
    bg: 'bg-yellow-100',
    icon: Info,
    label: 'Moderate',
  },
  medium: {
    color: 'text-yellow-600',
    bg: 'bg-yellow-100',
    icon: Info,
    label: 'Medium',
  },
  high: {
    color: 'text-orange-600',
    bg: 'bg-orange-100',
    icon: AlertCircle,
    label: 'High',
  },
  critical: {
    color: 'text-red-600',
    bg: 'bg-red-100',
    icon: AlertTriangle,
    label: 'Critical',
  },
};

const sizeConfig = {
  sm: { icon: 'h-3 w-3', text: 'text-xs', padding: 'px-1.5 py-0.5', gap: 'gap-1' },
  md: { icon: 'h-4 w-4', text: 'text-sm', padding: 'px-2 py-1', gap: 'gap-1.5' },
  lg: { icon: 'h-5 w-5', text: 'text-base', padding: 'px-3 py-1.5', gap: 'gap-2' },
};

export function RiskIndicator({
  level,
  showLabel = true,
  showIcon = true,
  size = 'md',
  className,
}: RiskIndicatorProps) {
  const config = riskConfig[level] || riskConfig.moderate;
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        config.bg,
        config.color,
        sizeStyles.padding,
        sizeStyles.gap,
        className
      )}
    >
      {showIcon && <Icon className={sizeStyles.icon} />}
      {showLabel && <span className={sizeStyles.text}>{config.label}</span>}
    </span>
  );
}

// Heat map cell for risk visualization
interface RiskHeatmapCellProps {
  level: RiskLevel;
  value?: number;
  onClick?: () => void;
  className?: string;
}

export function RiskHeatmapCell({ level, value, onClick, className }: RiskHeatmapCellProps) {
  const config = riskConfig[level];

  return (
    <div
      className={cn(
        'w-full h-full min-h-12 flex items-center justify-center rounded',
        config.bg,
        onClick && 'cursor-pointer hover:opacity-80 transition-opacity',
        className
      )}
      onClick={onClick}
    >
      {value !== undefined && (
        <span className={cn('text-lg font-bold', config.color)}>{value}</span>
      )}
    </div>
  );
}

// Progress bar with risk coloring
interface RiskProgressProps {
  value: number;
  max?: number;
  className?: string;
}

export function RiskProgress({ value, max = 100, className }: RiskProgressProps) {
  const percentage = (value / max) * 100;
  let level: RiskLevel;

  if (percentage >= 90) level = 'low';
  else if (percentage >= 70) level = 'moderate';
  else if (percentage >= 50) level = 'high';
  else level = 'critical';

  const config = riskConfig[level];

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-500">Compliance</span>
        <span className={cn('text-xs font-medium', config.color)}>{percentage.toFixed(0)}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all', config.bg.replace('100', '500'))}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
