'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { resetPinWithPasskey, unlockWithPasskey } from '@/lib/passkey-reset';
import DoodlePad from '@/components/DoodlePad';
import EntryCard, { type FullEntry, type PublicEntry } from '@/components/EntryCard';
import ForestTree from '@/components/ForestTree';
import {
  ArrowLeft,
  Check,
  Copy,
  Fingerprint,
  Key,
  Lock,
  LockOpen,
  PaperPlaneTilt,
  PencilSimpleLine,
  Sparkle,
  SquaresFour,
  TreeEvergreen,
  WarningCircle,
  X,
} from '@phosphor-icons/react';

const PASTEL_COLORS = [
  { label: 'Blush', value: 'bg-pink-100/90 border-pink-300/80' },
  { label: 'Matcha', value: 'bg-emerald-100/90 border-emerald-300/80' },
  { label: 'Lavender', value: 'bg-purple-100/90 border-purple-300/80' },
  { label: 'Butter', value: 'bg-amber-100/90 border-amber-300/80' },
  { label: 'Sky', value: 'bg-sky-100/90 border-sky-300/80' },
];

const STICKERS = ['✨', '🎀', '🧸', '🍓', '☁️', '🎧', '🌻', '🦋'];

export default function BookClient({ slug }: { slug: string }) {
  const storageKey = `slambook_token_${slug}`;

  const [book, setBook] = useState<{ id: string; title: string } | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  const [publicEntries, setPublicEntries] = useState<PublicEntry[]>([]);
  const [unlockedEntries, setUnlockedEntries] = useState<FullEntry[] | null>(null);

  const [viewMode, setViewMode] = useState<'forest' | 'grid'>('forest');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'unlock' | 'reset'>('unlock');

  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [passkeyUnlocking, setPasskeyUnlocking] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [resetting, setResetting] = useState(false);
  const [resetStatus, setResetStatus] = useState('');

  const [form, setForm] = useState({
    name: '',
    nickname: '',
    birthday: '',
    fav_song: '',
    core_memory: '',
    crush_or_secret: '',
    theme_color: PASTEL_COLORS[0].value,
    sticker: STICKERS[0],
  });
  const [doodleBlob, setDoodleBlob] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const refreshWall = useCallback(async () => {
    if (!slug) return;
    const { data } = await supabase.rpc('get_public_entries', { p_slug: slug });
    if (data) setPublicEntries(data as PublicEntry[]);

    const savedToken = localStorage.getItem(storageKey);
    if (savedToken) {
      const { data: full } = await supabase.rpc('get_entries_with_token', {
        p_slug: slug,
        p_token: savedToken,
      });
      if (full) {
        setUnlockedEntries(full as FullEntry[]);
      } else {
        localStorage.removeItem(storageKey);
      }
    }
  }, [slug, storageKey]);

  useEffect(() => {
    if (!slug) return;
    supabase.rpc('get_book_public', { p_slug: slug }).then(({ data, error }) => {
      if (error || !data) setNotFound(true);
      else setBook(data);
    });
    refreshWall();
  }, [slug, refreshWall]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setSubmitting(true);
    setSubmitError('');

    let doodle_url: string | null = null;
    if (doodleBlob) {
      if (doodleBlob.size >= 2 * 1024 * 1024) {
        setSubmitting(false);
        setSubmitError('Doodle image is too large. Clear it and draw a simpler one.');
        return;
      }
      const fileName = `${slug}-${Date.now()}-${Math.random().toString(36).slice(2)}.png`;
      const { error: upErr } = await supabase.storage
        .from('doodles')
        .upload(fileName, doodleBlob, { contentType: 'image/png' });
      if (!upErr) {
        doodle_url = supabase.storage.from('doodles').getPublicUrl(fileName).data.publicUrl;
      }
    }

    const { error } = await supabase
      .from('entries')
      .insert([{ ...form, book_id: book.id, doodle_url }]);
    setSubmitting(false);

    if (error) {
      console.error('Supabase insert error:', error);
      setSubmitError(error.message || 'Could not save your page. Please try again.');
      return;
    }

    setSubmitted(true);
    setDoodleBlob(null);
    setForm({
      name: '',
      nickname: '',
      birthday: '',
      fav_song: '',
      core_memory: '',
      crush_or_secret: '',
      theme_color: PASTEL_COLORS[0].value,
      sticker: STICKERS[0],
    });
    refreshWall();
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    setPinError('');

    const { data, error } = await supabase.rpc('unlock_book', {
      p_slug: slug,
      p_pin: pin,
    });
    setUnlocking(false);

    if (error || !data) {
      setPinError(error?.message || 'Wrong 4-digit PIN.');
      return;
    }

    localStorage.setItem(storageKey, data.token);
    setUnlockedEntries(data.entries as FullEntry[]);
    setPin('');
    setAuthModalOpen(false);
  };

  const handlePasskeyUnlock = async () => {
    setPasskeyUnlocking(true);
    setPinError('');

    try {
      const token = await unlockWithPasskey(slug);
      localStorage.setItem(storageKey, token);

      const { data: full } = await supabase.rpc('get_entries_with_token', {
        p_slug: slug,
        p_token: token,
      });
      if (full) {
        setUnlockedEntries(full as FullEntry[]);
      }
      setAuthModalOpen(false);
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Passkey unlock cancelled.');
    } finally {
      setPasskeyUnlocking(false);
    }
  };

  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetting(true);
    setResetStatus('');
    setPinError('');

    try {
      await resetPinWithPasskey(slug, newPin);
      localStorage.removeItem(storageKey);
      setUnlockedEntries(null);
      setNewPin('');
      setResetStatus('PIN updated! Old sessions were locked—unlock with your new PIN.');
      setAuthMode('unlock');
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Could not reset PIN.');
    } finally {
      setResetting(false);
    }
  };

  const handleLock = async () => {
    const savedToken = localStorage.getItem(storageKey);
    if (savedToken) {
      await supabase.rpc('lock_book_session', { p_slug: slug, p_token: savedToken });
      localStorage.removeItem(storageKey);
    }
    setUnlockedEntries(null);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (notFound) {
    return (
      <main className="max-w-lg mx-auto px-4 py-24 text-center">
        <h1 className="font-hand text-5xl font-bold text-stone-800">
          Slambook not found
        </h1>
        <p className="text-sm text-stone-500 mt-2">
          Double-check the link or create your own on the home page.
        </p>
      </main>
    );
  }

  const cards = unlockedEntries ?? publicEntries;
  const trees: (PublicEntry | FullEntry)[][] = [];
  for (let i = 0; i < cards.length; i += 4) {
    trees.push(cards.slice(i, i + 4));
  }
  if (trees.length === 0) trees.push([]);

  const activeEntry = cards.find((c) => c.id === selectedId) ?? null;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-12">
      <section className="space-y-5">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-rose-200/80 text-[11px] font-semibold text-[#F05A3E] shadow-xs">
                <Sparkle size={12} weight="fill" />
                Sign this slambook
              </span>
              <button
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 text-[11px] font-mono bg-white border border-stone-200 px-3 py-1 rounded-full hover:bg-stone-50 transition"
              >
                {copied ? (
                  <Check size={12} weight="bold" className="text-emerald-600" />
                ) : (
                  <Copy size={12} weight="duotone" className="text-stone-500" />
                )}
                {copied ? 'Copied!' : `/b/${slug}`}
              </button>
            </div>
            <h1 className="font-hand text-5xl sm:text-6xl font-bold text-stone-800 leading-none">
              {book ? book.title : 'Loading...'}
            </h1>
          </div>

          <a
            href="#forest"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-full hover:bg-emerald-100 transition"
          >
            <TreeEvergreen size={14} weight="duotone" />
            View forest ({cards.length})
          </a>
        </header>

        <div className="paper-ruled paper-margin notebook-shadow rounded-3xl border border-stone-200/90 p-5 pl-11 sm:p-8 sm:pl-14">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <p className="font-hand text-5xl font-bold text-[#F05A3E]">
                Tucked into the tree!
              </p>
              <p className="text-sm text-stone-500">
                Your name and doodle are live in the forest below. Your memory stays locked behind the owner&apos;s PIN or passkey.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2 rounded-full bg-rose-100 text-[#F05A3E] text-sm font-semibold hover:bg-rose-200/80 transition"
                >
                  Sign another page
                </button>
                <a
                  href="#forest"
                  className="px-5 py-2 rounded-full bg-stone-800 text-white text-sm font-semibold hover:bg-stone-700 transition"
                >
                  See it in the forest
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-6 space-y-4">
                <input
                  required
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                />

                <textarea
                  required
                  rows={4}
                  placeholder="A core memory with me * (PIN or passkey locked)"
                  value={form.core_memory}
                  onChange={(e) => setForm({ ...form, core_memory: e.target.value })}
                  className="w-full rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                />

                <input
                  placeholder="Secret or confession (optional, locked)"
                  value={form.crush_or_secret}
                  onChange={(e) => setForm({ ...form, crush_or_secret: e.target.value })}
                  className="w-full rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                />

                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {PASTEL_COLORS.map((c) => (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => setForm({ ...form, theme_color: c.value })}
                        className={`px-3 py-1 rounded-full text-xs font-medium border-2 transition ${c.value} ${
                          form.theme_color === c.value
                            ? 'ring-2 ring-stone-500 scale-105'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STICKERS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm({ ...form, sticker: s })}
                        className={`text-xl p-1.5 rounded-xl border transition ${
                          form.sticker === s
                            ? 'bg-rose-50 border-rose-300 scale-110'
                            : 'border-transparent hover:bg-stone-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Nickname"
                      value={form.nickname}
                      onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                      className="rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                    />
                    <input
                      placeholder="Birthday"
                      value={form.birthday}
                      onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                      className="rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                    />
                  </div>

                  <input
                    placeholder="Song on repeat"
                    value={form.fav_song}
                    onChange={(e) => setForm({ ...form, fav_song: e.target.value })}
                    className="w-full rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-[#F05A3E]/50"
                  />

                  <DoodlePad onChange={setDoodleBlob} />
                </div>

                <div className="space-y-2.5">
                  {submitError && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-600">
                      <WarningCircle size={15} weight="fill" className="shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !book}
                    className="w-full bg-[#F05A3E] hover:bg-[#dc4c31] text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                  >
                    <PaperPlaneTilt size={18} weight="fill" />
                    {submitting ? 'Tucking it in...' : 'Add to Tree'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </section>

      <section id="forest" className="space-y-5 scroll-mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-stone-200/80">
          <div>
            <h2 className="font-hand text-4xl font-bold text-stone-800 leading-none">
              Signed Forest ({cards.length})
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              {trees.length} {trees.length === 1 ? 'tree' : 'trees'} · 4 notes per tree
              {unlockedEntries ? ' · Owner view unlocked' : ' · Secrets locked'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full bg-white border border-stone-200 p-0.5 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('forest')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  viewMode === 'forest'
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <TreeEvergreen size={14} weight="duotone" />
                Forest
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  viewMode === 'grid'
                    ? 'bg-stone-800 text-white'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <SquaresFour size={14} weight="duotone" />
                Grid
              </button>
            </div>

            {unlockedEntries ? (
              <button
                onClick={handleLock}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 transition"
              >
                <Lock size={14} weight="bold" />
                Lock
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setPinError('');
                    setResetStatus('');
                    setAuthMode('unlock');
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-stone-800 text-white hover:bg-stone-700 transition"
                >
                  <LockOpen size={14} weight="bold" />
                  Unlock notes
                </button>
                <button
                  onClick={() => {
                    setPinError('');
                    setResetStatus('');
                    setAuthMode('reset');
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 transition"
                >
                  <Key size={14} weight="duotone" className="text-[#F05A3E]" />
                  Reset PIN
                </button>
              </>
            )}
          </div>
        </div>

        {resetStatus && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {resetStatus}
          </div>
        )}

        {viewMode === 'forest' ? (
          <div className="rounded-3xl bg-gradient-to-b from-emerald-50/70 via-[#faf8f5] to-amber-50/60 border border-emerald-200/80 p-4 sm:p-6 shadow-xs">
            <div className="flex gap-6 overflow-x-auto pt-4 pb-4 px-2 snap-x snap-mandatory">
              {trees.map((group, idx) => (
                <ForestTree
                  key={idx}
                  treeIndex={idx}
                  entries={group}
                  unlocked={Boolean(unlockedEntries)}
                  onSelect={(entry) => setSelectedId(entry.id)}
                />
              ))}
            </div>
            {cards.length === 0 && (
              <p className="text-center font-hand text-2xl text-stone-500 pb-2">
                No notes tucked yet — sign above to plant the first memory.
              </p>
            )}
          </div>
        ) : cards.length === 0 ? (
          <div className="bg-white/75 rounded-3xl border-2 border-dashed border-stone-200 p-10 text-center">
            <p className="font-hand text-3xl text-stone-500 mb-3">
              No pages signed yet — be the first!
            </p>
            <PencilSimpleLine size={24} className="mx-auto text-stone-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                unlocked={Boolean(unlockedEntries)}
              />
            ))}
          </div>
        )}
      </section>

      {activeEntry && (
        <div
          onClick={() => setSelectedId(null)}
          className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md relative">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close note"
              className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-white border border-stone-200 shadow-sm flex items-center justify-center text-stone-700 hover:bg-stone-100"
            >
              <X size={16} weight="bold" />
            </button>
            <EntryCard entry={activeEntry} unlocked={Boolean(unlockedEntries)} />
          </div>
        </div>
      )}

      {authModalOpen && (
        <div
          onClick={() => setAuthModalOpen(false)}
          className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#fffdf9] rounded-3xl border border-stone-200 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-hand text-3xl font-bold text-stone-800 leading-none">
                  {authMode === 'unlock' ? 'Unlock signed notes' : 'Reset PIN with passkey'}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  {authMode === 'unlock'
                    ? 'Use your 4-digit PIN or device passkey.'
                    : 'Verify your passkey to set a new 4-digit PIN.'}
                </p>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {authMode === 'unlock' ? (
              <div className="space-y-3">
                <form onSubmit={handleUnlock} className="space-y-3">
                  <input
                    type="password"
                    inputMode="numeric"
                    autoFocus
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full text-center tracking-[0.5em] text-xl font-bold rounded-2xl border border-stone-300 bg-white py-3 focus:outline-none focus:ring-2 focus:ring-rose-200"
                  />
                  <button
                    type="submit"
                    disabled={pin.length !== 4 || unlocking}
                    className="w-full py-2.5 bg-stone-800 text-white rounded-2xl text-sm font-semibold hover:bg-stone-700 disabled:opacity-40 transition"
                  >
                    {unlocking ? 'Unlocking...' : 'Unlock with PIN'}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handlePasskeyUnlock}
                  disabled={passkeyUnlocking}
                  className="w-full py-2.5 bg-white border border-stone-300 text-stone-800 rounded-2xl text-sm font-semibold hover:bg-stone-50 disabled:opacity-40 transition inline-flex items-center justify-center gap-2"
                >
                  <Fingerprint size={18} weight="duotone" className="text-[#F05A3E]" />
                  {passkeyUnlocking ? 'Checking passkey...' : 'Unlock with Passkey'}
                </button>

                {pinError && (
                  <p className="text-xs text-red-500 text-center">{pinError}</p>
                )}

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setPinError('');
                      setAuthMode('reset');
                    }}
                    className="text-xs font-semibold text-[#F05A3E] hover:underline"
                  >
                    Forgot PIN? Reset with passkey
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetPin} className="space-y-3">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="New 4-digit PIN"
                  className="w-full text-center tracking-[0.45em] text-lg font-bold rounded-2xl border border-stone-300 bg-white py-3 focus:outline-none focus:ring-2 focus:ring-rose-200"
                />

                {pinError && (
                  <p className="text-xs text-red-500 text-center">{pinError}</p>
                )}

                <button
                  type="submit"
                  disabled={newPin.length !== 4 || resetting}
                  className="w-full py-2.5 bg-[#F05A3E] text-white rounded-2xl text-sm font-semibold hover:bg-[#dc4c31] disabled:opacity-40 transition inline-flex items-center justify-center gap-2"
                >
                  <Fingerprint size={18} weight="duotone" />
                  {resetting ? 'Verifying passkey...' : 'Verify Passkey & Reset PIN'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPinError('');
                    setAuthMode('unlock');
                  }}
                  className="w-full text-xs font-semibold text-stone-500 hover:text-stone-800 inline-flex items-center justify-center gap-1 pt-1"
                >
                  <ArrowLeft size={13} weight="bold" />
                  Back to PIN / Passkey unlock
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}