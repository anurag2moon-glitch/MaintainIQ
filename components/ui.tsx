'use client';

import type { ReactNode } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { priorityColors } from '@/lib/constants';

export function Badge({ value }: { value: string }) {
  const color = priorityColors[value as keyof typeof priorityColors] ?? (value === 'Operational' || value === 'Resolved' ? '#16a34a' : value === 'Open' || value === 'Offline' ? '#dc2626' : '#2563eb');
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[.05em]" style={{ color, backgroundColor: `${color}10`, borderColor: `${color}30` }}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />{value}</span>;
}
export function PageTitle({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div><p className="eyebrow mb-2">Headquarters&nbsp; / &nbsp;{title}</p><h1 className="text-[25px] font-semibold leading-none tracking-[-.035em]">{title}</h1><p className="mt-2 max-w-2xl text-[12px] leading-5 text-slate-500 dark:text-slate-400">{description}</p></div>{actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}</div>;
}
export function Modal({ title, description, children, close, wide = false }: { title: string; description?: string; children: ReactNode; close: () => void; wide?: boolean }) {
  return <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && close()}><div className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl border bg-[rgb(var(--surface))] shadow-[0_24px_80px_rgba(2,6,23,.32)] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}><div className="sticky top-0 z-10 flex items-start justify-between border-b bg-[rgb(var(--surface))] px-6 py-5"><div><p className="eyebrow mb-1.5">MaintenIQ</p><h2 className="text-lg font-semibold tracking-tight">{title}</h2>{description && <p className="mt-1 text-[13px] text-slate-500">{description}</p>}</div><button aria-label="Close" className="icon-btn" onClick={close}><X size={17} /></button></div><div className="p-6">{children}</div></div></div>;
}
export function Empty({ title, description }: { title: string; description: string }) { return <div className="px-6 py-14 text-center"><div className="mx-auto mb-3 grid h-9 w-9 place-items-center rounded-lg border bg-[rgb(var(--surface-subtle))] text-slate-400">—</div><p className="text-sm font-semibold">{title}</p><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">{description}</p></div> }
export function Metric({ label, value, note }: { label: string; value: string | number; note?: string }) { return <div className="card group relative p-[18px]"><div className="flex items-start justify-between gap-4"><p className="text-[10px] font-semibold uppercase tracking-[.085em] text-slate-500">{label}</p><ArrowUpRight size={13} className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[rgb(var(--primary))]" /></div><p className="mt-3 text-[27px] font-semibold leading-none tracking-[-.04em] tabular-nums">{value}</p>{note && <p className="mt-2.5 text-[10px] leading-4 text-slate-500">{note}</p>}</div> }
export const fieldClass = 'input w-full';
