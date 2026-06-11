import { cn } from '../../lib/utils.js';

export function Input({ className = '', ...props }) {
  return <input className={cn('w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-hpl-gold/60', className)} {...props} />;
}
