'use client';

import {
  ClockClockwise,
  Key,
  PaintBrushBroad,
  UsersThree,
} from '@phosphor-icons/react';

const FEATURES = [
  {
    title: 'Public wall, private ink',
    description:
      'Everyone sees who signed, their sticker, birthday, jam, and doodle. Core memories and confessions stay hidden in Postgres until unlocked.',
    icon: UsersThree,
    cardTone: 'bg-pink-100/90 border-pink-300/80',
    badgeTone: 'bg-white text-rose-500',
    tag: 'Tab 01',
    tilt: '-rotate-1',
  },
  {
    title: 'Owner-set 4-digit PIN',
    description:
      'No hardcoded codes or admin dashboards. Every creator mints their own slug and hashes a 4-digit PIN directly inside Supabase.',
    icon: Key,
    cardTone: 'bg-amber-100/90 border-amber-300/80',
    badgeTone: 'bg-white text-amber-700',
    tag: 'Tab 02',
    tilt: 'rotate-1',
  },
  {
    title: 'Stays unlocked on reload',
    description:
      'Unlock once and keep reading across refreshes via a SHA-256 hashed session token in book_sessions—never a raw PIN in localStorage.',
    icon: ClockClockwise,
    cardTone: 'bg-emerald-100/90 border-emerald-300/80',
    badgeTone: 'bg-white text-emerald-700',
    tag: 'Tab 03',
    tilt: '-rotate-1',
  },
  {
    title: 'Canvas doodles & stickers',
    description:
      'Friends draw signatures on touch or mouse, export PNGs straight to the doodles bucket, and pick pastel sheets with Caveat handwriting.',
    icon: PaintBrushBroad,
    cardTone: 'bg-sky-100/90 border-sky-300/80',
    badgeTone: 'bg-white text-sky-700',
    tag: 'Tab 04',
    tilt: 'rotate-1',
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="max-w-5xl mx-auto px-4 py-14 md:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F05A3E] mb-2">
            Inside the book
          </p>
          <h2 className="font-hand text-5xl font-bold text-stone-800 leading-none">
            Built like a keepsake, wired for privacy
          </h2>
        </div>
        <p className="text-sm text-stone-500 max-w-sm">
          Publishable key only, zero backend secrets, and every card feels like a
          torn-out page.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className={`washi-tape rounded-3xl border-2 p-6 shadow-xs transition duration-200 hover:-translate-y-1 hover:rotate-0 ${item.cardTone} ${item.tilt}`}
            >
              <div className="flex items-center justify-between mb-5">
                <span
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs ${item.badgeTone}`}
                >
                  <Icon size={20} weight="duotone" />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  {item.tag}
                </span>
              </div>

              <h3 className="font-hand text-3xl font-bold text-stone-800 leading-tight mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {item.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}