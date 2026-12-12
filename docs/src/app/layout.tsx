import type { Metadata } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { SiteHead } from './site-head';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteContextMenu } from '@/components/site-context-menu';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

// Fonts are downloaded at build time and served from this site (no request to Google from visitors).
const sans = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://envpreflight.poorvithmp.com'),
  title: 'envpreflight: check your machine can run this repo',
  description:
    'One command checks runtimes, services, Docker, ports and .env keys against the manifests in your repo. Runs locally in under 3 seconds with zero network calls.',
  keywords: ['developer tools', 'environment checker', 'preflight', 'cli', 'docker check', 'node version', 'python version', 'vscode extension', 'mcp server'],
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.png',
    other: { rel: 'icon', url: '/favicon.png', sizes: '32x32', type: 'image/png' },
  },
  openGraph: {
    title: 'envpreflight: know whether the repo can run',
    description: 'Check runtimes, services, Docker, ports and environment keys before setup turns into debugging.',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'envpreflight scan report' }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates.
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <ThemeProvider>
          <div className="scroll-progress" aria-hidden="true" />
          <SiteContextMenu>
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
          </SiteContextMenu>
        </ThemeProvider>
        <SiteHead />
      </body>
    </html>
  );
}
