import Link from 'next/link';
import { ArrowRight, BarChart3, Check, ChevronRight, ClipboardCheck, Database, FileUp, Gauge, LockKeyhole, Sparkles, Wrench } from 'lucide-react';
import { BrandLogo, BrandMark } from './brand-logo';

const features = [
  { icon: Gauge, title: 'Explainable priorities', text: 'Rank every asset using repeat faults, downtime, sensor anomalies, usage, and overdue maintenance.' },
  { icon: BarChart3, title: 'Live operational view', text: 'See portfolio health, maintenance volume, recurring issues, and equipment trends at a glance.' },
  { icon: ClipboardCheck, title: 'Complete maintenance log', text: 'Create, assign, resolve, and audit service tickets with contractor visits and repair costs.' },
  { icon: FileUp, title: 'Clean data imports', text: 'Validate three linked CSV datasets, resolve identifiers, review quality issues, and merge safely.' },
  { icon: Database, title: 'Portable reporting', text: 'Export cleaned data, ranked recommendations, cleaning logs, and complete JSON backups.' },
  { icon: LockKeyhole, title: 'Private by design', text: 'Your demonstration workspace stays in the browser. No account, server, or cloud sync is required.' },
];

const steps = [
  ['01', 'Bring your records', 'Load the bundled sample portfolio or import equipment, maintenance, and sensor CSVs.'],
  ['02', 'Validate the evidence', 'MaintenIQ cleans duplicates, validates rows, and resolves sensor-to-equipment relationships.'],
  ['03', 'Act on the ranking', 'Inspect transparent scores, recommended actions, and every source record behind a decision.'],
];

export default function LandingPage() {
  return <main className="landing min-h-screen overflow-hidden bg-[#f7f8f6] text-[#111817]">
    <nav className="relative z-20 mx-auto flex h-20 max-w-[1240px] items-center justify-between px-5 lg:px-8">
      <Link href="/" aria-label="MaintenIQ home" className="rounded-md bg-white px-2 py-1 shadow-sm ring-1 ring-black/[.04]"><BrandLogo className="h-8 w-[158px]" /></Link>
      <div className="hidden items-center gap-7 text-sm text-slate-600 md:flex"><a href="#platform" className="hover:text-slate-950">Platform</a><a href="#workflow" className="hover:text-slate-950">Workflow</a><a href="#principles" className="hover:text-slate-950">Principles</a></div>
      <Link href="/dashboard" className="btn !h-10 !rounded-full !px-5">Open dashboard<ArrowRight size={15} /></Link>
    </nav>

    <section className="relative mx-auto max-w-[1240px] px-5 pb-20 pt-20 text-center lg:px-8 lg:pb-28 lg:pt-28">
      <div className="absolute left-1/2 top-16 -z-0 h-[430px] w-[700px] -translate-x-1/2 rounded-full bg-emerald-200/45 blur-[110px]" />
      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/75 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur"><Sparkles size={13} />From maintenance data to a defensible action plan</div>
        <h1 className="text-balance text-[46px] font-semibold leading-[1.02] tracking-[-.055em] sm:text-6xl lg:text-[78px]">Know what to maintain<br className="hidden sm:block" /> before it becomes urgent.</h1>
        <p className="mx-auto mt-7 max-w-2xl text-pretty text-base leading-7 text-slate-600 sm:text-lg">MaintenIQ turns scattered building records into clear, evidence-backed priorities—so facilities teams can focus time and budget where they matter most.</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"><Link href="/dashboard" className="btn !h-12 !rounded-full !px-6 !text-sm">Explore the live workspace<ArrowRight size={16} /></Link><a href="#platform" className="btn-secondary !h-12 !rounded-full !bg-white !px-6 !text-sm">See how it works<ChevronRight size={16} /></a></div>
        <p className="mt-4 text-xs text-slate-500">No sign-up · Sample data included · Runs locally in your browser</p>
      </div>

      <div className="relative z-10 mx-auto mt-16 max-w-6xl rounded-[24px] border border-black/10 bg-[#111817] p-2 shadow-[0_35px_90px_rgba(15,23,42,.22)] sm:p-3">
        <div className="overflow-hidden rounded-[17px] bg-[#f4f6f4] text-left">
          <div className="flex h-12 items-center justify-between border-b border-black/[.08] bg-white px-4"><div className="flex items-center gap-2"><BrandMark className="h-6 w-6" /><span className="text-xs font-semibold">MaintenIQ</span></div><div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.12)]" /></div>
          <div className="grid min-h-[430px] grid-cols-12">
            <aside className="col-span-2 hidden border-r border-black/[.06] bg-white p-4 sm:block"><div className="space-y-2">{['Overview', 'Equipment', 'Maintenance', 'Sensors', 'Priorities'].map((item, i) => <div key={item} className={`rounded-md px-2 py-2 text-[10px] font-medium ${i === 0 ? 'bg-emerald-50 text-emerald-800' : 'text-slate-400'}`}>{item}</div>)}</div></aside>
            <div className="col-span-12 p-4 sm:col-span-10 sm:p-6"><div className="flex items-end justify-between"><div><p className="text-[9px] font-semibold uppercase tracking-[.18em] text-emerald-700">Headquarters</p><h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Operational overview</h2></div><span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-semibold text-emerald-700">Monitoring active</span></div>
              <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">{[['20', 'Total equipment'], ['3', 'High-risk assets'], ['442.5 h', 'Total downtime'], ['4', 'Recurring faults']].map(([value, label]) => <div key={label} className="rounded-xl border border-black/[.06] bg-white p-3 sm:p-4"><p className="text-lg font-semibold sm:text-2xl">{value}</p><p className="mt-1 text-[8px] uppercase tracking-wider text-slate-400 sm:text-[9px]">{label}</p></div>)}</div>
              <div className="mt-3 grid gap-3 lg:grid-cols-5"><div className="rounded-xl border border-black/[.06] bg-white p-4 lg:col-span-3"><div className="flex items-center justify-between"><p className="text-[10px] font-semibold">Priority inspection queue</p><span className="text-[8px] text-slate-400">Score / 100</span></div><div className="mt-3 space-y-2">{[['AHU-04', 'Air Handling Unit 04', '88.2'], ['PMP-08', 'Chilled Water Pump 08', '73.5'], ['ELV-02', 'Passenger Lift 02', '65.1'], ['GEN-01', 'Backup Generator 01', '51.8']].map(([id, name, score], i) => <div key={id} className="flex items-center gap-2 border-t border-black/[.05] pt-2"><span className="w-5 text-[8px] text-slate-400">0{i + 1}</span><span className="rounded bg-slate-100 px-1.5 py-1 font-mono text-[8px]">{id}</span><span className="min-w-0 flex-1 truncate text-[9px] font-medium">{name}</span><b className="text-[9px]">{score}</b></div>)}</div></div><div className="rounded-xl border border-black/[.06] bg-white p-4 lg:col-span-2"><p className="text-[10px] font-semibold">Maintenance volume</p><div className="mt-6 flex h-28 items-end gap-2">{[34, 54, 42, 70, 62, 88, 74, 96].map((height, i) => <span key={i} style={{ height: `${height}%` }} className="flex-1 rounded-t bg-emerald-500/80" />)}</div><div className="mt-2 flex justify-between text-[7px] text-slate-400"><span>Jan</span><span>Aug</span></div></div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="platform" className="border-y border-black/[.06] bg-white py-24 sm:py-28"><div className="mx-auto max-w-[1240px] px-5 lg:px-8"><div className="max-w-2xl"><p className="eyebrow !text-emerald-700">One connected workspace</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Everything needed to move from records to action.</h2><p className="mt-5 text-base leading-7 text-slate-600">A focused operational system for asset inventory, service history, sensor evidence, transparent prioritization, and reporting.</p></div><div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-black/[.08] bg-black/[.08] md:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article key={title} className="bg-white p-7 transition hover:bg-[#f7faf8] sm:p-8"><div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Icon size={19} /></div><h3 className="mt-5 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></article>)}</div></div></section>

    <section id="workflow" className="mx-auto max-w-[1240px] px-5 py-24 lg:px-8 lg:py-32"><div className="grid gap-16 lg:grid-cols-2 lg:items-start"><div className="lg:sticky lg:top-28"><p className="eyebrow !text-emerald-700">A clearer workflow</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Simple enough for daily work. Rigorous enough to explain.</h2><p className="mt-5 max-w-xl text-base leading-7 text-slate-600">Every recommendation remains tied to the records that produced it. Missing data is shown as a warning—never silently invented.</p><Link href="/dashboard" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:gap-3">Open the demonstration <ArrowRight size={16} /></Link></div><div className="space-y-3">{steps.map(([number, title, text]) => <div key={number} className="rounded-2xl border border-black/[.07] bg-white p-6 shadow-sm sm:p-8"><div className="flex gap-5"><span className="font-mono text-xs font-semibold text-emerald-700">{number}</span><div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div></div></div>)}</div></div></section>

    <section id="principles" className="bg-[#111817] px-5 py-24 text-white lg:px-8"><div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-2 lg:items-center"><div><p className="eyebrow !text-emerald-300">Built for trust</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Useful recommendations without a black box.</h2></div><div className="grid gap-4 sm:grid-cols-2">{['Deterministic scoring', 'Visible data warnings', 'Traceable evidence IDs', 'Configurable thresholds'].map((item) => <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.04] p-4 text-sm"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Check size={13} /></span>{item}</div>)}</div></div></section>

    <section className="px-5 py-24 text-center lg:px-8 lg:py-28"><div className="mx-auto max-w-3xl"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-700 text-white"><Wrench size={21} /></div><h2 className="mt-6 text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Turn maintenance data into your next best action.</h2><p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600">Explore the complete MaintenIQ workflow with a ready-to-use synthetic building portfolio.</p><Link href="/dashboard" className="btn mt-8 !h-12 !rounded-full !px-7 !text-sm">Open MaintenIQ<ArrowRight size={16} /></Link></div></section>

    <footer className="border-t border-black/[.07] bg-white"><div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-4 px-5 py-7 text-xs text-slate-500 sm:flex-row lg:px-8"><BrandLogo className="h-7 w-[138px]" /><p>Synthetic demonstration data · Not a certified safety assessment</p><p>© 2026 MaintenIQ</p></div></footer>
  </main>;
}
