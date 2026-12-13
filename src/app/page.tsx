'use client';

import React, { useEffect, useRef, useState } from 'react';
import CouncilStage, { DebateTurn, SceneTheme } from '@/components/CouncilStage';
import { ElfId, Lang, UI_TEXT } from '@/lib/translations';

interface SantaVerdict {
  winningElf: ElfId;
  winningGift: string;
  estimatedPrice: string;
  rationale: string;
  giftTagNote: string;
}

interface SavedGift {
  id: string;
  recipient: string;
  gift: string;
  price: string;
  elf: string;
  note: string;
}

const PRESETS: Record<
  Lang,
  { label: string; recipient: string; interests: string; budget: number }[]
> = {
  en: [
    { label: '☕ Coffee & Travel', recipient: 'Maya', interests: 'Specialty coffee, hiking, photography', budget: 90 },
    { label: '🎮 Cozy Gamer', recipient: 'Alex', interests: 'Retro games, mechanical keyboards, ramen', budget: 120 },
    { label: '📚 Book & Tea Lover', recipient: 'Noa', interests: 'Sci-fi novels, herbal tea, journaling', budget: 65 },
  ],
  he: [
    { label: '☕ קפה וטיולים', recipient: 'מאיה', interests: 'קפה איכותי, טיולים, צילום', budget: 90 },
    { label: '🎮 גיימינג וגאדג׳טים', recipient: 'אלכס', interests: 'משחקי רטרו, מקלדות מכניות, טכנולוגיה', budget: 120 },
    { label: '📚 ספרים ותה', recipient: 'נועה', interests: 'מדע בדיוני, חליטות תה, כתיבה', budget: 65 },
  ],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneTheme>('hearth');

  const [recipientName, setRecipientName] = useState('Maya');
  const [interests, setInterests] = useState('Specialty coffee, hiking, photography');
  const [budget, setBudget] = useState<number>(90);

  const [phase, setPhase] = useState<'idle' | 'loading' | 'debating' | 'turning' | 'verdict'>('idle');
  const [turns, setTurns] = useState<DebateTurn[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [verdict, setVerdict] = useState<SantaVerdict | null>(null);

  const [savedGifts, setSavedGifts] = useState<SavedGift[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const roundCounterRef = useRef(0);
  const t = UI_TEXT[lang];

  useEffect(() => {
    try {
      const raw = localStorage.getItem('santas_nice_list_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedGifts(parsed);
      }
    } catch {}
  }, []);

  const persistSaved = (next: SavedGift[]) => {
    setSavedGifts(next);
    try {
      localStorage.setItem('santas_nice_list_v1', JSON.stringify(next));
    } catch {}
  };

  const handleLangSwitch = (nextLang: Lang) => {
    setLang(nextLang);
    if (nextLang === 'he' && recipientName === 'Maya') {
      setRecipientName('מאיה');
      setInterests('קפה איכותי, טיולים, צילום');
    } else if (nextLang === 'en' && recipientName === 'מאיה') {
      setRecipientName('Maya');
      setInterests('Specialty coffee, hiking, photography');
    }
  };

  useEffect(() => {
    if (phase === 'debating') {
      const timer = setTimeout(() => {
        if (currentTurnIndex + 1 < turns.length) {
          setCurrentTurnIndex((prev) => prev + 1);
        } else {
          setPhase('turning');
        }
      }, 9000);
      return () => clearTimeout(timer);
    }

    if (phase === 'turning') {
      const timer = setTimeout(() => {
        setPhase('verdict');
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, [phase, currentTurnIndex, turns.length]);

  const handleSummon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase === 'loading') return;

    roundCounterRef.current += 1;
    setJustSaved(false);
    setPhase('loading');
    setVerdict(null);
    setCurrentTurnIndex(0);

    try {
      const resp = await fetch('/api/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          recipientName: recipientName.trim() || (lang === 'he' ? 'חבר קרוב' : 'Friend'),
          interests: interests.trim() || (lang === 'he' ? 'קפה וטיולים' : 'Coffee and travel'),
          budget: Math.max(10, Number(budget) || 80),
          roundSeed: roundCounterRef.current,
        }),
      });

      const data = await resp.json();
      const mappedTurns: DebateTurn[] = Array.isArray(data?.debate)
        ? data.debate.map((item: Record<string, string>) => ({
            speaker: (item.speaker as ElfId) || 'barnaby',
            giftName: item.pitchedGift || item.giftName || '',
            estimatedPrice: item.estimatedPrice || '$50',
            argument: item.message || item.argument || '',
          }))
        : [];

      const sv = data?.santaVerdict;
      if (mappedTurns.length > 0 && sv) {
        setTurns(mappedTurns);
        setVerdict({
          winningElf: (sv.winningElf as ElfId) || 'barnaby',
          winningGift: sv.winningGift || mappedTurns[0].giftName,
          estimatedPrice: sv.estimatedPrice || mappedTurns[0].estimatedPrice,
          rationale: sv.rationale || '',
          giftTagNote: sv.giftTagNote || '',
        });
        setCurrentTurnIndex(0);
        setPhase('debating');
      } else {
        setPhase('idle');
      }
    } catch {
      setPhase('idle');
    }
  };

  const handleNextTurn = () => {
    if (currentTurnIndex + 1 < turns.length) {
      setCurrentTurnIndex((prev) => prev + 1);
    } else {
      setPhase('turning');
    }
  };

  const handleSkipToSanta = () => {
    setPhase('turning');
  };

  const handleSaveVerdict = () => {
    if (!verdict) return;
    const item: SavedGift = {
      id: `${Date.now()}`,
      recipient: recipientName,
      gift: verdict.winningGift,
      price: verdict.estimatedPrice,
      elf: verdict.winningElf,
      note: verdict.giftTagNote,
    };
    persistSaved([item, ...savedGifts]);
    setJustSaved(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#170c08] via-[#100806] to-[#080403] px-4 py-6 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <header
          dir={lang === 'he' ? 'rtl' : 'ltr'}
          className="flex flex-wrap items-center justify-between gap-3 mb-5"
        >
          <div>
            <span className="inline-block px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 text-xs font-bold mb-1">
              ✨ {t.badge}
            </span>
            <h1 className="text-xl sm:text-3xl font-black text-amber-100 tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-0.5">{t.subtitle}</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-full bg-black/60 border border-amber-400/25 p-1">
              {(
                [
                  { id: 'hearth', label: t.sceneHearth },
                  { id: 'aurora', label: t.sceneAurora },
                  { id: 'royal', label: t.sceneRoyal },
                ] as { id: SceneTheme; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScene(s.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    scene === s.id
                      ? 'bg-amber-400 text-stone-950'
                      : 'text-amber-100/80 hover:text-amber-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-full bg-black/60 border border-amber-400/25 p-1">
              <button
                type="button"
                onClick={() => handleLangSwitch('en')}
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  lang === 'en' ? 'bg-amber-400 text-stone-950' : 'text-amber-100'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLangSwitch('he')}
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer ${
                  lang === 'he' ? 'bg-amber-400 text-stone-950' : 'text-amber-100'
                }`}
              >
                עברית
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold transition cursor-pointer"
            >
              🎁 {t.niceListBtn} ({savedGifts.length})
            </button>
          </div>
        </header>

        {drawerOpen && (
          <div
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className="mb-5 rounded-2xl bg-stone-950/90 border border-emerald-400/35 p-4 shadow-xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-black text-emerald-200">{t.niceListTitle}</h2>
              {savedGifts.length > 0 && (
                <button
                  type="button"
                  onClick={() => persistSaved([])}
                  className="text-xs text-rose-300 hover:text-rose-200 underline cursor-pointer"
                >
                  {t.clearListBtn}
                </button>
              )}
            </div>
            {savedGifts.length === 0 ? (
              <p className="text-xs text-stone-400">{t.niceListEmpty}</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {savedGifts.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl bg-black/60 border border-amber-300/25 p-3 text-xs"
                  >
                    <div className="font-black text-amber-200">
                      {g.recipient} — {g.gift} ({g.price})
                    </div>
                    {g.note && <p className="text-stone-300 mt-1">“{g.note}”</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <CouncilStage
          lang={lang}
          scene={scene}
          phase={phase}
          turns={turns}
          currentTurnIndex={currentTurnIndex}
          winningElf={verdict?.winningElf}
          budget={budget}
          winningGift={verdict?.winningGift}
          winningPrice={verdict?.estimatedPrice}
          verdictRationale={verdict?.rationale}
          onNextTurn={handleNextTurn}
          onSkipToSanta={handleSkipToSanta}
          onAskAgain={() => handleSummon()}
        />

        {phase === 'verdict' && verdict && (
          <div
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            className="mt-4 rounded-2xl bg-gradient-to-r from-amber-950/50 via-stone-900/90 to-emerald-950/50 border border-amber-300/40 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-amber-300/85">
                🏷️ {t.giftTagLabel}
              </span>
              <p className="text-sm sm:text-base font-semibold text-amber-50">
                “{verdict.giftTagNote}”
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveVerdict}
                disabled={justSaved}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-70 text-stone-950 font-extrabold text-xs sm:text-sm transition cursor-pointer"
              >
                {justSaved ? `✓ ${t.savedGiftBadge}` : `🎁 ${t.saveGiftBtn}`}
              </button>
              <button
                type="button"
                onClick={() => handleSummon()}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs sm:text-sm transition cursor-pointer"
              >
                🔄 {t.askAgainBtn}
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSummon}
          dir={lang === 'he' ? 'rtl' : 'ltr'}
          className="mt-5 rounded-3xl bg-stone-950/85 border border-amber-500/25 p-5 sm:p-6 shadow-2xl"
        >
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-xs font-bold text-amber-300">{t.presetsLabel}</span>
            {PRESETS[lang].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setRecipientName(preset.recipient);
                  setInterests(preset.interests);
                  setBudget(preset.budget);
                }}
                className="px-3 py-1 rounded-full bg-amber-400/10 hover:bg-amber-400/20 border border-amber-300/30 text-amber-100 text-xs font-semibold transition cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-amber-200 mb-1.5">
                {t.recipientLabel}
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder={t.recipientPlaceholder}
                className="w-full rounded-xl bg-black/70 border border-amber-400/30 px-3.5 py-2.5 text-sm text-amber-50 placeholder:text-stone-500 focus:outline-none focus:border-amber-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-200 mb-1.5">
                {t.interestsLabel}
              </label>
              <input
                type="text"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder={t.interestsPlaceholder}
                className="w-full rounded-xl bg-black/70 border border-amber-400/30 px-3.5 py-2.5 text-sm text-amber-50 placeholder:text-stone-500 focus:outline-none focus:border-amber-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-200 mb-1.5">
                {t.budgetLabel}: <span className="text-amber-300 font-black">${budget}</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={15}
                  max={500}
                  step={5}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <input
                  type="number"
                  min={10}
                  max={2000}
                  value={budget}
                  onChange={(e) => setBudget(Math.max(10, Number(e.target.value) || 50))}
                  className="w-20 rounded-xl bg-black/70 border border-amber-400/30 px-2.5 py-2 text-sm text-center font-bold text-amber-100"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-center">
            <button
              type="submit"
              disabled={phase === 'loading'}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-105 disabled:opacity-60 text-stone-950 font-black text-base shadow-[0_10px_35px_rgba(245,158,11,0.4)] transition cursor-pointer"
            >
              {phase === 'loading' ? `⏳ ${t.summoningBtn}` : `🎅 ${t.summonIdleBtn}`}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
