type BadgeVariant = 'default' | 'beta' | 'new' | 'rfc';

const styles: Record<BadgeVariant, string> = {
  default: 'bg-surface text-fg border-border',
  beta: 'bg-accent/10 text-accent-dark border-accent',
  new: 'bg-brand/10 text-brand-dark border-brand',
  rfc: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function Badge({
  children,
  variant = 'default',
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
}) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

