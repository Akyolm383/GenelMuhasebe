import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Wand2 } from 'lucide-react';
import type { CompanyScenario } from '../../types/scenario';
import type { AppMode } from '../../store/useAccountingStore';

export interface ScenarioSelectionSectionProps {
  readonly scenarios: CompanyScenario[];
  readonly selectedMode: AppMode;
  readonly onSelectMode: (mode: AppMode) => void;
  readonly onStartScenario: (scenarioId: string) => void;
  readonly onOpenGenerator: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const getTopicLabel = (scenario: CompanyScenario): string => {
  switch (scenario.id) {
    case 'abc-ticaret-temel':
      return 'Kuruluş, Kasa ve Çek (101 / 103)';
    case 'trend-eticaret-iskonto-kolay':
      return 'POS, Kargo ve İskonto (611)';
    case 'bogazici-kredi-faiz-kolay':
      return 'Banka Kredisi (300) ve Faiz (780)';
    case 'anadolu-cek-kdv-orta':
      return 'Çek Cirosu, POS ve %20 KDV';
    case 'atlas-ticaret-cek-orta':
    case 'atlas-medikal-doviz-orta':
      return 'Alınan (101) ve Verilen (103) Çekler';
    case 'dogu-otomotiv-senet-orta':
      return 'Senet Protestosu ve Vade Farkı';
    case 'ege-lojistik-supheli-orta':
      return 'Şüpheli Alacak ve Karşılık (128 / 129)';
    case 'marmara-endustri-ileri':
      return 'Senet, STMM (621) ve Amortisman';
    case 'nova-teknoloji-bordro-ileri':
      return 'Personel Bordrosu ve SGK (335 / 361)';
    case 'zirve-insaat-varlik-ileri':
      return 'Duran Varlık Satışı ve Kâr/Zarar';
    case 'doruk-sanayi-kapanis-ileri':
      return 'Dönem Sonu 690 Devir ve Net Kâr';
    default:
      return scenario.title;
  }
};

export const ScenarioSelectionSection: React.FC<
  ScenarioSelectionSectionProps
> = ({
  scenarios,
  selectedMode,
  onSelectMode,
  onStartScenario,
  onOpenGenerator,
}) => {
  const prefersReduced = useReducedMotion();
  const [difficultyFilter, setDifficultyFilter] = useState<
    'all' | 'Kolay' | 'Orta' | 'İleri'
  >('all');

  const filtered =
    difficultyFilter === 'all'
      ? scenarios
      : scenarios.filter((s) => s.difficulty === difficultyFilter);

  const counts = {
    all: scenarios.length,
    Kolay: scenarios.filter((s) => s.difficulty === 'Kolay').length,
    Orta: scenarios.filter((s) => s.difficulty === 'Orta').length,
    İleri: scenarios.filter((s) => s.difficulty === 'İleri').length,
  };

  const getDifficultyStyle = (diff: string) => {
    if (diff === 'Kolay') return 'bg-credit-soft text-credit';
    if (diff === 'Orta') return 'bg-warn-soft text-warn';
    return 'bg-danger-soft text-danger';
  };

  return (
    <section
      id="senaryolar"
      className="py-20 lg:py-28 border-b border-line scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Row: Heading + Inline Mode Switch + Generator */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-[-0.025em] text-ink">
              Uygulama Senaryoları
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary max-w-xl">
              Çalışma modunu seç ve herhangi bir vakayı tek tıkla başlat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Inline Learning / Exam Mode Switch with Sliding Pill */}
            <div
              role="group"
              aria-label="Çalışma modu"
              className="inline-flex p-1 rounded-lg bg-surface-2 border border-line h-auto"
            >
              {(
                [
                  { id: 'ogrenme', label: 'Öğrenme (İpuçlu)' },
                  { id: 'calisma', label: 'Sınav Modu' },
                ] as const
              ).map((m) => {
                const active = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMode(m.id)}
                    className={`relative isolate px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? 'text-ink'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="scenario-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-md bg-surface shadow-xs z-0"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              onClick={onOpenGenerator}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-line-strong bg-surface hover:bg-surface-2 text-xs font-semibold text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Wand2 className="w-3.5 h-3.5 text-ink-secondary" />
              <span>Özel Soru Üret</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Difficulty Filter Row with Sliding Pill */}
        <div
          role="tablist"
          aria-label="Zorluk filtresi"
          className="flex flex-wrap gap-1.5 h-auto"
        >
          {(
            [
              { id: 'all', label: `Tümü (${counts.all})` },
              { id: 'Kolay', label: `Temel (${counts.Kolay})` },
              { id: 'Orta', label: `Orta · Vize (${counts.Orta})` },
              { id: 'İleri', label: `İleri · Final (${counts.İleri})` },
            ] as const
          ).map((f) => {
            const active = difficultyFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDifficultyFilter(f.id)}
                className={`relative isolate px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? 'text-canvas border-transparent'
                    : 'bg-surface border-line text-ink-secondary hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="scenario-diff-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-lg bg-ink z-0"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scenario Grid with Staggered Reveal & Spring Hover */}
        <div
          key={difficultyFilter}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filtered.map((scenario, idx) => (
            <motion.div
              key={scenario.id}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={prefersReduced ? undefined : { y: -3 }}
              transition={{
                duration: 0.35,
                delay: Math.min(idx * 0.035, 0.25),
                ease: EASE_OUT_EXPO,
              }}
              className="group rounded-xl border border-line bg-surface hover:border-line-strong transition-colors p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded ${getDifficultyStyle(
                      scenario.difficulty
                    )}`}
                  >
                    {scenario.difficulty}
                  </span>
                  <span className="text-xs font-mono text-ink-muted tabular-nums">
                    {scenario.transactions.length} işlem
                  </span>
                </div>

                <h3 className="font-sans font-semibold text-base text-ink transition-colors">
                  {scenario.companyName}
                </h3>

                <p className="text-xs text-ink-secondary leading-relaxed">
                  {getTopicLabel(scenario)}
                </p>
              </div>

              <div className="pt-3 border-t border-line/70 flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono text-ink-muted">
                  {selectedMode === 'ogrenme' ? 'İpuçları açık' : 'Sınav düzeni'}
                </span>
                <button
                  type="button"
                  onClick={() => onStartScenario(scenario.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-surface-2 hover:bg-accent hover:text-accent-fg text-ink text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Çözmeye Başla
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
