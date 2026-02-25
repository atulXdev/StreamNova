import type { Metadata } from 'next';
import Script from 'next/script';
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
      <body>
        {children}

        {/* Adsterra Social Bar — auto-displays as push notification style */}
        <Script
          src="https://pl28790146.effectivegatecpm.com/44/d2/86/44d28600641eb516eb58df07933ecea7.js"
          strategy="lazyOnload"
        />

        {/* Adsterra Popunder — triggers on page interaction */}
        <Script
          src="https://pl28790159.effectivegatecpm.com/b3/84/16/b3841652363033f7d0e1d99e5f798442.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
