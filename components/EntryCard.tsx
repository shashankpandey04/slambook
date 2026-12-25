'use client';

import { Lock } from '@phosphor-icons/react';

export type PublicEntry = {
  id: string;
  name: string;
  nickname: string | null;
  birthday: string | null;
  fav_song: string | null;
  theme_color: string;
  sticker: string;
  doodle_url: string | null;
  created_at: string;
};

export type FullEntry = PublicEntry & {
  core_memory: string;
  crush_or_secret: string | null;
};

type Props = {
  entry: PublicEntry | FullEntry;
  unlocked: boolean;
};

export default function EntryCard({ entry, unlocked }: Props) {
  const full = unlocked ? (entry as FullEntry) : null;

  return (
    <article
      className={`washi-tape rounded-3xl p-6 border-2 shadow-xs relative transition duration-200 hover:-translate-y-0.5 ${entry.theme_color}`}
    >
      <span className="text-3xl absolute top-4 right-4 select-none">
        {entry.sticker}
      </span>

      <h3 className="font-hand text-3xl font-bold text-stone-800 pr-10 leading-tight">
        {entry.name}
      </h3>
      {entry.nickname && (
        <p className="text-xs font-medium text-stone-500 mt-0.5">
          aka &ldquo;{entry.nickname}&rdquo;
        </p>
      )}

      {entry.doodle_url && (
        <div className="mt-4 bg-white/85 rounded-xl border border-stone-200/80 p-1.5 shadow-xs -rotate-1">
          <img
            src={entry.doodle_url}
            alt={`${entry.name}'s doodle`}
            className="w-full h-28 object-contain"
          />
        </div>
      )}

      {(entry.birthday || entry.fav_song) && (
        <div className="space-y-1 text-xs mt-4 text-stone-700">
          {entry.birthday && (
            <p>
              <span className="font-semibold">Birthday:</span> {entry.birthday}
            </p>
          )}
          {entry.fav_song && (
            <p>
              <span className="font-semibold">Song:</span> {entry.fav_song}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-black/10">
        {full ? (
          <div className="space-y-2">
            <p className="bg-white/75 rounded-xl p-3 font-hand text-xl text-stone-800 leading-snug">
              &ldquo;{full.core_memory}&rdquo;
            </p>
            {full.crush_or_secret && (
              <p className="bg-white/60 rounded-lg px-2.5 py-1.5 text-xs text-stone-700">
                <span className="font-semibold">Secret:</span> {full.crush_or_secret}
              </p>
            )}
          </div>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-stone-500 bg-white/55 rounded-xl px-3 py-2">
            <Lock size={14} weight="duotone" className="text-[#F05A3E] shrink-0" />
            <span>Message locked - enter owner PIN</span>
          </p>
        )}
      </div>
    </article>
  );
}