'use client';

import React, { useEffect, useRef, useState } from 'react';
import OutdoorSnow from './OutdoorSnow';
import { ElfId, Lang, UI_TEXT } from '@/lib/translations';

export interface DebateTurn {
  speaker: ElfId;
  giftName: string;
  estimatedPrice: string;
  argument: string;
  jabAt?: string;
}

export type SceneTheme = 'hearth' | 'aurora' | 'royal';

interface CouncilStageProps {
  lang: Lang;
  scene: SceneTheme;
  phase: 'idle' | 'loading' | 'debating' | 'turning' | 'verdict';
  turns: DebateTurn[];
  currentTurnIndex: number;
  winningElf?: ElfId;
  budget?: number;
  winningGift?: string;
  winningPrice?: string;
  verdictRationale?: string;
  onNextTurn: () => void;
  onSkipToSanta: () => void;
  onAskAgain?: () => void;
}

type LayerKey =
  | 'entry'
  | 'turn_barnaby'
  | 'turn_pip'
  | 'turn_ziggy'
  | 'thinking'
  | 'win_barnaby'
  | 'win_pip'
  | 'win_ziggy';

const STAGE_LAYERS: { key: LayerKey; src: string; alt: string; focusClass: string }[] = [
  { key: 'entry', src: '/characters/image_92a906fc.jpg', alt: "Santa's Workshop Entry Stage", focusClass: 'focus-center-alive' },
  { key: 'turn_barnaby', src: '/characters/image_57bfbd83.jpg', alt: 'Barnaby Speaking', focusClass: 'focus-left-alive' },
  { key: 'turn_pip', src: '/characters/image_d84bc248.jpg', alt: 'Pip Speaking', focusClass: 'focus-center-alive' },
  { key: 'turn_ziggy', src: '/characters/image_e6acf456.jpg', alt: 'Ziggy Speaking', focusClass: 'focus-right-alive' },
  { key: 'thinking', src: '/characters/image_4faa121a.jpg', alt: 'Santa Thinking', focusClass: 'focus-center-alive' },
  { key: 'win_barnaby', src: '/characters/image_22b1ddab.jpg', alt: 'Barnaby Winner', focusClass: 'focus-left-alive' },
  { key: 'win_pip', src: '/characters/image_6df8224a.jpg', alt: 'Pip Winner', focusClass: 'focus-center-alive' },
  { key: 'win_ziggy', src: '/characters/image_3adb2920.jpg', alt: 'Ziggy Winner', focusClass: 'focus-right-alive' },
];

const STAGE_SNOW_FLAKES = [
  { left: '4%', delay: '0s', dur: '6.8s', size: '6px', op: 0.85 },
  { left: '11%', delay: '1.4s', dur: '8.2s', size: '4px', op: 0.65 },
  { left: '18%', delay: '0.6s', dur: '7.1s', size: '7px', op: 0.85 },
  { left: '25%', delay: '2.9s', dur: '9.0s', size: '5px', op: 0.7 },
  { left: '33%', delay: '1.1s', dur: '7.5s', size: '6px', op: 0.8 },
  { left: '41%', delay: '3.4s', dur: '8.4s', size: '4px', op: 0.65 },
  { left: '49%', delay: '0.3s', dur: '6.9s', size: '7px', op: 0.85 },
  { left: '57%', delay: '2.1s', dur: '8.8s', size: '5px', op: 0.72 },
  { left: '65%', delay: '0.9s', dur: '7.4s', size: '6px', op: 0.8 },
  { left: '73%', delay: '3.2s', dur: '8.1s', size: '4px', op: 0.68 },
  { left: '81%', delay: '1.6s', dur: '7.2s', size: '7px', op: 0.85 },
  { left: '89%', delay: '2.5s', dur: '8.6s', size: '5px', op: 0.7 },
  { left: '95%', delay: '0.4s', dur: '7.7s', size: '6px', op: 0.78 },
  { left: '15%', delay: '4.1s', dur: '8.0s', size: '5px', op: 0.7 },
  { left: '53%', delay: '4.6s', dur: '7.6s', size: '5px', op: 0.75 },
  { left: '77%', delay: '4.9s', dur: '8.3s', size: '4px', op: 0.65 },
];

const FULL_SCREEN_CONFETTI = [
  { left: '4%', delay: '0s', dur: '3.1s', w: '10px', h: '6px', color: '#facc15' },
  { left: '9%', delay: '0.4s', dur: '3.6s', w: '8px', h: '11px', color: '#f43f5e' },
  { left: '14%', delay: '0.9s', dur: '2.9s', w: '11px', h: '6px', color: '#38bdf8' },
  { left: '19%', delay: '0.2s', dur: '3.4s', w: '7px', h: '10px', color: '#fbbf24' },
  { left: '24%', delay: '1.2s', dur: '3.2s', w: '10px', h: '6px', color: '#a855f7' },
  { left: '29%', delay: '0.6s', dur: '3.8s', w: '9px', h: '7px', color: '#34d399' },
  { left: '34%', delay: '1.5s', dur: '3.0s', w: '8px', h: '11px', color: '#fde047' },
  { left: '39%', delay: '0.3s', dur: '3.5s', w: '11px', h: '6px', color: '#fb7185' },
  { left: '44%', delay: '1.0s', dur: '3.1s', w: '9px', h: '9px', color: '#60a5fa' },
  { left: '49%', delay: '0.7s', dur: '3.7s', w: '10px', h: '6px', color: '#facc15' },
  { left: '54%', delay: '1.3s', dur: '2.9s', w: '8px', h: '10px', color: '#c084fc' },
  { left: '59%', delay: '0.1s', dur: '3.4s', w: '11px', h: '6px', color: '#4ade80' },
  { left: '64%', delay: '1.1s', dur: '3.3s', w: '9px', h: '8px', color: '#fbbf24' },
  { left: '69%', delay: '0.5s', dur: '3.6s', w: '10px', h: '6px', color: '#f43f5e' },
  { left: '74%', delay: '1.4s', dur: '3.0s', w: '8px', h: '11px', color: '#38bdf8' },
  { left: '79%', delay: '0.8s', dur: '3.5s', w: '11px', h: '6px', color: '#fde047' },
  { left: '84%', delay: '0.2s', dur: '3.2s', w: '9px', h: '9px', color: '#e879f9' },
  { left: '89%', delay: '1.2s', dur: '3.7s', w: '10px', h: '6px', color: '#34d399' },
  { left: '94%', delay: '0.6s', dur: '3.1s', w: '8px', h: '10px', color: '#fb923c' },
  { left: '97%', delay: '1.5s', dur: '3.4s', w: '9px', h: '7px', color: '#facc15' },
];

const ENGLISH_ELF_NAMES: Record<ElfId, string> = {
  barnaby: 'Barnaby',
  pip: 'Pip',
  ziggy: 'Ziggy',
};

const ELF_META: Record<
  ElfId,
  {
    badgeStyle: string;
    glowBorder: string;
    emoji: string;
    roleEn: string;
    roleHe: string;
    bubblePosClass: string;
    tailPosClass: string;
  }
> = {
  barnaby: {
    badgeStyle: 'bg-sky-400/25 text-sky-100 border-sky-300/60',
    glowBorder: 'rgba(56, 189, 248, 0.78)',
    emoji: '👓',
    roleEn: 'Practical Elf',
    roleHe: 'השדון הפרקטי',
    bubblePosClass: 'left-4 sm:left-6',
    tailPosClass: 'left-12 sm:left-16',
  },
pip: {
    badgeStyle: 'bg-rose-400/25 text-rose-100 border-rose-300/60',
    glowBorder: 'rgba(251, 113, 133, 0.78)',
    emoji: '🧣',
    roleEn: 'Sentimental Elf',
    roleHe: 'השדון הסנטימנטלי',
    bubblePosClass: 'left-[46%] sm:left-[47%] -translate-x-1/2',
    tailPosClass: 'left-[10%] sm:left-[12%] -translate-x-1/2',
  },
  ziggy: {
    badgeStyle: 'bg-amber-300/25 text-amber-100 border-amber-300/70',
    glowBorder: 'rgba(250, 204, 21, 0.82)',
    emoji: '🎩',
    roleEn: 'Chaotic Elf',
    roleHe: 'השדון הכאוטי',
    bubblePosClass: 'right-4 sm:right-6',
    tailPosClass: 'right-12 sm:right-16',
  },
};

function formatUsdAmount(raw: string): string {
  const match = String(raw || '').match(/[\d]+(?:\.[\d]+)?/);
  if (!match) return '$0';
  const num = Number(match[0]);
  if (!Number.isFinite(num)) return '$0';
  return Number.isInteger(num) ? `$${num}` : `$${num.toFixed(0)}`;
}

function normalizeElfId(candidate?: string): ElfId {
  const val = String(candidate || '').trim().toLowerCase();
  if (val.includes('pip') || val.includes('פיפ')) return 'pip';
  if (val.includes('zig') || val.includes('זיגי')) return 'ziggy';
  return 'barnaby';
}

export default function CouncilStage({
  lang,
  scene,
  phase,
  turns,
  currentTurnIndex,
  winningElf,
  budget,
  winningGift,
  winningPrice,
  verdictRationale,
  onNextTurn,
  onSkipToSanta,
  onAskAgain,
}: CouncilStageProps) {
  const t = UI_TEXT[lang];
  const isEntryScreen = phase === 'idle' || phase === 'loading';
  const isDebating = phase === 'debating';
  const isSantaThinking = phase === 'turning';
  const isSantaRevealed = phase === 'verdict';

  const activeTurn =
    isDebating && turns[currentTurnIndex] ? turns[currentTurnIndex] : null;
  const activeSpeaker: ElfId | null = activeTurn
    ? normalizeElfId(activeTurn.speaker)
    : null;

  const resolvedWinner: ElfId = normalizeElfId(winningElf);
  const winnerEnglishName = ENGLISH_ELF_NAMES[resolvedWinner];
  const winnerTurn = turns.find(
    (item) => normalizeElfId(item.speaker) === resolvedWinner
  );

  const resolvedGiftName =
    (winningGift && winningGift.trim()) ||
    (winnerTurn?.giftName && winnerTurn.giftName.trim()) ||
    '';

  const resolvedPrice = formatUsdAmount(
    (winningPrice && winningPrice.trim()) ||
      winnerTurn?.estimatedPrice ||
      '$0'
  );

  let activeLayer: LayerKey = 'entry';
  if (isDebating) {
    if (activeSpeaker === 'pip' || (!activeSpeaker && currentTurnIndex === 1)) {
      activeLayer = 'turn_pip';
    } else if (activeSpeaker === 'ziggy' || (!activeSpeaker && currentTurnIndex >= 2)) {
      activeLayer = 'turn_ziggy';
    } else {
      activeLayer = 'turn_barnaby';
    }
  } else if (isSantaThinking) {
    activeLayer = 'thinking';
  } else if (isSantaRevealed) {
    activeLayer =
      resolvedWinner === 'barnaby'
        ? 'win_barnaby'
        : resolvedWinner === 'pip'
        ? 'win_pip'
        : 'win_ziggy';
  }

  const [prevLayer, setPrevLayer] = useState<LayerKey>('entry');
  const lastLayerRef = useRef<LayerKey>('entry');

  useEffect(() => {
    if (lastLayerRef.current !== activeLayer) {
      setPrevLayer(lastLayerRef.current);
      lastLayerRef.current = activeLayer;
    }
  }, [activeLayer]);

  const preloadedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || preloadedRef.current) return;
    preloadedRef.current = true;
    for (const layer of STAGE_LAYERS) {
      const img = new Image();
      img.src = layer.src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    }
  }, []);

  const sceneOverlay =
    scene === 'aurora'
      ? 'bg-gradient-to-b from-emerald-950/30 via-cyan-950/10 to-[#090605]/55'
      : scene === 'royal'
      ? 'bg-gradient-to-b from-amber-950/25 via-purple-950/15 to-[#090605]/55'
      : 'bg-gradient-to-b from-amber-950/10 via-transparent to-[#090605]/45';

  const thinkingLabel =
    lang === 'he'
      ? `Santa חושב על ההצעה של ${winnerEnglishName}...`
      : `Santa is weighing ${winnerEnglishName}'s pitch...`;

  const formattedPrice = activeTurn ? formatUsdAmount(activeTurn.estimatedPrice) : '$0';
  const priceLine = activeTurn
    ? lang === 'he'
      ? `מחיר משוער: ${formattedPrice}`
      : `Est. Price: ${formattedPrice}`
    : '';

  const budgetComparisonText =
    typeof budget === 'number' && budget > 0
      ? lang === 'he'
        ? `${resolvedPrice} מתוך תקציב $${budget}`
        : `${resolvedPrice} of $${budget} budget`
      : resolvedPrice;

  return (
    <section className="relative w-full max-w-6xl mx-auto rounded-3xl overflow-hidden border border-amber-500/35 shadow-[0_25px_70px_rgba(0,0,0,0.85)] bg-[#120d0a]">
      <div className="relative w-full aspect-[16/9] min-h-[520px] max-h-[690px] overflow-hidden select-none bg-[#120d0a]">
        <img
          src="/characters/image_92a906fc.jpg"
          alt="Workshop Base Stage"
          loading="eager"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none z-[1] opacity-100"
        />

        {STAGE_LAYERS.map((layer) => {
          const isCurrent = activeLayer === layer.key;
          const isPrevious = prevLayer === layer.key && !isCurrent;
          const zClass = isCurrent ? 'z-[3]' : isPrevious ? 'z-[2]' : 'z-[0]';
          const opClass = isCurrent || isPrevious ? 'opacity-100' : 'opacity-0';
          const pulseClass = isCurrent ? layer.focusClass : '';

          return (
            <img
              key={layer.key}
              src={layer.src}
              alt={layer.alt}
              loading="eager"
              decoding="sync"
              className={`absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none transition-opacity duration-500 ease-in-out will-change-[opacity,transform] ${zClass} ${opClass} ${pulseClass}`}
            />
          );
        })}

        {isSantaRevealed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[22] overflow-hidden"
          >
            {FULL_SCREEN_CONFETTI.map((piece, idx) => (
              <span
                key={idx}
                className="animate-confetti absolute top-0 rounded-[2px] shadow-sm"
                style={{
                  left: piece.left,
                  width: piece.w,
                  height: piece.h,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                  animationDuration: piece.dur,
                }}
              />
            ))}
          </div>
        )}

        <OutdoorSnow />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[18] overflow-hidden"
        >
          {STAGE_SNOW_FLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="animate-stage-snow absolute top-0 rounded-full bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.9)]"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                opacity: flake.op,
                animationDelay: flake.delay,
                animationDuration: flake.dur,
              }}
            />
          ))}
        </div>

        <div
          className={`pointer-events-none absolute inset-0 z-[15] transition-colors duration-500 ${sceneOverlay}`}
        />

        {isDebating && (
          <div className="absolute top-3 inset-x-4 z-40 flex items-center justify-between gap-2">
            <div className="px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-amber-300/40 text-xs font-bold text-amber-200 shadow-lg">
              {lang === 'he'
                ? `תור ${currentTurnIndex + 1} מתוך ${turns.length}`
                : `Turn ${currentTurnIndex + 1} of ${turns.length}`}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNextTurn}
                className="px-3.5 py-1 rounded-full bg-stone-900/85 hover:bg-stone-800 text-amber-100 border border-amber-400/40 text-xs font-semibold backdrop-blur-md transition cursor-pointer"
              >
                {t.nextTurn} →
              </button>
              <button
                type="button"
                onClick={onSkipToSanta}
                className="px-3.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs shadow-lg transition cursor-pointer"
              >
                {t.skipToSanta}
              </button>
            </div>
          </div>
        )}

        {isDebating && activeTurn && activeSpeaker && (
          <div
            key={`${currentTurnIndex}-${activeSpeaker}`}
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className={`absolute top-14 z-40 w-[90%] sm:w-[56%] max-w-lg ${ELF_META[activeSpeaker].bubblePosClass}`}
          >
            <div
              className="animate-bubble relative px-5 py-4 sm:px-6 sm:py-4 text-white backdrop-blur-xl shadow-[0_24px_65px_rgba(0,0,0,0.9)]"
              style={{
                borderRadius: '26px',
                background:
                  'radial-gradient(circle at 50% 0%, rgba(254, 240, 138, 0.2), transparent 65%), linear-gradient(160deg, rgba(36, 20, 11, 0.94) 0%, rgba(16, 10, 7, 0.96) 100%)',
                border: `2px solid ${ELF_META[activeSpeaker].glowBorder}`,
                boxShadow: `0 18px 50px rgba(0,0,0,0.88), 0 0 24px ${ELF_META[activeSpeaker].glowBorder.replace('0.78', '0.3')}`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-black border shadow-sm ${ELF_META[activeSpeaker].badgeStyle}`}
                >
                  <span>{ELF_META[activeSpeaker].emoji}</span>
                  <span>{ENGLISH_ELF_NAMES[activeSpeaker]}</span>
                  <span className="opacity-80 font-semibold text-[11px]">
                    ·{' '}
                    {lang === 'he'
                      ? ELF_META[activeSpeaker].roleHe
                      : ELF_META[activeSpeaker].roleEn}
                  </span>
                </span>

                <span className="px-3 py-1 rounded-full bg-amber-300/20 border border-amber-200/55 text-amber-100 text-xs font-black shadow-sm">
                  💰 {priceLine}
                </span>
              </div>

              {activeTurn.giftName && (
                <div className="mb-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-lg bg-emerald-500/25 border border-emerald-300/50 text-emerald-100 text-xs sm:text-sm font-extrabold shadow-sm">
                  <span>🎁</span>
                  <span>{activeTurn.giftName}</span>
                </div>
              )}

              <p className="text-sm sm:text-base md:text-[17px] font-semibold text-amber-50 leading-[1.55]">
                “{activeTurn.argument}”
              </p>

              <div
                aria-hidden="true"
                className={`absolute -bottom-2.5 w-5 h-5 rotate-45 ${ELF_META[activeSpeaker].tailPosClass}`}
                style={{
                  background: 'rgba(16, 10, 7, 0.96)',
                  borderRight: `2px solid ${ELF_META[activeSpeaker].glowBorder}`,
                  borderBottom: `2px solid ${ELF_META[activeSpeaker].glowBorder}`,
                }}
              />
            </div>
          </div>
        )}

        {isEntryScreen && (
          <div
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-lg text-center pointer-events-none"
          >
            <div className="inline-block rounded-full bg-black/70 backdrop-blur-md border border-amber-400/40 px-5 py-2.5 shadow-xl">
              <h2 className="text-sm sm:text-base font-bold text-amber-200">
                {phase === 'loading' ? t.summoningBtn : t.waitingHeadline}
              </h2>
              <p className="text-xs text-stone-200 mt-0.5 hidden sm:block">
                {t.waitingSub}
              </p>
            </div>
          </div>
        )}

        {isSantaThinking && (
          <div
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-40"
          >
            <div className="animate-bubble px-6 py-2.5 rounded-full bg-amber-400 text-stone-950 font-black text-sm shadow-[0_0_45px_rgba(234,179,8,0.95)]">
              ✨ {thinkingLabel} ✨
            </div>
          </div>
        )}

        {isSantaRevealed && (
          <div
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-2xl"
          >
            <div className="animate-bubble rounded-2xl bg-black/85 backdrop-blur-xl border-2 border-amber-300/70 px-5 py-3.5 shadow-[0_16px_45px_rgba(0,0,0,0.92)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400 text-stone-950 text-xs sm:text-sm font-black shadow">
                    🏆 {t.winnerLabel} {winnerEnglishName}
                  </span>
                  {resolvedGiftName && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-400/25 border border-emerald-300/50 text-emerald-100 text-xs sm:text-sm font-extrabold">
                      🎁 {resolvedGiftName}
                    </span>
                  )}
                </div>

                <span className="px-3 py-1 rounded-full bg-amber-300/20 border border-amber-200/45 text-amber-100 text-xs font-bold">
                  💰 {budgetComparisonText}
                </span>
              </div>

              {(verdictRationale || winnerTurn?.argument) && (
                <p className="mt-2 text-xs sm:text-sm text-amber-50/95 font-medium leading-relaxed">
                  🎅 {verdictRationale || winnerTurn?.argument}
                </p>
              )}

              {onAskAgain && (
                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={onAskAgain}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs sm:text-sm shadow-md transition cursor-pointer"
                  >
                    🔄 {t.askAgainBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
