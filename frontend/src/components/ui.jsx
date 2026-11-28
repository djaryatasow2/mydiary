import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const cn = (...a) => a.filter(Boolean).join(' ');

export const inputClass =
  'w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-3 text-base text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary';

const VARIANTS = {
  primary: 'bg-primary text-on-primary shadow-soft',
  tonal: 'bg-primary-container text-on-primary-container',
  lavender: 'bg-secondary-container text-on-secondary-container',
  ghost: 'text-primary hover:bg-blush-tint',
  danger: 'bg-error-container text-on-error-container',
};

export function Button({ variant = 'primary', className, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold',
        'transition active:scale-95 disabled:opacity-50 disabled:active:scale-100',
        VARIANTS[variant], className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cn('rounded-xl bg-surface-container-lowest p-4 shadow-soft', className)} {...props}>
      {children}
    </div>
  );
}

export function Chip({ active, className, children, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95',
        active ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function PageHeader({ title, back, right }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 bg-background px-5 pb-3 pt-5">
      {back && (
        <button onClick={() => navigate(back === true ? -1 : back)} aria-label="Retour"
          className="-ml-2 rounded-full p-2 text-primary hover:bg-blush-tint">
          <ArrowLeft size={22} />
        </button>
      )}
      <h1 className="flex-1 font-display text-[32px] font-bold leading-9 text-primary">{title}</h1>
      {right}
    </header>
  );
}

export function ErrorMsg({ children }) {
  if (!children) return null;
  return <p className="rounded-md bg-error-container px-4 py-3 text-sm text-on-error-container">{children}</p>;
}

export function Spinner() {
  return <p className="py-10 text-center text-on-surface-variant">Un instant…</p>;
}
