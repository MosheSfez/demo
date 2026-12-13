export type Lang = 'he' | 'en';
export type ElfId = 'barnaby' | 'pip' | 'ziggy';

export const UI_TEXT: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    waitingHeadline: string;
    waitingSub: string;
    summoningBtn: string;
    summonIdleBtn: string;
    nextTurn: string;
    skipToSanta: string;
    winnerLabel: string;
    recipientLabel: string;
    recipientPlaceholder: string;
    interestsLabel: string;
    interestsPlaceholder: string;
    budgetLabel: string;
    presetsLabel: string;
    askAgainBtn: string;
    saveGiftBtn: string;
    savedGiftBadge: string;
    niceListBtn: string;
    niceListTitle: string;
    niceListEmpty: string;
    clearListBtn: string;
    sceneHearth: string;
    sceneAurora: string;
    sceneRoyal: string;
    giftTagLabel: string;
  }
> = {
  en: {
    badge: "AI Sprouts · Santa's Live Elf Council",
    title: "Santa's Workshop — Live Gift Debate",
    subtitle:
      'Three elves pitch concrete gifts within your budget. Santa crowns the winner.',
    waitingHeadline: 'The Elf Council is Ready',
    waitingSub: 'Enter recipient details below and summon the elves to debate.',
    summoningBtn: 'Summoning the Council...',
    summonIdleBtn: 'Summon the Council!',
    nextTurn: 'Next Turn',
    skipToSanta: 'Skip to Santa',
    winnerLabel: 'Winner:',
    recipientLabel: 'Recipient Name',
    recipientPlaceholder: 'e.g. Maya, Alex, Dad...',
    interestsLabel: 'Interests & Hobbies',
    interestsPlaceholder: 'e.g. Espresso, hiking, sci-fi books...',
    budgetLabel: 'Max Budget (USD)',
    presetsLabel: 'Quick Try:',
    askAgainBtn: 'Ask the elves again',
    saveGiftBtn: 'Save to Nice List',
    savedGiftBadge: 'Saved!',
    niceListBtn: 'Nice List',
    niceListTitle: "Santa's Saved Nice List",
    niceListEmpty: 'No gifts saved yet. Run a council debate and save your favorite pick!',
    clearListBtn: 'Clear List',
    sceneHearth: 'Hearth',
    sceneAurora: 'Aurora',
    sceneRoyal: 'Royal',
    giftTagLabel: 'Gift Tag Note',
  },
  he: {
    badge: 'מועצת השדונים החיה של סנטה',
    title: 'הסדנה של סנטה — דיבייט מתנות חי',
    subtitle:
      'שלושה שדונים מתחרים על המתנה המושלמת בתקציב שלך, וסנטה מכריע.',
    waitingHeadline: 'מועצת השדונים מוכנה על הבמה',
    waitingSub: 'מלאו למי המתנה ומה התקציב, וזמנו את השדונים לדיבייט חי.',
    summoningBtn: 'מזמן את המועצה...',
    summonIdleBtn: 'זמנו את המועצה!',
    nextTurn: 'תור הבא',
    skipToSanta: 'דלג להכרעת סנטה',
    winnerLabel: 'המנצח:',
    recipientLabel: 'למי המתנה?',
    recipientPlaceholder: 'למשל: מאיה, אלכס, אבא...',
    interestsLabel: 'תחומי עניין ותחביבים',
    interestsPlaceholder: 'למשל: קפה, טיולים, גאדג׳טים...',
    budgetLabel: 'תקציב מקסימלי ($)',
    presetsLabel: 'דוגמה מהירה:',
    askAgainBtn: 'שאל את השדונים שוב',
    saveGiftBtn: 'שמור לרשימת המתנות',
    savedGiftBadge: 'נשמר!',
    niceListBtn: 'הרשימה השמורה',
    niceListTitle: 'רשימת המתנות השמורות',
    niceListEmpty: 'עדיין לא נשמרו מתנות. הריצו דיבייט ושמרו את הבחירה המנצחת!',
    clearListBtn: 'נקה רשימה',
    sceneHearth: 'אח חמה',
    sceneAurora: 'זוהר צפוני',
    sceneRoyal: 'מלכותי',
    giftTagLabel: 'ברכה לפתק המתנה',
  },
};
