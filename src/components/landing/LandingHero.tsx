import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from 'motion/react';
import {
  HERO_VOUCHER_SCENARIOS,
  type HeroVoucherScenario,
} from '../../data/atelierMockData';

export interface LandingHeroProps {
  readonly activeHeroScenarioIndex: number;
  readonly onSelectHeroScenarioIndex: (index: number) => void;
  readonly onStartFullSimulator: () => void;
  readonly onScrollToDossiers: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const LandingHero: React.FC<LandingHeroProps> = ({
  activeHeroScenarioIndex,
  onSelectHeroScenarioIndex,
  onStartFullSimulator,
  onScrollToDossiers,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });

  const imageScale = useTransform(smoothProgress, [0, 1], [1.02, 1.14]);
  const imageOpacity = useTransform(smoothProgress, [0, 0.85], [0.62, 0.12]);
  const headlineY = useTransform(smoothProgress, [0, 1], [0, -56]);
  const cardY = useTransform(smoothProgress, [0, 1], [0, -28]);
  const cueOpacity = useTransform(smoothProgress, [0, 0.16], [1, 0]);

  const activeVoucher: HeroVoucherScenario =
    HERO_VOUCHER_SCENARIOS[activeHeroScenarioIndex] ||
    HERO_VOUCHER_SCENARIOS[0];

  const scenarioShortLabels = [
    'Kuruluş ve Sermaye',
    'Çekle Mal Alışı (103)',
    'Müşteri Çekiyle Satış (101)',
  ];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[100dvh] flex flex-col justify-between pt-20 pb-8 overflow-hidden border-b border-line"
    >
      {/* Full-Bleed Art-Directed Monochrome Cinema Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          initial={prefersReduced ? false : { scale: 1.08, opacity: 0 }}
          animate={prefersReduced ? undefined : { scale: 1.02, opacity: 1 }}
          transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
          style={
            prefersReduced
              ? undefined
              : { scale: imageScale, opacity: imageOpacity }
          }
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/cinema-ledger-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-right grayscale contrast-[1.08] dark:opacity-100 opacity-15"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/90 to-canvas/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-transparent to-canvas/65" />
      </div>

      {/* Main Monumental Opening Stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex items-center py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end w-full">
          {/* Left: Masked Line-Reveal Editorial Headline */}
          <motion.div
            style={prefersReduced ? undefined : { y: headlineY }}
            className="lg:col-span-7 space-y-7 will-change-transform"
          >
            <h1 className="font-display text-[clamp(2.75rem,6.8vw,5.75rem)] leading-[1.03] tracking-[-0.03em] text-ink font-normal">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
                >
                  Çift taraflı muhasebeyi
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.1,
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  <em className="italic text-ink-secondary">görerek</em> çöz.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: EASE_OUT_EXPO }}
              className="text-ink-secondary text-base sm:text-lg leading-relaxed max-w-xl"
            >
              Yevmiye kayıtlarını gir, T-cetvellerini doldur, mizan ve bilançoyu
              tek ekranda dengele. 11 üniversite senaryosu ve anlık doğrulama
              motoruyla sınav pratiği yap.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={onStartFullSimulator}
                className="px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:ring-accent"
              >
                İlk Vakayı Çözmeye Başla
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={onScrollToDossiers}
                className="px-6 py-3 rounded-lg border border-line-strong bg-surface/75 hover:bg-surface-2 text-ink text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Senaryoları İncele
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right: Live Architectural Ledger Preview with Spring Reveal & Parallax */}
          <motion.div
            initial={
              prefersReduced ? false : { opacity: 0, y: 28, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.24, ease: EASE_OUT_EXPO }}
            style={prefersReduced ? undefined : { y: cardY }}
            className="lg:col-span-5 will-change-transform"
          >
            <div className="rounded-xl border border-line bg-surface/92 backdrop-blur-md shadow-2xl overflow-hidden">
              {/* Sample Switcher Tabs with Sliding Pill */}
              <div
                role="tablist"
                aria-label="Canlı yevmiye örnekleri"
                className="flex flex-wrap items-center gap-1 p-2 border-b border-line bg-surface-2/60 h-auto"
              >
                {HERO_VOUCHER_SCENARIOS.map((item, idx) => {
                  const active = idx === activeHeroScenarioIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectHeroScenarioIndex(idx)}
                      className={`relative isolate px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? 'text-ink'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-sample-tab"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-md bg-surface border border-line shadow-xs z-0"
                        />
                      )}
                      <span className="relative z-10">
                        {scenarioShortLabels[idx] || item.pillLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Live Voucher */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVoucher.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="p-5 space-y-4 tabular-nums"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-ink-muted">
                        Madde {activeVoucher.entryNo} · {activeVoucher.entryDate}
                      </div>
                      <div className="text-sm font-semibold text-ink mt-0.5">
                        {activeVoucher.transactionTypeBadge}
                      </div>
                    </div>
                    <span className="font-mono text-sm font-semibold text-ink">
                      {activeVoucher.totalAmount}
                    </span>
                  </div>

                  {/* Staggered Ledger Lines */}
                  <div className="border-t border-b border-line divide-y divide-line/60 font-mono text-xs">
                    <div className="grid grid-cols-12 py-2 text-[11px] text-ink-muted">
                      <span className="col-span-6">Hesap</span>
                      <span className="col-span-3 text-right">Borç</span>
                      <span className="col-span-3 text-right">Alacak</span>
                    </div>
                    {activeVoucher.journalLines.map((line, i) => {
                      const isCredit = line.side === 'CREDIT';
                      return (
                        <motion.div
                          key={`${line.code}-${i}`}
                          initial={prefersReduced ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.22,
                            delay: i * 0.045,
                            ease: EASE_OUT_EXPO,
                          }}
                          className="grid grid-cols-12 py-2.5 items-center gap-1"
                        >
                          <div
                            className={`col-span-6 min-w-0 ${
                              isCredit ? 'pl-4' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`font-semibold shrink-0 ${
                                  isCredit ? 'text-credit' : 'text-debit'
                                }`}
                              >
                                {line.code}
                              </span>
                              <span className="font-sans text-ink truncate font-medium">
                                {line.name}
                              </span>
                            </div>
                          </div>
                          <div className="col-span-3 text-right text-ink">
                            {line.debit}
                          </div>
                          <div className="col-span-3 text-right text-credit font-medium">
                            {line.credit}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Equilibrium Footer */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-ink-secondary">
                      Borç {activeVoucher.totalAmount} = Alacak{' '}
                      {activeVoucher.totalAmount}
                    </span>
                    <span className="text-credit font-semibold">Dengeli</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quiet Minimalist Scroll Indicator (No Cluttered Spec Strip) */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: cueOpacity }}
          className="relative z-10 flex justify-center pt-4"
        >
          <div className="flex flex-col items-center gap-2 text-[10px] font-mono text-ink-muted uppercase tracking-[0.2em]">
            <span>Kaydır</span>
            <span className="w-px h-8 bg-line-strong relative overflow-hidden">
              <motion.span
                animate={{ y: ['-100%', '260%'] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute inset-x-0 top-0 h-3 bg-ink"
              />
            </span>
          </div>
        </motion.div>
      )}
    </section>
  );
};
