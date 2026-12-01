import './globals.css';
import { Toaster } from 'sonner';
export const metadata = { title: 'MaintenIQ — Intelligent Building Maintenance', description: 'Turn building maintenance data into clear, explainable priorities.', icons: { icon: '/mainteniq-logo.png' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Toaster richColors position="top-right" />{children}</body></html> }
