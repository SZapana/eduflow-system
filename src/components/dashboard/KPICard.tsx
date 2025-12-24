import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, Minus, type LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  icon?: LucideIcon;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
  sparkline?: number[];
  className?: string;
  children?: ReactNode;
}

export function KPICard({
  title,
  value,
  delta,
  deltaLabel,
  icon: Icon,
  description,
  trend,
  sparkline,
  className,
  children,
}: KPICardProps) {
  const getDeltaColor = () => {
    if (trend === 'up') return 'kpi-delta-positive';
    if (trend === 'down') return 'kpi-delta-negative';
    return 'kpi-delta-neutral';
  };

  const getDeltaIcon = () => {
    if (trend === 'up') return ArrowUp;
    if (trend === 'down') return ArrowDown;
    return Minus;
  };

  const DeltaIcon = getDeltaIcon();

  return (
    <div className={cn('kpi-card', className)}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="kpi-label">{title}</p>
          <p className="kpi-value">{value}</p>
          {delta !== undefined && (
            <div className="flex items-center gap-2">
              <span className={cn('kpi-delta', getDeltaColor())}>
                <DeltaIcon className="h-3 w-3" />
                {Math.abs(delta)}%
              </span>
              {deltaLabel && (
                <span className="text-xs text-muted-foreground">{deltaLabel}</span>
              )}
            </div>
          )}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {Icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
      
      {sparkline && sparkline.length > 0 && (
        <div className="mt-4 flex h-10 items-end gap-1">
          {sparkline.map((value, index) => {
            const maxValue = Math.max(...sparkline);
            const height = (value / maxValue) * 100;
            return (
              <div
                key={index}
                className="flex-1 rounded-sm bg-primary/20 transition-all hover:bg-primary/40"
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      )}
      
      {children}
    </div>
  );
}
