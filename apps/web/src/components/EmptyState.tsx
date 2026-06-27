// ===========================================
// Empty State Component
// ===========================================

import { ReactNode } from 'react';
import { cn } from '../lib/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-12', className)}>
      {icon && <div className="mb-4 text-muted-text">{icon}</div>}
      <h3 className="text-lg font-semibold text-heading-text mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-muted-text mb-6 max-w-md">{description}</p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}

export default EmptyState;
