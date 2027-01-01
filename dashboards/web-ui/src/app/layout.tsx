import type { Metadata, Viewport } from 'next';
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
  title: 'PolicyForge — Windows Security Policy Intelligence',
  description:
    'Search 232 Windows security baselines with Group Policy paths, registry keys, PowerShell scripts, Intune OMA-URIs, compliance mappings, and MITRE ATT&CK techniques. Export ready-to-run .ps1, .reg, LGPO.exe, rollback, and Intune CSV baselines.',
  openGraph: {
    title: 'PolicyForge — Windows Security Policy Intelligence',
    description:
      'Search 232 Windows security baselines and export ready-to-run PowerShell, Registry, LGPO.exe, rollback, and Intune OMA-URI baselines.',
    url: 'https://ossama-hashim.cv/tools/policyforge',
    siteName: 'PolicyForge',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1280,
        height: 720,
        alt: 'PolicyForge — 232 Windows Security Policies for GPO, PowerShell, Intune, and MITRE ATT&CK',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PolicyForge — Windows Security Policy Intelligence',
    description:
      'Search 232 Windows security baselines and export ready-to-run PowerShell, Registry, LGPO.exe, rollback, and Intune OMA-URI baselines.',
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
    icon: '/favicon.svg',
  },
};

const COLOR_SCHEME_INIT = `try{var v=localStorage.getItem('color-scheme');document.querySelector('meta[name="color-scheme"]').content=v==='light'||v==='dark'?v:'light dark';}catch(e){}`;
const CANONICAL_REDIRECT = `if(location.hostname==='ms-gpo.vercel.app'){var p=location.pathname==='/'?'':location.pathname;location.replace('https://ossama-hashim.cv/tools/policyforge'+p+location.search+location.hash);}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CANONICAL_REDIRECT }} />
        <meta name="color-scheme" content="light dark" />
        <link rel="alternate" type="text/plain" href="https://ossama-hashim.cv/tools/policyforge/llms.txt" title="PolicyForge LLM Context (llms.txt)" />
        <link rel="alternate" type="application/rss+xml" href="https://ossama-hashim.cv/tools/policyforge/weekly/feed.xml" title="PolicyForge — Policy of the Week RSS" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;if(!window.__ohConsentDefault){window.__ohConsentDefault=1;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);try{if(localStorage.getItem('oh.hub.analytics.v1')==='yes')gtag('consent','update',{analytics_storage:'granted'});}catch(e){}}gtag('js',new Date());gtag('config','G-4SYTE8M64E',{allow_google_signals:false,allow_ad_personalization_signals:false});` }} />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-4SYTE8M64E" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}