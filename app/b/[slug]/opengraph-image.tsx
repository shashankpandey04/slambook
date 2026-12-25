import { ImageResponse } from 'next/og';
import { createClient } from '@supabase/supabase-js';

export const alt = 'Digital Slambook preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

type BookMeta = {
  id: string;
  title: string;
  slug: string;
};

async function getBookPreviewData(rawSlug: string) {
  const slug = rawSlug.trim().toLowerCase();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    return { title: slug || 'Digital Slambook', slug, noteCount: 0, treeCount: 1 };
  }

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: book } = await admin
    .from('books')
    .select('id, title, slug')
    .ilike('slug', slug)
    .maybeSingle<BookMeta>();

  if (!book) {
    return { title: slug || 'Digital Slambook', slug, noteCount: 0, treeCount: 1 };
  }

  const { count } = await admin
    .from('entries')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', book.id);

  const noteCount = count ?? 0;
  const treeCount = Math.max(1, Math.ceil(noteCount / 4));

  return {
    title: book.title,
    slug: book.slug,
    noteCount,
    treeCount,
  };
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { title, noteCount, treeCount } = await getBookPreviewData(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background:
            'linear-gradient(160deg, #ecfdf5 0%, #faf8f5 52%, #fff7ed 100%)',
          border: '12px solid #fffdf9',
          position: 'relative',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Top badge + URL */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#fffdf9',
              border: '2px solid #fecdd3',
              color: '#F05A3E',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            <span>✨ Digital Slambook</span>
          </div>

          <div
            style={{
              fontSize: '22px',
              color: '#78716c',
              backgroundColor: 'rgba(255,253,249,0.85)',
              padding: '10px 20px',
              borderRadius: '999px',
              border: '1px solid #e7e5e4',
            }}
          >
            slambook.shashankpandey04.me/b/{slug}
          </div>
        </div>

        {/* Center title + pastel note accents */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '860px' }}>
          <div
            style={{
              fontSize: '78px',
              fontWeight: 800,
              color: '#292524',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: '28px', color: '#57534e' }}>
            Tuck a memory, sticker &amp; doodle into the grove.
          </div>
        </div>

        {/* Footer stats */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '14px' }}>
            <div
              style={{
                backgroundColor: '#fce7f3',
                border: '2px solid #f9a8d4',
                color: '#831843',
                padding: '10px 22px',
                borderRadius: '18px',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              {noteCount} {noteCount === 1 ? 'note' : 'notes'}
            </div>
            <div
              style={{
                backgroundColor: '#d1fae5',
                border: '2px solid #6ee7b7',
                color: '#065f46',
                padding: '10px 22px',
                borderRadius: '18px',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              {treeCount} {treeCount === 1 ? 'tree' : 'trees'}
            </div>
          </div>

          <div style={{ fontSize: '24px', color: '#44403c', fontWeight: 600 }}>
            Sign a page →
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}