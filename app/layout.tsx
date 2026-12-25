import type { Metadata } from 'next';
import { Caveat, Inter } from 'next/font/google';
import Navbar from '@/components/NavBar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

const siteUrl = 'https://slambook.shashankpandey04.me';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Slambook — Shared Pages, PIN-Locked Memories',
    template: '%s | Slambook',
  },
  description:
    'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Slambook',
    title: 'Slambook — Shared Pages, PIN-Locked Memories',
    description:
      'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Slambook preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Slambook — Shared Pages, PIN-Locked Memories',
    description:
      'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${caveat.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased text-stone-800 bg-[#FAF8F5]">
        <Navbar />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}