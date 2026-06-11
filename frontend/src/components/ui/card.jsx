import { cn } from '../../lib/utils.js';

export function Card({ className = '', children }) {
  return <div className={cn('hpl-panel', className)}>{children}</div>;
}

export function CardHeader({ className = '', children }) {
  return <div className={cn('border-b border-white/10 p-5', className)}>{children}</div>;
}

export function CardContent({ className = '', children }) {
  return <div className={cn('p-5', className)}>{children}</div>;
}
