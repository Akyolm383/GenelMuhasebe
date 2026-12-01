import React, { useState, useEffect } from 'react';
import { useAccountingStore } from './store/useAccountingStore';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { WorkspaceScreen } from './components/screens/WorkspaceScreen';
import { SummaryScreen } from './components/screens/SummaryScreen';
import { HintModal } from './components/HintModal';
import { ScenarioGeneratorModal } from './components/ScenarioGeneratorModal';
import { CommandPalette } from './components/common/CommandPalette';
import { ModalDialog } from './components/common/ModalDialog';
import { ACCOUNTS_LIST } from './core/accounts';
import { Search, X } from 'lucide-react';

export const App: React.FC = () => {
  const { currentScreen, theme, mode } = useAccountingStore();
  const [showAccountsReference, setShowAccountsReference] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showGlobalGenerator, setShowGlobalGenerator] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [refSearch, setRefSearch] = useState('');

  // DOM theme synchronization
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [theme]);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((v) => !v);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const filteredReference = ACCOUNTS_LIST.filter(
    (a) =>
      a.code.includes(refSearch.trim()) ||
      a.name
        .toLocaleLowerCase('tr-TR')
        .includes(refSearch.trim().toLocaleLowerCase('tr-TR'))
  );

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col font-sans transition-colors">
      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onOpenAccountsGuide={() => setShowAccountsReference(true)}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
        />
      )}

      {currentScreen === 'workspace' && (
        <WorkspaceScreen
          onOpenAccountsGuide={() => setShowAccountsReference(true)}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
          isCalculatorOpen={isCalculatorOpen}
          setIsCalculatorOpen={setIsCalculatorOpen}
        />
      )}

      {currentScreen === 'summary' && (
        <SummaryScreen
          onOpenAccountsGuide={() => setShowAccountsReference(true)}
        />
      )}

      {/* Progressive Socratic Hint Modal */}
      <HintModal />

      {/* Global Ctrl+K Command Palette */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onOpenCalculator={
          currentScreen === 'workspace'
            ? () => setIsCalculatorOpen(true)
            : undefined
        }
        onOpenGenerator={() => setShowGlobalGenerator(true)}
      />

      {/* Global Generator Modal (reachable from Command Palette anywhere) */}
      <ScenarioGeneratorModal
        isOpen={showGlobalGenerator}
        onClose={() => setShowGlobalGenerator(false)}
        selectedMode={mode}
      />

      {/* TDHP Accounts Reference Modal (Native <dialog>) */}
      <ModalDialog
        isOpen={showAccountsReference}
        onClose={() => setShowAccountsReference(false)}
        ariaLabelledBy="tdhp-ref-title"
        maxWidthClass="max-w-2xl"
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-surface">
          <div>
            <h1
              id="tdhp-ref-title"
              className="font-sans font-semibold text-base text-ink"
            >
              Tekdüzen Hesap Planı Sözlüğü
            </h1>
            <p className="text-xs font-mono text-ink-muted mt-0.5">
              {ACCOUNTS_LIST.length} standart hesap ve işleyiş kuralı
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAccountsReference(false)}
            aria-label="Kapat"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-line bg-surface-2/50">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={refSearch}
              onChange={(e) => setRefSearch(e.target.value)}
              autoFocus
              aria-label="Hesap kodu veya adı ara"
              placeholder="Kod veya ad ara (100, Kasa, 153, 320)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface border border-line text-sm font-mono text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-[58dvh] divide-y divide-line/70 tabular-nums">
          {filteredReference.map((acc) => (
            <div
              key={acc.code}
              className="px-5 py-3.5 space-y-1 hover:bg-surface-2/40 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-sm text-ink">
                  <span className="font-mono text-accent mr-2">{acc.code}</span>
                  <span>{acc.name}</span>
                </div>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                    acc.nature.startsWith('DUZENLEYICI')
                      ? 'bg-warn-soft text-warn'
                      : acc.normalBalance === 'BORC'
                      ? 'bg-debit-soft text-debit'
                      : 'bg-credit-soft text-credit'
                  }`}
                >
                  {acc.nature.startsWith('DUZENLEYICI')
                    ? 'Düzenleyici (-)'
                    : acc.normalBalance === 'BORC'
                    ? 'Borç Kalan'
                    : 'Alacak Kalan'}
                </span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {acc.description}
              </p>
              <p className="text-xs font-mono text-ink-muted">
                Kural: {acc.ruleExplanation}
              </p>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-line bg-surface-2/40 flex items-center justify-between">
          <span className="text-xs font-mono text-ink-muted">
            {filteredReference.length} hesap gösteriliyor
          </span>
          <button
            type="button"
            onClick={() => setShowAccountsReference(false)}
            className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
          >
            Kapat
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};

export default App;
