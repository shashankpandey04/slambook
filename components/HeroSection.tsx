'use client';

import {
  ArrowRight,
  Heart,
  Lock,
  PencilSimpleLine,
} from '@phosphor-icons/react';

export default function HeroSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 md:pt-14 md:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F05A3E]">
            Your school slambook, online
          </p>

          <h1 className="font-hand text-6xl sm:text-7xl xl:text-[5.25rem] font-bold text-stone-800 leading-[0.94] tracking-tight">
            Collect doodles,
            <br />
            <span className="text-[#F05A3E]">lock the secrets.</span>
          </h1>

          <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-lg">
            Claim your link on{' '}
            <span className="font-mono text-sm bg-white/90 px-1.5 py-0.5 rounded-md border border-stone-200 text-stone-700">
              slambook.shashankpandey04.me
            </span>
            . Friends sign and doodle on a public wall, while their messages stay
            locked behind your 4-digit PIN.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#create"
              className="inline-flex items-center justify-center gap-2 bg-[#F05A3E] hover:bg-[#dc4c31] active:translate-y-0.5 text-white font-semibold px-6 py-3.5 rounded-2xl shadow-[0_3px_0_#c23e26] active:shadow-none transition-all"
            >
              Start your slambook
              <ArrowRight size={18} weight="bold" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-stone-700 font-semibold px-5 py-3.5 rounded-2xl border border-stone-200 transition"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-lg">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -inset-2 translate-x-3 translate-y-3 rounded-3xl bg-amber-100/70 border border-amber-200/80 -rotate-3"
            />

            <div className="hidden sm:flex flex-col justify-between py-6 absolute -left-3.5 top-0 bottom-0 z-20 pointer-events-none">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="w-6 h-3 rounded-full border-2 border-stone-400 bg-[#FAF8F5] shadow-xs"
                />
              ))}
            </div>

            <div className="relative z-10 paper-ruled paper-margin notebook-shadow rounded-3xl border border-stone-200/90 p-6 sm:p-7 pl-12 sm:pl-14 rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-widest font-semibold text-stone-400">
                    Page 04 · Class of 2026
                  </p>
                  <h2 className="font-hand text-4xl sm:text-5xl font-bold text-stone-800 leading-tight">
                    Riya Sharma
                  </h2>
                  <p className="text-xs text-stone-500">aka &ldquo;Canteen Queen&rdquo;</p>
                </div>
                <span className="text-3xl select-none -rotate-6">🍓</span>
              </div>

              <div className="space-y-3 text-sm pt-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0">
                    B-day:
                  </span>
                  <span className="font-hand text-2xl text-stone-700 leading-none">
                    14 November
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0">
                    Jam:
                  </span>
                  <span className="font-hand text-2xl text-stone-700 leading-none">
                    Rakh Lo Tum Chupake
                  </span>
                </div>
              </div>

              <div className="washi-tape mt-6 bg-white rounded-xl border border-stone-200 p-3 shadow-xs -rotate-1">
                <div className="h-24 rounded-lg bg-stone-50 border border-dashed border-stone-200 flex items-center justify-center gap-2 text-stone-400">
                  <PencilSimpleLine size={20} weight="duotone" className="text-[#F05A3E]" />
                  <span className="font-hand text-2xl text-stone-500">
                    signed with love ~ Riya
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 bg-stone-100/90 border border-stone-200 rounded-xl px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                  <Lock size={15} weight="duotone" className="text-[#F05A3E]" />
                  <span>Memory &amp; secret locked with PIN</span>
                </div>
                <Heart size={15} weight="fill" className="text-rose-400 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}