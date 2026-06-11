import { cn } from '../../lib/utils.js';

export function Button({ className = '', variant = 'default', ...props }) {
  const variants = {
    default: 'bg-hpl-gold text-black hover:bg-hpl-goldSoft',
    outline: 'border border-white/15 bg-white/5 text-white hover:bg-white/10',
    ghost: 'bg-transparent text-white hover:bg-white/10'
  };

  return <button className={cn('inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition', variants[variant], className)} {...props} />;
}
