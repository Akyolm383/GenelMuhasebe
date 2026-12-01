import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { Moon, Search, Sun } from 'lucide-react';
import { useAccountingStore } from '../../store/useAccountingStore';

export interface LandingNavbarProps {
  readonly activeSection: string;
  readonly onSelectSection: (sectionId: string) => void;
  readonly onOpenCommandPalette: () => void;
  readonly onStartSimulator: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  activeSection,
  onSelectSection,
  onOpenCommandPalette,
  onStartSimulator,
}) => {
  const { theme, toggleTheme } = useAccountingStore();
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const navItems = [
    { id: 'hero', label: 'Genel Bakış' },
    { id: 'dongu', label: 'Kayıt Döngüsü' },
    { id: 'hesap-plani', label: 'Hesap Planı' },
    { id: 'senaryolar', label: 'Senaryolar' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectSection('hero')}
          className="flex items-center gap-2 text-left cursor-pointer rounded-lg min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-md bg-ink text-canvas flex items-center justify-center font-mono text-xs font-bold tracking-tight shrink-0"
          >
            GM
          </span>
          <span className="font-sans font-semibold text-xs sm:text-sm tracking-tight text-ink truncate">
            Genel Muhasebe<span className="hidden sm:inline"> Stüdyosu</span>
          </span>
        </button>

        {/* Center Nav with sliding shared-layout pill */}
        <nav
          aria-label="Sayfa bölümleri"
          className="hidden md:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative isolate px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'text-ink'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="landing-nav-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 34,
                    }}
                    className="absolute inset-0 rounded-md bg-surface-2 z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Hızlı arama (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-line bg-surface/80 hover:bg-surface-2 text-xs text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Ara</span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface-2 border border-line text-ink-muted">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <motion.button
            type="button"
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            onClick={onStartSimulator}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:ring-accent"
          >
            Stüdyoyu Aç
          </motion.button>
        </div>
      </div>

      {/* Scrubbed Scroll Progress Hairline */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="h-[1.5px] bg-ink/70 origin-left will-change-transform"
        />
      )}
    </header>
  );
};
