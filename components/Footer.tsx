'use client';

import Link from 'next/link';
import { BookOpenText, Heart } from '@phosphor-icons/react';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200/80 bg-[#FAF8F5]/90 mt-8">
      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-7 h-7 rounded-lg bg-[#F05A3E] text-white flex items-center justify-center -rotate-3 group-hover:rotate-0 transition">
            <BookOpenText size={16} weight="duotone" />
          </span>
          <span className="font-hand text-2xl font-bold text-stone-700">
            Slambook
          </span>
        </Link>

        <p className="flex items-center gap-1.5">
          <span>Made with</span>
          <Heart size={13} weight="fill" className="text-[#F05A3E]" />
          <span>by Shashank · slambook.shashankpandey04.me</span>
        </p>

        <div className="flex items-center gap-4 font-medium">
          <a href="#features" className="hover:text-[#F05A3E] transition">
            Inside
          </a>
          <a href="#how-it-works" className="hover:text-[#F05A3E] transition">
            How it works
          </a>
          <a href="#create" className="hover:text-[#F05A3E] transition">
            Create
          </a>
        </div>
      </div>
    </footer>
  );
}