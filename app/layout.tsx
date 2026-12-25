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

const OG_VERSION = 'v2';
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://myslambook.vercel.app'
).replace(/\/+$/, '');
const ogImageUrl = `${siteUrl}/og-image.png?v=${OG_VERSION}`;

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
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Slambook',
    title: 'Slambook — Shared Pages, PIN-Locked Memories',
    description:
      'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
    images: [
      {
        url: ogImageUrl,
        secureUrl: ogImageUrl,
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Slambook — Shared Pages, PIN-Locked Memories',
      },
    ],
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