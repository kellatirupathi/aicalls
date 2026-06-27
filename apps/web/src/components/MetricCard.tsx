// ===========================================
// Metric Card Component
// ===========================================

import { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: number | string;
  trendIcon?: ReactNode;
  trendColor?: string;
  className?: string;
}

function MetricCard({
  title,
  value,
  icon,
  trend,
  trendIcon,
  trendColor = 'text-success',
  className,
}: MetricCardProps) {
  return (
    <Card className={cn('shadow-none', className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-text">{title}</CardTitle>
        <div className="p-2 bg-primary/10 rounded-lg">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-heading-text">{value}</div>
        {trend !== undefined && (
          <p className={`text-xs font-medium flex items-center gap-1 mt-1 ${trendColor}`}>
            {trendIcon && <span>{trendIcon}</span>}
            {typeof trend === 'number' ? `${trend >= 0 ? '+' : ''}${trend}%` : trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default MetricCard;
