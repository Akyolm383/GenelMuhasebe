import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const STAGES = [
  {
    id: 'belge',
    step: '1',
    title: 'Ticari Belge',
    summary:
      'İşletme 100.000 ₺ + %20 KDV tutarında ticari mal alır ve karşılığında kendi çekini düzenleyip verir.',
  },
  {
    id: 'yevmiye',
    step: '2',
    title: 'Yevmiye Kaydı',
    summary:
      'Stok artışı (153) ve indirilecek KDV (191) Borç sütununa, düzenlenen çek (103) Alacak sütununa yazılır.',
  },
  {
    id: 't-cetveli',
    step: '3',
    title: 'Büyük Defter (T-Cetveli)',
    summary:
      'Yevmiye satırları ilgili hesapların sol (Borç) ve sağ (Alacak) kollarına taşınır, hesap bakiyeleri çıkarılır.',
  },
  {
    id: 'bilanco',
    step: '4',
    title: 'Mizan ve Bilanço',
    summary:
      '103 Verilen Çekler bilançoda Aktif altında (-) düzenleyici kalem olarak yer alır ve eşitlik korunur.',
  },
] as const;

export const AccountingPipelineSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [activeStage, setActiveStage] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.35,
  });

  const pathLength = useTransform(smoothScroll, [0, 1], [0.06, 1]);
  const bgY = useTransform(smoothScroll, [0, 1], ['0%', '-10%']);
  const beamRotate = useTransform(smoothScroll, [0, 0.35, 0.7, 1], [-4, 2.5, -1.2, 0]);
  const stageScale = useTransform(smoothScroll, [0, 0.08, 0.92, 1], [0.97, 1, 1, 0.985]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (prefersReduced) return;
    if (latest < 0.25) setActiveStage(0);
    else if (latest < 0.52) setActiveStage(1);
    else if (latest < 0.78) setActiveStage(2);
    else setActiveStage(3);
  });

  const renderStageVisual = (idx: number) => {
    switch (idx) {
      case 0:
        return (
          <div className="space-y-4 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-ink-muted">e-Fatura · #FT-2026-084</span>
              <span className="text-ink font-semibold">Çekli Mal Alışı</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="p-3 rounded-lg bg-surface-2/70 border border-line"
              >
                <div className="text-[11px] text-ink-muted">Satıcı</div>
                <div className="font-sans font-semibold text-ink mt-0.5">
                  Anadolu Toptan A.Ş.
                </div>
              </motion.div>
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.05, ease: EASE_OUT_EXPO }}
                className="p-3 rounded-lg bg-surface-2/70 border border-line"
              >
                <div className="text-[11px] text-ink-muted">Ödeme Aracı</div>
                <div className="font-sans font-semibold text-ink mt-0.5">
                  İşletme Çeki (103)
                </div>
              </motion.div>
            </div>
            <div className="space-y-2 pt-2 border-t border-line">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Mal Bedeli (Matrah)</span>
                <span className="text-ink font-semibold">100.000,00 ₺</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">İndirilecek KDV (%20)</span>
                <span className="text-debit font-semibold">20.000,00 ₺</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm">
                <span className="text-ink font-semibold">Genel Toplam</span>
                <span className="text-ink font-bold">120.000,00 ₺</span>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-3 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-ink font-semibold">Yevmiye Maddesi #02</span>
              <span className="text-credit font-semibold">Borç = Alacak</span>
            </div>
            <div className="divide-y divide-line/70">
              <div className="grid grid-cols-12 py-2 text-[11px] text-ink-muted">
                <span className="col-span-6">TDHP Hesabı</span>
                <span className="col-span-3 text-right">Borç</span>
                <span className="col-span-3 text-right">Alacak</span>
              </div>
              {[
                { code: '153', name: 'Ticari Mallar', d: '100.000', c: '—', credit: false },
                { code: '191', name: 'İndirilecek KDV', d: '20.000', c: '—', credit: false },
                { code: '103', name: 'Verilen Çekler (-)', d: '—', c: '120.000', credit: true },
              ].map((row, i) => (
                <motion.div
                  key={row.code}
                  initial={prefersReduced ? false : { opacity: 0, x: row.credit ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24, delay: i * 0.05, ease: EASE_OUT_EXPO }}
                  className={`grid grid-cols-12 py-2.5 ${row.credit ? 'bg-surface-2/40' : ''}`}
                >
                  <span className={`col-span-6 text-ink ${row.credit ? 'pl-4' : ''}`}>
                    <strong className={row.credit ? 'text-credit' : 'text-debit'}>
                      {row.code}
                    </strong>{' '}
                    {row.name}
                  </span>
                  <span className={`col-span-3 text-right ${row.credit ? 'text-ink-muted' : 'text-ink font-semibold'}`}>
                    {row.d}
                  </span>
                  <span className={`col-span-3 text-right ${row.credit ? 'text-credit font-semibold' : 'text-ink-muted'}`}>
                    {row.c}
                  </span>
                </motion.div>
              ))}
            </div>
            <div className="flex justify-between pt-2 border-t border-line font-semibold">
              <span className="text-ink-secondary">Toplam</span>
              <span className="text-ink">120.000 ₺ / 120.000 ₺</span>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
            {[
              { code: '153', name: 'Ticari Mallar', debit: '100.000', credit: '—' },
              { code: '191', name: 'İnd. KDV', debit: '20.000', credit: '—' },
              { code: '103', name: 'Ver. Çekler (-)', debit: '—', credit: '120.000' },
            ].map((t, i) => (
              <motion.div
                key={t.code}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: i * 0.06, ease: EASE_OUT_EXPO }}
                className="rounded-lg border border-line bg-surface-2/50 p-3"
              >
                <div className="text-center font-semibold text-ink pb-2 border-b-2 border-ink/70 truncate">
                  {t.code} {t.name}
                </div>
                <div className="grid grid-cols-2 divide-x divide-line pt-2.5">
                  <div className="pr-2">
                    <div className="text-[10px] text-ink-muted">Borç</div>
                    <div className="font-semibold text-debit mt-1">{t.debit}</div>
                  </div>
                  <div className="pl-2 text-right">
                    <div className="text-[10px] text-ink-muted">Alacak</div>
                    <div className="font-semibold text-credit mt-1">{t.credit}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        );

      default:
        return (
          <div className="space-y-4 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-ink font-semibold">
                Bilanço Etkisi (Dönen Varlıklar)
              </span>
              <span className="text-credit font-semibold">Net Etki: 0 ₺</span>
            </div>
            <div className="space-y-2">
              {[
                { label: '153 Ticari Mallar', amt: '+100.000,00 ₺', cls: 'text-debit' },
                { label: '191 İndirilecek KDV', amt: '+20.000,00 ₺', cls: 'text-debit' },
                { label: '103 Verilen Çekler (-)', amt: '-120.000,00 ₺', cls: 'text-warn' },
              ].map((r, i) => (
                <motion.div
                  key={r.label}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: i * 0.05, ease: EASE_OUT_EXPO }}
                  className="flex justify-between py-1"
                >
                  <span className={r.cls === 'text-warn' ? 'text-warn' : 'text-ink'}>
                    {r.label}
                  </span>
                  <span className={`${r.cls} font-semibold`}>{r.amt}</span>
                </motion.div>
              ))}
            </div>
            <div className="pt-3 border-t border-line flex items-center justify-between">
              <span className="font-sans text-ink-secondary text-xs">
                Düzenleyici (-) hesap aktif toplamını dengeler.
              </span>
              <span className="font-semibold text-credit">Aktif = Pasif</span>
            </div>
          </div>
        );
    }
  };

  return (
    <section id="dongu" className="relative border-b border-line scroll-mt-16">
      {/* Desktop Sticky Scrubbed Story Track (lg+) */}
      <div ref={trackRef} className="hidden lg:block relative h-[260dvh]">
        <div className="sticky top-0 h-[100dvh] flex items-center overflow-hidden">
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { y: bgY }}
            className="pointer-events-none absolute inset-0 opacity-15 dark:opacity-22 will-change-transform overflow-hidden"
          >
            <img
              src="/images/cinema-monograph-stage.jpg"
              alt=""
              className="w-full h-[112%] object-cover grayscale contrast-[1.08]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-canvas via-canvas/75 to-canvas" />
          </motion.div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-canvas to-transparent"
          />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-6 lg:px-8 grid grid-cols-12 gap-12 items-center">
            {/* Left: Narrative Steps + Scroll-Drawn SVG Spine */}
            <div className="col-span-5 space-y-6">
              <motion.h2
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className="font-display text-4xl xl:text-5xl leading-[1.08] tracking-[-0.025em] text-ink"
              >
                Tek bir işlem, dört muhasebe tablosu.
              </motion.h2>

              <div className="relative pl-8 space-y-2">
                <svg
                  aria-hidden="true"
                  className="absolute left-2 top-2 bottom-2 w-4 h-[calc(100%-1rem)] overflow-visible"
                  viewBox="0 0 16 240"
                  preserveAspectRatio="none"
                >
                  <line
                    x1="8"
                    y1="0"
                    x2="8"
                    y2="240"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-line-strong"
                  />
                  <motion.line
                    x1="8"
                    y1="0"
                    x2="8"
                    y2="240"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="text-ink"
                    style={prefersReduced ? { pathLength: 1 } : { pathLength }}
                  />
                </svg>

                {STAGES.map((st, idx) => {
                  const isActive = activeStage === idx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      className="relative isolate w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="pipeline-active-step"
                          transition={{
                            type: 'spring',
                            stiffness: 360,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl bg-surface border border-line-strong shadow-sm z-0"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            isActive ? 'text-ink' : 'text-ink-muted'
                          }`}
                        >
                          {st.step}.
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            isActive ? 'text-ink' : 'text-ink-secondary'
                          }`}
                        >
                          {st.title}
                        </span>
                      </div>
                      {isActive && (
                        <motion.p
                          initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className="relative z-10 text-xs text-ink-secondary leading-relaxed mt-1.5 pl-5"
                        >
                          {st.summary}
                        </motion.p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Scrubbed Live Transformation Stage + Animated Equilibrium Beam */}
            <motion.div
              style={prefersReduced ? undefined : { scale: stageScale }}
              className="col-span-7 will-change-transform"
            >
              <div className="rounded-2xl border border-line-strong bg-surface/95 backdrop-blur-md p-7 shadow-2xl min-h-[360px] flex flex-col justify-between">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-line gap-4">
                  <div className="flex items-center gap-3">
                    {/* Custom Scrubbed SVG Balance Beam */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 20"
                      className="w-9 h-5 text-ink-secondary shrink-0"
                    >
                      <polygon
                        points="20,12 16,19 24,19"
                        fill="currentColor"
                        opacity="0.5"
                      />
                      <motion.line
                        x1="4"
                        y1="10"
                        x2="36"
                        y2="10"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        style={
                          prefersReduced
                            ? undefined
                            : {
                                rotate: beamRotate,
                                transformOrigin: '20px 10px',
                              }
                        }
                        className={activeStage === 3 ? 'text-credit' : 'text-ink'}
                      />
                    </svg>
                    <span className="font-mono text-xs text-ink-muted">
                      Adım {activeStage + 1} / 4 — {STAGES[activeStage].title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {STAGES.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`${s.title} adımını göster`}
                        onClick={() => setActiveStage(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          i === activeStage
                            ? 'w-8 bg-ink'
                            : 'w-2.5 bg-line-strong hover:bg-ink-muted'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <motion.div
                  key={STAGES[activeStage].id}
                  initial={prefersReduced ? false : { opacity: 0.4, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="flex-1 flex flex-col justify-center"
                >
                  {renderStageVisual(activeStage)}
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Vertical Flow (< lg) */}
      <div className="lg:hidden max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h2 className="font-display text-3xl sm:text-4xl leading-tight tracking-[-0.02em] text-ink">
          Tek bir işlem, dört muhasebe tablosu.
        </h2>

        <div className="flex flex-wrap gap-1.5 h-auto">
          {STAGES.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStage(idx)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                activeStage === idx
                  ? 'bg-accent text-accent-fg border-accent'
                  : 'bg-surface border-line text-ink-secondary'
              }`}
            >
              {st.step}. {st.title}
            </button>
          ))}
        </div>

        <p className="text-sm text-ink-secondary leading-relaxed">
          {STAGES[activeStage].summary}
        </p>

        <motion.div
          key={`mob-${STAGES[activeStage].id}`}
          initial={prefersReduced ? false : { opacity: 0.4, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
          className="rounded-xl border border-line bg-surface p-5"
        >
          {renderStageVisual(activeStage)}
        </motion.div>
      </div>
    </section>
  );
};
