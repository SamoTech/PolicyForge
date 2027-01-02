import type { Metadata, Viewport } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ossama-hashim.cv/tools/policyforge'),
  title: 'PolicyForge — Windows 11 (24H2–26H2) & Server Hardening, Intune OMA-URI & Offline Read-Only Audit',
  description:
    'Search 232+ Windows 11 (24H2–26H2) & Server security baselines with Group Policy paths, registry keys, PowerShell scripts, Intune OMA-URI mappings, MITRE ATT&CK tags, and an Offline Read-Only Audit tool.',
  openGraph: policyForgeOpenGraph('/'),
  twitter: {
    card: 'summary_large_image',
    title: 'PolicyForge — Windows 11 (24H2–26H2) & Server Hardening & Intune OMA-URI',
    description:
      'Search 232+ Windows 11 (24H2–26H2) & Server security baselines, Intune OMA-URI mappings, and run an Offline Read-Only Audit.',
    images: ['/og-image.jpg'],
  },
  verification: { google: 'X1nxK0xQYEDawvMKfYbIV2WzUE-1vajOWhLT_SnAtGg' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/tools/policyforge/favicon.svg',
  },
};

const COLOR_SCHEME_INIT = `try{var v=localStorage.getItem('color-scheme');document.querySelector('meta[name="color-scheme"]').content=v==='light'||v==='dark'?v:'light dark';}catch(e){}`;
const CANONICAL_REDIRECT = `if(location.hostname==='ms-gpo.vercel.app'){var p=location.pathname.replace(/^\\/tools\\/policyforge(?=\\/|$)/,'');if(p==='/')p='';location.replace('https://ossama-hashim.cv/tools/policyforge'+p+location.search+location.hash);}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CANONICAL_REDIRECT }} />
        <meta name="color-scheme" content="light dark" />
        <link rel="alternate" type="text/plain" href="https://ossama-hashim.cv/tools/policyforge/llms.txt" title="PolicyForge LLM Context (llms.txt)" />
        <link rel="alternate" type="application/rss+xml" href="https://ossama-hashim.cv/tools/policyforge/weekly/feed.xml" title="PolicyForge — Policy of the Week RSS" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}