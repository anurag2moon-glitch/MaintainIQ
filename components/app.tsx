'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart3, Bell, Building2, ChevronDown, ClipboardList, CloudOff, Database, FileText, Gauge, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Settings, Sun, Upload, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { loadDemoData } from '@/lib/demo';
import { defaultSettings } from '@/lib/constants';
import { calculatePriorities } from '@/lib/priority';
import type { AppSettings } from '@/lib/types';
import { DataPage, DetailsPage, EquipmentPage, MaintenancePage, OverviewPage, PrioritiesPage, ReportsPage, SensorsPage, SettingsPage } from './pages';
import { BrandLogo, BrandMark } from './brand-logo';

const navigation = [
  ['overview', '/dashboard', 'Overview', Gauge], ['equipment', '/equipment', 'Equipment', Building2],
  ['maintenance', '/maintenance', 'Maintenance', Wrench], ['sensors', '/sensors', 'Sensors', BarChart3],
  ['priorities', '/priorities', 'Priorities', ClipboardList], ['data', '/data', 'Data import', Upload],
  ['reports', '/reports', 'Reports', FileText], ['settings', '/settings', 'Settings', Settings],
] as const;

const pageNames: Record<string, string> = { overview: 'Overview', equipment: 'Equipment', details: 'Equipment details', maintenance: 'Maintenance', sensors: 'Sensor monitoring', priorities: 'Priorities', data: 'Data import', reports: 'Reports', settings: 'Settings' };

export default function App({ page }: { page: string }) {
  const [mobileOpen, setMobileOpen] = useState(false); const [collapsed, setCollapsed] = useState(false); const [query, setQuery] = useState(''); const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const searchRef = useRef<HTMLInputElement>(null);
  const equipment = useLiveQuery(() => db.equipment.toArray(), []) ?? []; const tickets = useLiveQuery(() => db.tickets.toArray(), []) ?? []; const readings = useLiveQuery(() => db.readings.toArray(), []) ?? [];
  const appSettings = (useLiveQuery(() => db.settings.get('appSettings'), [])?.value as AppSettings | undefined) ?? defaultSettings;
  useEffect(() => { void loadDemoData(db).catch((error) => toast.error(error instanceof Error ? error.message : 'Could not initialize demo data')) }, []);
  useEffect(() => { const stored = localStorage.getItem('mainteniq-theme') as 'light' | 'dark' | null; if (stored) setTheme(stored); setCollapsed(localStorage.getItem('mainteniq-sidebar') === 'collapsed') }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); localStorage.setItem('mainteniq-theme', theme) }, [theme]);
  useEffect(() => { const focusSearch = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchRef.current?.focus() } }; window.addEventListener('keydown', focusSearch); return () => window.removeEventListener('keydown', focusSearch) }, []);
  const priorities = useMemo(() => calculatePriorities(equipment, tickets, readings, appSettings), [equipment, tickets, readings, appSettings]);
  const matches = query.trim() ? equipment.filter((e) => `${e.id} ${e.name} ${e.location}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6) : [];
  const common = { equipment, tickets, readings, priorities, appSettings };
  const content = page === 'equipment' ? <EquipmentPage {...common} search={query} /> : page === 'details' ? <DetailsPage {...common} /> : page === 'maintenance' ? <MaintenancePage {...common} /> : page === 'sensors' ? <SensorsPage {...common} /> : page === 'priorities' ? <PrioritiesPage {...common} /> : page === 'data' ? <DataPage {...common} /> : page === 'reports' ? <ReportsPage {...common} /> : page === 'settings' ? <SettingsPage {...common} theme={theme} setTheme={setTheme} /> : <OverviewPage {...common} />;
  const sidebarWidth = collapsed ? 'lg:w-[72px]' : 'lg:w-[248px]';
  return <div className="min-h-screen bg-[rgb(var(--app-bg))] text-[rgb(var(--text))]">
    {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />}
    <aside className={`${mobileOpen ? 'flex' : 'hidden'} ${sidebarWidth} fixed inset-y-0 left-0 z-30 w-[248px] flex-col border-r bg-[rgb(var(--surface))] px-3 py-3 transition-[width] duration-200 lg:flex`}>
      <Link href="/dashboard" aria-label="MaintenIQ dashboard" className="flex h-12 items-center overflow-hidden rounded-lg bg-white px-2 shadow-sm ring-1 ring-black/[.04]">{collapsed ? <BrandMark className="h-8 w-8 text-slate-950" /> : <BrandLogo className="h-9 w-[170px]" />}</Link>
      {!collapsed && <div className="mt-3 flex w-full items-center gap-2 rounded-lg border bg-[rgb(var(--surface-subtle))] p-2 text-left"><div className="grid h-7 w-7 place-items-center rounded-md bg-slate-900 text-[10px] font-bold text-white dark:bg-slate-700">HQ</div><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold">Headquarters</p><p className="truncate text-[10px] text-slate-500">Local workspace</p></div><ChevronDown size={13} className="text-slate-400" /></div>}
      <p className={`eyebrow mb-2 mt-6 px-3 ${collapsed ? 'sr-only' : ''}`}>Workspace</p>
      <nav className="space-y-0.5">{navigation.slice(0, 5).map(([key, href, label, Icon]) => <Link aria-label={label} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} key={key} href={href} className={`nav-item ${page === key || (page === 'details' && key === 'equipment') ? 'active' : ''}`}><Icon size={16} strokeWidth={1.8} />{!collapsed && <span>{label}</span>}{!collapsed && key === 'priorities' && priorities.filter((x) => x.level === 'Critical' || x.level === 'High').length > 0 && <span className="ml-auto rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-600">{priorities.filter((x) => x.level === 'Critical' || x.level === 'High').length}</span>}</Link>)}</nav>
      <p className={`eyebrow mb-2 mt-5 px-3 ${collapsed ? 'sr-only' : ''}`}>Manage</p>
      <nav className="space-y-0.5">{navigation.slice(5).map(([key, href, label, Icon]) => <Link aria-label={label} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} key={key} href={href} className={`nav-item ${page === key ? 'active' : ''}`}><Icon size={16} strokeWidth={1.8} />{!collapsed && <span>{label}</span>}</Link>)}</nav>
      <div className="mt-auto"><div className={`rounded-xl border bg-[rgb(var(--surface-subtle))] p-3 ${collapsed ? 'grid place-items-center' : ''}`}><div className="flex items-center gap-2"><div className="grid h-7 w-7 place-items-center rounded-md bg-emerald-500/10 text-emerald-600"><Database size={14} /></div>{!collapsed && <div><p className="text-[10px] font-semibold">Browser database</p><p className="text-[9px] text-emerald-600">Connected · local only</p></div>}</div></div><button className="nav-item mt-2 hidden w-full lg:flex" onClick={() => { const next = !collapsed; setCollapsed(next); localStorage.setItem('mainteniq-sidebar', next ? 'collapsed' : 'expanded') }}>{collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}{!collapsed && <span>Collapse sidebar</span>}</button></div>
    </aside>
    <main className={`min-h-screen transition-[margin] duration-200 ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-[248px]'}`}>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-[rgb(var(--surface))]/95 px-4 backdrop-blur-xl lg:px-7"><button className="icon-btn lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={18} /></button><div className="hidden min-w-44 items-center gap-2 text-[12px] lg:flex"><span className="text-slate-400">Headquarters</span><span className="text-slate-300">/</span><span className="font-medium">{pageNames[page] ?? 'Overview'}</span></div><div className="relative mx-auto w-full max-w-lg"><Search size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" /><input ref={searchRef} aria-label="Global equipment search" value={query} onChange={(e) => setQuery(e.target.value)} className="input w-full pl-9 pr-14" placeholder="Search equipment, asset ID, location…" /><span className="pointer-events-none absolute right-2 top-2 rounded border bg-[rgb(var(--surface-subtle))] px-1.5 py-0.5 text-[9px] text-slate-400">⌘ K</span>{matches.length > 0 && <div className="absolute top-11 z-40 w-full overflow-hidden rounded-xl border bg-[rgb(var(--surface))] p-1 shadow-[0_18px_45px_rgba(2,6,23,.18)]">{matches.map((item) => <Link onClick={() => setQuery('')} href={`/equipment/details?id=${item.id}`} key={item.id} className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[12px] hover:bg-[rgb(var(--surface-subtle))]"><span className="min-w-0"><b className="block truncate">{item.name}</b><small className="text-[10px] text-slate-400">{item.id} · {item.category}</small></span><span className="ml-3 text-[10px] text-slate-500">{item.location}</span></Link>)}</div>}</div><div className="ml-auto flex items-center gap-1"><div className="hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-medium text-slate-500 xl:flex"><CloudOff size={12} />Local mode</div><Link aria-label="Open priority alerts" title="Open priority alerts" href="/priorities" className="icon-btn relative"><Bell size={16} />{priorities.some((x) => x.level === 'Critical' || x.level === 'High') && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-500 ring-2 ring-[rgb(var(--surface))]" />}</Link><button aria-label="Toggle color theme" className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button><div title="Facilities manager" className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-[10px] font-semibold text-white dark:bg-slate-700">FM</div></div></header>
      <div className="mx-auto w-full max-w-[1500px] px-5 py-7 lg:px-8 lg:py-8">{content}</div>
    </main>
  </div>;
}
