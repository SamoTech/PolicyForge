import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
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
  metadataBase: new URL('https://ms-gpo.vercel.app'),
  title: 'PolicyForge — Windows Security Policy Intelligence',
  description:
    'Search 232 Windows security baselines with Group Policy paths, registry keys, PowerShell scripts, Intune OMA-URIs, compliance mappings, and MITRE ATT&CK techniques. Export ready-to-run .ps1, .reg, LGPO.exe, rollback, and Intune CSV baselines.',
  openGraph: {
    title: 'PolicyForge — Windows Security Policy Intelligence',
    description:
      'Search 232 Windows security baselines and export ready-to-run PowerShell, Registry, LGPO.exe, rollback, and Intune OMA-URI baselines.',
    url: 'https://ms-gpo.vercel.app',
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
        <link rel="alternate" type="text/plain" href="https://ms-gpo.vercel.app/llms.txt" title="PolicyForge LLM Context (llms.txt)" />
        <link rel="alternate" type="application/rss+xml" href="https://ms-gpo.vercel.app/weekly/feed.xml" title="PolicyForge — Policy of the Week RSS" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
      </head>
      <body>
        {children}
        <Analytics />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4SYTE8M64E"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-4SYTE8M64E');`}
        </Script>
      </body>
    </html>
  );
}