/**
 * @module src/app/layout
 * @description Root HTML shell configuring typography and global ToastProvider.
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/shared/ToastProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SikshaLive — Hybrid Live Batches, Structured Courses & Verifiable Certificates',
  description:
    'Coursera-style structured progression and certification blended with Physics Wallah live Microsoft Teams batches and YouTube Unlisted lectures.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen antialiased`}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
