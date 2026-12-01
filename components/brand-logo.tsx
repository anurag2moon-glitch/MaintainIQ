export function BrandLogo({ className = '' }: { className?: string }) {
  return <span role="img" aria-label="MaintenIQ" className={`brand-logo ${className}`} />;
}

export function BrandMark({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`brand-mark ${className}`}><i /><i /></span>;
}
