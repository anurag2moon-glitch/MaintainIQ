import { Suspense } from 'react';
import App from '@/components/app';

export default function Page() {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading equipment details…</div>}><App page="details" /></Suspense>;
}
