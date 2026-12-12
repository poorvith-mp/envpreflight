import type { Metadata } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { SiteHead } from './site-head';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteContextMenu } from '@/components/site-context-menu';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { JsonLd } from '@/components/json-ld';
import { AUTHOR } from '@/lib/site';
import { BASE, SITE_NAME, graph, pageMeta, person, software, website } from '@/lib/seo';

// Fonts are downloaded at build time and served from this site (no request to Google from visitors).
const sans = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  ...pageMeta({
    path: '/',
    card: 'home',
    title: 'envpreflight: check your machine can run this repo',
    description:
      'One command checks runtimes, services, Docker, ports and .env keys against the manifests in your repo. Runs locally in under 3 seconds with zero network calls.',
  }),
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR.name, url: AUTHOR.site }],
  creator: AUTHOR.name,
  publisher: AUTHOR.name,
  category: 'developer tools',
  keywords: [
    'envpreflight',
    'check dev environment',
    'environment checker',
    'preflight check',
    'developer onboarding',
    '.env.example missing keys',
    'port already in use',
    'node version check',
    'nvmrc',
    'docker daemon check',
    'local development setup',
    'cli',
    'mcp server',
    'vscode extension',
    'Poorvith M P',
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.png',
    other: { rel: 'icon', url: '/favicon.png', sizes: '32x32', type: 'image/png' },
  },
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
        <JsonLd data={graph(website, software, person)} />
      </body>
    </html>
  );
}
