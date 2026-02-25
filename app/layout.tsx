import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StreamNova — Watch Free TV Online | Global IPTV',
  description:
    'Watch over 10,000+ free TV channels online. No registration required. Explore global live television, sports, news, and movies.',
  keywords: ['IPTV', 'live TV', 'free TV', 'streaming', 'global channels'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
