'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Sparkle } from '@phosphor-icons/react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto max-w-5xl mx-auto h-15 px-3 sm:px-4 rounded-full bg-[#FAF8F5]/90 backdrop-blur-md border border-rose-200/70 shadow-[0_6px_24px_-12px_rgba(240,90,62,0.25)] flex items-center justify-between gap-3">
        {/* Brand with logo.png */}
        <Link href="/" className="flex items-center gap-2.5 group pl-1">
          <span className="relative w-10 h-10 rounded-2xl bg-white border border-rose-200/80 shadow-xs overflow-hidden flex items-center justify-center -rotate-6 group-hover:rotate-3 group-hover:scale-105 transition-transform duration-200">
            <Image
              src="/logo.png"
              alt="Slambook logo"
              width={40}
              height={40}
              className="object-contain p-0.5"
              priority
            />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-hand text-3xl font-bold text-stone-800 tracking-tight group-hover:text-[#F05A3E] transition-colors">
              Slambook
            </span>
            <span className="hidden sm:block text-[10px] font-semibold tracking-wide text-rose-400 -mt-1">
              tuck a memory
            </span>
          </div>
        </Link>

        <nav className="hidden sm:flex items-center gap-1 bg-white/75 border border-stone-200/70 rounded-full p-1 text-sm font-medium text-stone-600">
          <a
            href="/#features"
            className="px-3.5 py-1.5 rounded-full hover:bg-rose-50 hover:text-[#F05A3E] transition"
          >
            Inside
          </a>
          <a
            href="/#how-it-works"
            className="px-3.5 py-1.5 rounded-full hover:bg-emerald-50 hover:text-emerald-700 transition"
          >
            How it works
          </a>
        </nav>

        <a
          href="/#create"
          className="inline-flex items-center gap-1.5 bg-[#F05A3E] hover:bg-[#dc4c31] active:translate-y-0.5 text-white text-sm font-semibold px-4 sm:px-5 py-2 rounded-full shadow-[0_3px_0_#c23e26] active:shadow-none transition-all"
        >
          <Sparkle size={15} weight="fill" className="text-amber-200" />
          <span>Create yours</span>
        </a>
      </div>
    </header>
  );
}