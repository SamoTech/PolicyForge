import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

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
  title: 'PolicyForge — Windows Security Policy Intelligence',
  description:
    'Search 200+ Windows security baselines with Group Policy paths, registry keys, PowerShell scripts, Intune OMA-URIs, compliance mappings, and MITRE ATT&CK techniques.',
  openGraph: {
    title: 'PolicyForge — Windows Security Policy Intelligence',
    description:
      'Search 200+ Windows security baselines with registry paths, PowerShell, Intune OMA-URIs, and MITRE ATT&CK mapping.',
    type: 'website',
  },
  icons: {
    icon: '/favicon.svg',
  },
};

const COLOR_SCHEME_INIT = `try{var v=localStorage.getItem('color-scheme');document.querySelector('meta[name="color-scheme"]').content=v==='light'||v==='dark'?v:'light dark';}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}