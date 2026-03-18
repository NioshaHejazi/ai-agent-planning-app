import type { ReactNode } from 'react';
import './globals.css';
import { AuthProvider } from '../lib/auth-context';

export const metadata = {
  title: 'AI Agent Planner',
  description: 'AI-powered goal planning app',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <AuthProvider>
          <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
            <header className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h1 className="page-title">AI Agent Planner</h1>
            </header>
            <main>{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

