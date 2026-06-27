// ===========================================
// Loading Spinner Component
// ===========================================

import { Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      <Loader2 className={cn('animate-spin', sizeClasses[size], className)} />
      {text && <p className="text-muted-text">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;
