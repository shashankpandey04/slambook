import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import BookClient from '@/components/BookClient';

async function getCachedBookTitle(cleanSlug: string): Promise<string | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag(`book-meta-${cleanSlug}`);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: book } = await admin
    .from('books')
    .select('title')
    .ilike('slug', cleanSlug)
    .maybeSingle<{ title: string }>();

  return book?.title ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();

  const bookTitle = await getCachedBookTitle(cleanSlug);
  const title = bookTitle ? `${bookTitle} — Digital Slambook` : `${cleanSlug} — Digital Slambook`;

  return {
    title,
    description: 'Sign a page, drop a doodle, and tuck a memory into the forest.',
    openGraph: {
      title,
      description: 'Sign a page, drop a doodle, and tuck a memory into the forest.',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: 'Sign a page, drop a doodle, and tuck a memory into the forest.',
    },
  };
}

async function BookPageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BookClient slug={slug} />;
}

export default function BookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="max-w-6xl mx-auto px-4 py-12">
          <div className="h-12 w-64 rounded-2xl bg-stone-200/70 animate-pulse mb-6" />
          <div className="h-80 rounded-3xl bg-stone-200/50 animate-pulse" />
        </main>
      }
    >
      <BookPageContent params={params} />
    </Suspense>
  );
}