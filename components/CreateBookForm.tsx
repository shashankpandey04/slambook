'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { registerPasskeyWithServer } from '@/lib/passkey-reset';
import {
  ArrowRight,
  CheckCircle,
  Fingerprint,
  Key,
  LinkSimple,
  LockKey,
  Notebook,
  WarningCircle,
} from '@phosphor-icons/react';

export default function CreateBookForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [pin, setPin] = useState('');
  const [enablePasskey, setEnablePasskey] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSlugChange = (value: string) => {
    const cleaned = value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');
    setSlug(cleaned);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: rpcError } = await supabase.rpc('create_book', {
      p_title: title.trim(),
      p_slug: slug.replace(/^-|-$/g, ''),
      p_pin: pin,
    });

    if (rpcError || !data) {
      setLoading(false);
      setError(rpcError?.message || 'Could not create your slambook. Try again.');
      return;
    }

    if (enablePasskey && typeof window !== 'undefined' && window.PublicKeyCredential) {
      try {
        await registerPasskeyWithServer(data.slug, title.trim());
      } catch (passkeyErr) {
        console.warn('Passkey setup skipped:', passkeyErr);
      }
    }

    setLoading(false);
    router.push(`/b/${data.slug}`);
  };

  const cleanSlug = slug.replace(/^-|-$/g, '');
  const slugPreview = cleanSlug || 'your-name-26';
  const titlePreview = title.trim() || 'My Slambook 2026';
  const canSubmit =
    !loading &&
    title.trim().length > 0 &&
    pin.length === 4 &&
    cleanSlug.length >= 3;

  return (
    <section
      id="create"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-18"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Minimalist Form */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F05A3E] mb-2">
              Start a new book
            </p>
            <h2 className="font-hand text-5xl sm:text-6xl font-bold text-stone-800 leading-none">
              Claim your slambook link
            </h2>
            <p className="text-sm sm:text-base text-stone-500 mt-2 max-w-lg">
              Pick a cover title, claim your short URL, and set a 4-digit PIN. We
              only store the PIN&apos;s hash in Postgres.
            </p>
          </div>

          <form onSubmit={handleCreate} className="space-y-5 max-w-xl">
            {/* Title */}
            <div>
              <label
                htmlFor="book-title"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5"
              >
                <Notebook size={15} weight="duotone" className="text-[#F05A3E]" />
                Cover title
              </label>
              <input
                id="book-title"
                type="text"
                required
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Farewell 2026 · CSE Batch"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-base font-medium text-stone-800 placeholder:text-stone-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50 transition"
              />
            </div>

            {/* Slug + PIN side by side on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-7">
                <label
                  htmlFor="book-slug"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5"
                >
                  <LinkSimple size={15} weight="duotone" className="text-[#F05A3E]" />
                  Custom link
                </label>
                <div className="flex items-center rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden focus-within:ring-2 focus-within:ring-rose-200 focus-within:border-[#F05A3E]/50 transition">
                  <span className="bg-stone-100/80 px-3.5 py-3 text-xs font-mono text-stone-500 border-r border-stone-200 shrink-0">
                    /b/
                  </span>
                  <input
                    id="book-slug"
                    type="text"
                    required
                    minLength={3}
                    maxLength={40}
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="your-name-26"
                    className="w-full px-3 py-3 text-sm font-mono text-stone-800 bg-transparent placeholder:text-stone-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="book-pin"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5"
                >
                  <Key size={15} weight="duotone" className="text-[#F05A3E]" />
                  4-digit PIN
                </label>
                <input
                  id="book-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.45em] text-stone-800 placeholder:text-stone-300 shadow-xs focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50 transition"
                />
              </div>
            </div>

            {/* Passkey Toggle Card */}
            <label
              className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition ${
                enablePasskey
                  ? 'bg-emerald-50/60 border-emerald-200/90'
                  : 'bg-white/80 border-stone-200 hover:bg-white'
              }`}
            >
              <input
                type="checkbox"
                checked={enablePasskey}
                onChange={(e) => setEnablePasskey(e.target.checked)}
                className="mt-0.5 accent-[#F05A3E] w-4 h-4 shrink-0"
              />
              <div className="space-y-0.5">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-stone-800">
                  <Fingerprint
                    size={18}
                    weight="duotone"
                    className={enablePasskey ? 'text-emerald-600' : 'text-stone-400'}
                  />
                  Add a device passkey (recommended)
                </span>
                <span className="block text-xs text-stone-500">
                  Unlock or reset a forgotten PIN with Face ID, Touch ID, or your
                  device lock.
                </span>
              </div>
            </label>

            {error && (
              <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-600">
                <WarningCircle size={16} weight="fill" className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#F05A3E] hover:bg-[#dc4c31] active:translate-y-0.5 text-white font-semibold px-8 py-3.5 rounded-2xl shadow-[0_3px_0_#c23e26] active:shadow-none transition-all disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {loading ? 'Binding your book...' : 'Create slambook link'}
              {!loading && <ArrowRight size={18} weight="bold" />}
            </button>
          </form>
        </div>

        {/* Right: Live Book Cover Preview */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-sm">
            {/* Soft depth sheet behind */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-rose-100/70 border border-rose-200/80 rotate-2"
            />

            {/* Binding rings */}
            <div className="hidden sm:flex flex-col justify-between py-8 absolute -left-3 top-0 bottom-0 z-20 pointer-events-none">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="w-5 h-3 rounded-full border-2 border-stone-400 bg-[#FAF8F5] shadow-xs"
                />
              ))}
            </div>

            <div className="relative z-10 paper-ruled paper-margin notebook-shadow rounded-3xl border border-stone-200/90 p-6 pl-12 flex flex-col justify-between min-h-[300px] -rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-stone-400">
                <span>Live Preview</span>
                <span className="font-mono normal-case tracking-normal text-stone-500">
                  /b/{slugPreview}
                </span>
              </div>

              <div className="py-6 space-y-2">
                <h3 className="font-hand text-5xl font-bold text-stone-800 leading-[0.95] break-words">
                  {titlePreview}
                </h3>
                <p className="text-xs font-mono text-stone-500 truncate">
                  slambook.shashankpandey04.me/b/{slugPreview}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-200/80">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                  <LockKey
                    size={15}
                    weight="duotone"
                    className={pin.length === 4 ? 'text-emerald-600' : 'text-stone-400'}
                  />
                  {pin.length === 4 ? 'PIN set' : 'Needs 4-digit PIN'}
                </span>

                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    enablePasskey ? 'text-emerald-700' : 'text-stone-400'
                  }`}
                >
                  <CheckCircle
                    size={14}
                    weight={enablePasskey ? 'fill' : 'regular'}
                  />
                  {enablePasskey ? 'Passkey on' : 'PIN only'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}