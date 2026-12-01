import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import {
  useAccountingStore,
  type AppMode,
} from '../../store/useAccountingStore';
import { SCENARIOS } from '../../data/scenarios';
import { LandingNavbar } from '../landing/LandingNavbar';
import { LandingHero } from '../landing/LandingHero';
import { AccountingPipelineSection } from '../landing/AccountingPipelineSection';
import { InteractiveTdhbExplorer } from '../landing/InteractiveTdhbExplorer';
import { ScenarioSelectionSection } from '../landing/ScenarioSelectionSection';
import { ScenarioGeneratorModal } from '../ScenarioGeneratorModal';

const SECTION_IDS = ['hero', 'dongu', 'hesap-plani', 'senaryolar'];

export interface WelcomeScreenProps {
  readonly onOpenAccountsGuide: () => void;
  readonly onOpenCommandPalette: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onOpenAccountsGuide,
  onOpenCommandPalette,
}) => {
  const {
    startScenario,
    getAllScenarios,
    currentScenarioId: storeScenarioId,
    mode: storeMode,
  } = useAccountingStore();

  const allScenarios = getAllScenarios();
  const [selectedMode, setSelectedMode] = useState<AppMode>(
    storeMode || 'ogrenme'
  );
  const [activeHeroScenarioIndex, setActiveHeroScenarioIndex] =
    useState<number>(0);
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const finaleRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: finaleProgress } = useScroll({
    target: finaleRef,
    offset: ['start end', 'center center'],
  });
  const finaleY = useTransform(finaleProgress, [0, 1], [36, 0]);
  const finaleOpacity = useTransform(finaleProgress, [0, 0.85], [0.25, 1]);
  const finaleScale = useTransform(finaleProgress, [0, 1], [0.96, 1]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 160) {
        setActiveSection('hero');
        return;
      }
      const trigger = window.innerHeight * 0.35;
      let current = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= trigger) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLaunchDefault = () => {
    const targetId =
      allScenarios[activeHeroScenarioIndex]?.id ||
      storeScenarioId ||
      SCENARIOS[0].id;
    startScenario(targetId, selectedMode);
  };

  const handleLaunchSpecific = (scenarioId: string) => {
    startScenario(scenarioId, selectedMode);
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      <LandingNavbar
        activeSection={activeSection}
        onSelectSection={scrollToSection}
        onOpenCommandPalette={onOpenCommandPalette}
        onStartSimulator={handleLaunchDefault}
      />

      <main className="flex-1">
        {/* Act I: Atmospheric Opening */}
        <LandingHero
          activeHeroScenarioIndex={activeHeroScenarioIndex}
          onSelectHeroScenarioIndex={setActiveHeroScenarioIndex}
          onStartFullSimulator={handleLaunchDefault}
          onScrollToDossiers={() => scrollToSection('senaryolar')}
        />

        {/* Act II: Sticky Scrubbed Story Stage */}
        <AccountingPipelineSection />

        {/* Act III: Interactive TDHP Explorer */}
        <InteractiveTdhbExplorer onOpenAccountsGuide={onOpenAccountsGuide} />

        {/* Act IV: Scenario Directory */}
        <ScenarioSelectionSection
          scenarios={allScenarios}
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          onStartScenario={handleLaunchSpecific}
          onOpenGenerator={() => setShowGeneratorModal(true)}
        />

        {/* Atmospheric Typographic Finale */}
        <section ref={finaleRef} className="py-24 lg:py-32 overflow-hidden">
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { y: finaleY, opacity: finaleOpacity, scale: finaleScale }
            }
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-8 will-change-transform"
          >
            <div className="space-y-4">
              <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] tracking-[-0.03em] text-ink">
                Borç eşittir <em className="italic text-ink-secondary">Alacak.</em>
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary max-w-md">
                Doğrudan yevmiye masasına geç, kayıtlarını gir ve bilançonu
                dengele.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={handleLaunchDefault}
                className="px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Çalışmaya Başla
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={() => setShowGeneratorModal(true)}
                className="px-6 py-3 rounded-lg border border-line-strong bg-surface hover:bg-surface-2 text-ink text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Özel Senaryo Üret
              </motion.button>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-line bg-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="font-medium text-ink-secondary">
            Genel Muhasebe Stüdyosu
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={onOpenAccountsGuide}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              TDHP Hesap Sözlüğü
            </button>
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Hızlı Arama (Ctrl+K)
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('senaryolar')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Senaryolar
            </button>
          </div>
        </div>
      </footer>

      <ScenarioGeneratorModal
        isOpen={showGeneratorModal}
        onClose={() => setShowGeneratorModal(false)}
        selectedMode={selectedMode}
      />
    </div>
  );
};
