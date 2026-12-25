'use client';

import {
  Key,
  LockOpen,
  ShareNetwork,
} from '@phosphor-icons/react';

const STEPS = [
  {
    number: '01',
    title: 'Mint your link & PIN',
    description:
      'Pick a book title, claim your custom slug at /b/your-name, and set a 4-digit PIN. Supabase hashes it inside Postgres before saving.',
    icon: Key,
    accent: 'text-[#F05A3E] bg-rose-100/80 border-rose-200',
    note: 'slambook.shashankpandey04.me/b/aarav-26',
  },
  {
    number: '02',
    title: 'Pass it around',
    description:
      'Drop the link in your group chat. Friends pick a pastel sheet, add a sticker, doodle their signature, and write a memory or confession.',
    icon: ShareNetwork,
    accent: 'text-amber-700 bg-amber-100/80 border-amber-200',
    note: 'No sign-up needed for friends',
  },
  {
    number: '03',
    title: 'Unlock when you want',
    description:
      'Everyone sees the public wall with doodles and stickers. Enter your 4-digit PIN once to read all messages—it stays unlocked across reloads.',
    icon: LockOpen,
    accent: 'text-emerald-700 bg-emerald-100/80 border-emerald-200',
    note: 'Lock again anytime with one tap',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="max-w-5xl mx-auto px-4 py-14 md:py-20">
      <div className="paper-ruled notebook-shadow rounded-3xl border border-stone-200/90 p-6 sm:p-10 md:p-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F05A3E] mb-2">
              How it works
            </p>
            <h2 className="font-hand text-5xl font-bold text-stone-800 leading-none">
              Three steps to a full book
            </h2>
          </div>
          <p className="text-sm text-stone-500 max-w-xs">
            Built to feel like passing a notebook to the last bench—without anyone
            peeking at the secret pages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shadow-xs ${step.accent}`}
                  >
                    <Icon size={22} weight="duotone" />
                  </span>
                  <span className="font-hand text-4xl font-bold text-stone-300 select-none">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-hand text-3xl font-bold text-stone-800 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed mb-4 flex-1">
                  {step.description}
                </p>

                <div className="font-mono text-[11px] text-stone-500 bg-white/90 border border-stone-200 rounded-xl px-3 py-2 truncate">
                  {step.note}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}