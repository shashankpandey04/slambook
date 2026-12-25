import type { Metadata } from 'next';
import { headers } from 'next/headers';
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

export async function generateMetadata(): Promise<Metadata> {
  const hdrs = await headers();
  const host =
    hdrs.get('x-forwarded-host') ??
    hdrs.get('host') ??
    'myslambook.vercel.app';
  const proto = hdrs.get('x-forwarded-proto') ?? 'https';
  const siteUrl = `${proto}://${host}`;
  const ogImageUrl = `${siteUrl}/og-image.png?v=${OG_VERSION}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: 'Slambook - Shared Pages, PIN-Locked Memories',
      template: '%s | Slambook',
    },
    description:
      'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: siteUrl,
      siteName: 'Slambook',
      title: 'Slambook - Shared Pages, PIN-Locked Memories',
      description:
        'Create your own slambook link, collect doodles and notes on a public wall, and keep personal messages locked behind your 4-digit PIN.',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: 'image/png',
          alt: 'Slambook - Shared Pages, PIN-Locked Memories',
        },
      ],
    },
  };
}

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