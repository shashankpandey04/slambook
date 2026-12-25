'use client';

import { motion } from 'motion/react';
import { Leaf, Lock, LockOpen } from '@phosphor-icons/react';
import type { FullEntry, PublicEntry } from '@/components/EntryCard';

type Props = {
  entries: (PublicEntry | FullEntry)[];
  treeIndex: number;
  unlocked: boolean;
  onSelect: (entry: PublicEntry | FullEntry) => void;
};

// Anchored around branch tips: [cardClasses, stemX1, stemY1, stemX2, stemY2]
const NOTE_SLOTS: ReadonlyArray<{
  pos: string;
  stem: [number, number, number, number];
  tilt: number;
}> = [
  { pos: 'top-3 left-1', stem: [118, 128, 76, 86], tilt: -5 },
  { pos: 'top-1 right-1', stem: [202, 120, 244, 76], tilt: 5 },
  { pos: 'top-32 left-0', stem: [122, 162, 72, 174], tilt: 3 },
  { pos: 'top-32 right-0', stem: [198, 158, 248, 170], tilt: -4 },
];

const CANOPY_PALETTES = [
  { back: '#2f6f4e', mid: '#4d9364', front: '#74b87c', highlight: '#a7d79b', tag: 'Oak' },
  { back: '#356b58', mid: '#569478', front: '#7ec099', highlight: '#b5dfc0', tag: 'Mango' },
  { back: '#476b45', mid: '#6b945c', front: '#96bd74', highlight: '#c7dea2', tag: 'Banyan' },
];

export default function ForestTree({
  entries,
  treeIndex,
  unlocked,
  onSelect,
}: Props) {
  const palette = CANOPY_PALETTES[treeIndex % CANOPY_PALETTES.length];
  const count = Math.min(entries.length, 4);
  const growthScale = 0.72 + count * 0.07; // grows subtly as 0 -> 4 notes fill up
  const gradId = `bark-grad-${treeIndex}`;
  const swayDuration = 6.5 + (treeIndex % 3) * 1.1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay: treeIndex * 0.06 }}
      className="relative w-80 shrink-0 snap-center flex flex-col items-center pt-2 pb-3 select-none"
    >
      <div className="relative w-full h-80">
        {/* Realistic SVG Trunk, Forked Branches & Layered Foliage */}
        <svg
          viewBox="0 0 320 330"
          className="w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4a2e1b" />
              <stop offset="38%" stopColor="#754c2e" />
              <stop offset="72%" stopColor="#5c3a22" />
              <stop offset="100%" stopColor="#3b2313" />
            </linearGradient>
          </defs>

          {/* Soft ground shadow */}
          <ellipse cx="160" cy="316" rx="92" ry="11" fill="#3f6248" opacity="0.22" />

          {/* Tapered Trunk + Root Buttresses + Forked Boughs */}
          <path
            d="M118 315 C132 308, 141 296, 145 268 L149 182 C130 165, 102 152, 74 148 L77 139 C107 142, 134 151, 150 164 L147 116 C126 101, 104 92, 84 89 L88 80 C112 83, 134 92, 152 104 L160 76 L168 106 C188 94, 212 84, 236 81 L239 90 C216 94, 193 105, 174 122 L173 166 C195 151, 222 142, 248 140 L250 149 C222 153, 194 166, 174 185 L175 268 C179 296, 189 308, 204 315 Z"
            fill={`url(#${gradId})`}
          />

          {/* Bark ridges */}
          <path
            d="M155 298 C157 265, 156 225, 158 185 M166 302 C166 268, 168 232, 167 195"
            stroke="#2c1a0e"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.45"
          />

          {/* Swaying Organic Canopy */}
          <motion.g
            style={{ transformOrigin: '160px 180px' }}
            animate={{ rotate: [-1.1, 1.3, -1.1] }}
            transition={{ duration: swayDuration, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform={`translate(160 120) scale(${growthScale}) translate(-160 -120)`}>
              {/* Back shadow leaves */}
              <path
                d="M62 150 C36 122, 54 74, 94 68 C108 32, 156 18, 194 40 C234 24, 278 54, 274 96 C298 118, 286 164, 248 172 C214 192, 108 192, 62 150 Z"
                fill={palette.back}
              />
              {/* Mid foliage */}
              <path
                d="M74 142 C58 108, 86 68, 122 66 C140 38, 186 36, 212 60 C248 56, 272 90, 256 128 C264 156, 224 176, 184 166 C148 178, 96 172, 74 142 Z"
                fill={palette.mid}
              />
              {/* Front sunlit clusters */}
              <circle cx="116" cy="96" r="34" fill={palette.front} opacity="0.92" />
              <circle cx="204" cy="94" r="36" fill={palette.front} opacity="0.92" />
              <circle cx="160" cy="70" r="42" fill={palette.highlight} opacity="0.72" />
              <circle cx="158" cy="128" r="38" fill={palette.front} opacity="0.82" />
            </g>
          </motion.g>

          {/* Twine / branch stems holding the 4 notes */}
          {entries.slice(0, 4).map((entry, idx) => {
            const [x1, y1, x2, y2] = NOTE_SLOTS[idx].stem;
            return (
              <line
                key={`stem-${entry.id}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#8c6d4f"
                strokeWidth="1.75"
                strokeDasharray="3 2"
              />
            );
          })}
        </svg>

        {/* Tucked Slambook Notes (up to 4 per tree) */}
        {entries.slice(0, 4).map((entry, idx) => {
          const slot = NOTE_SLOTS[idx];
          return (
            <motion.button
              key={entry.id}
              type="button"
              onClick={() => onSelect(entry)}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, rotate: slot.tilt }}
              whileHover={{ scale: 1.07, rotate: 0, zIndex: 30 }}
              whileTap={{ scale: 0.97 }}
              className={`absolute z-10 w-32 rounded-2xl border-2 p-2.5 text-left shadow-md cursor-pointer ${slot.pos} ${entry.theme_color}`}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="font-hand text-xl font-bold text-stone-800 leading-none truncate">
                  {entry.name}
                </span>
                <span className="text-base leading-none shrink-0">{entry.sticker}</span>
              </div>

              <div className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-stone-600">
                {unlocked ? (
                  <>
                    <LockOpen size={11} weight="bold" className="text-emerald-700 shrink-0" />
                    <span className="truncate">Read note</span>
                  </>
                ) : (
                  <>
                    <Lock size={11} weight="duotone" className="text-[#F05A3E] shrink-0" />
                    <span className="truncate">Locked</span>
                  </>
                )}
              </div>
            </motion.button>
          );
        })}

        {/* Open leaf slots on the current active tree */}
        {Array.from({ length: 4 - count }).map((_, emptyIdx) => {
          const slot = NOTE_SLOTS[count + emptyIdx];
          return (
            <div
              key={`empty-${count + emptyIdx}`}
              style={{ transform: `rotate(${slot.tilt}deg)` }}
              className={`absolute w-28 h-14 rounded-2xl border-2 border-dashed border-white/65 bg-emerald-950/15 backdrop-blur-[1px] flex items-center justify-center gap-1 ${slot.pos}`}
            >
              <Leaf size={13} weight="duotone" className="text-white/85 shrink-0" />
              <span className="font-hand text-base text-white/90">slot</span>
            </div>
          );
        })}
      </div>

      {/* Wooden / Paper Grove Tag */}
      <div className="-mt-1 bg-[#fffdf9] border border-stone-300 rounded-full px-3.5 py-1 shadow-xs font-mono text-[11px] font-semibold text-stone-700 flex items-center gap-2">
        <span className="text-emerald-700">{palette.tag} #{treeIndex + 1}</span>
        <span className="text-stone-300">•</span>
        <span>{count}/4 notes</span>
      </div>
    </motion.div>
  );
}