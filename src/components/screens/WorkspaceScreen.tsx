import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  useAccountingStore,
  type ActiveTab,
} from '../../store/useAccountingStore';
import { JournalEntryForm } from '../JournalEntryForm';
import { LedgerView } from '../LedgerView';
import { TrialBalanceView } from '../TrialBalanceView';
import { BalanceSheetView } from '../BalanceSheetView';
import { QuickCalculator } from '../common/QuickCalculator';
import {
  ArrowLeft,
  Calculator,
  Check,
  AlertCircle,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Printer,
} from 'lucide-react';

export interface WorkspaceScreenProps {
  readonly onOpenAccountsGuide: () => void;
  readonly onOpenCommandPalette: () => void;
  readonly isCalculatorOpen: boolean;
  readonly setIsCalculatorOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const WorkspaceScreen: React.FC<WorkspaceScreenProps> = ({
  onOpenAccountsGuide,
  onOpenCommandPalette,
  isCalculatorOpen,
  setIsCalculatorOpen,
}) => {
  const {
    getAllScenarios,
    getCurrentScenario,
    getTrialBalance,
    getBalanceSheet,
    activeTransactionIndex,
    setActiveTransactionIndex,
    activeTab,
    setActiveTab,
    mode,
    setMode,
    userEntries,
    startScenario,
    finishScenarioAndShowSummary,
    resetCurrentScenario,
    returnToWelcome,
    theme,
    toggleTheme,
  } = useAccountingStore();

  const [confirmReset, setConfirmReset] = useState(false);
  const prefersReduced = useReducedMotion();

  const allScenarios = getAllScenarios();
  const scenario = getCurrentScenario();
  const trialBalance = getTrialBalance();
  const balanceSheet = getBalanceSheet();
  const totalTx = scenario.transactions.length;

  const recordedCount = scenario.transactions.filter((tx) => {
    const lines = userEntries[tx.id] || [];
    return lines.some((l) => l.accountCode && (l.debit > 0 || l.credit > 0));
  }).length;

  // Keyboard shortcuts for workspace navigation (Alt+1..4 tabs, Alt+Left/Right tx)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === '1') {
        e.preventDefault();
        setActiveTab('yevmiye');
      } else if (e.key === '2') {
        e.preventDefault();
        setActiveTab('defterikebir');
      } else if (e.key === '3') {
        e.preventDefault();
        setActiveTab('mizan');
      } else if (e.key === '4') {
        e.preventDefault();
        setActiveTab('bilanco');
      } else if (e.key === 'ArrowRight' && activeTab === 'yevmiye') {
        if (activeTransactionIndex < totalTx - 1) {
          e.preventDefault();
          setActiveTransactionIndex(activeTransactionIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' && activeTab === 'yevmiye') {
        if (activeTransactionIndex > 0) {
          e.preventDefault();
          setActiveTransactionIndex(activeTransactionIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    activeTransactionIndex,
    totalTx,
    setActiveTab,
    setActiveTransactionIndex,
  ]);

  const stages: {
    id: ActiveTab;
    label: string;
    shortcut: string;
    status?: 'ok' | 'warn';
  }[] = [
    { id: 'yevmiye', label: 'Yevmiye', shortcut: '1' },
    { id: 'defterikebir', label: 'T-Cetveli', shortcut: '2' },
    {
      id: 'mizan',
      label: 'Mizan',
      shortcut: '3',
      status:
        trialBalance.rows.length > 0
          ? trialBalance.isBalanced
            ? 'ok'
            : 'warn'
          : undefined,
    },
    {
      id: 'bilanco',
      label: 'Bilanço',
      shortcut: '4',
      status:
        balanceSheet.assets.totalAssets !== 0 ||
        balanceSheet.liabilities.totalLiabilitiesAndEquity !== 0
          ? balanceSheet.isBalanced
            ? 'ok'
            : 'warn'
          : undefined,
    },
  ];

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    resetCurrentScenario();
    setConfirmReset(false);
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      {/* Compact Precision Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="h-14 flex items-center justify-between gap-2 sm:gap-3">
            {/* Left: Home + Inline Scenario Switcher + Progress */}
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={returnToWelcome}
                aria-label="Ana sayfaya dön"
                title="Ana sayfaya dön"
                className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-line hidden sm:block shrink-0" />

              <div className="flex items-center gap-2 min-w-0">
                <label htmlFor="workspace-scenario-select" className="sr-only">
                  Senaryo seç
                </label>
                <select
                  id="workspace-scenario-select"
                  value={scenario.id}
                  onChange={(e) => startScenario(e.target.value, mode)}
                  className="max-w-[145px] sm:max-w-[220px] truncate bg-surface-2/80 hover:bg-surface-2 border border-line rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {allScenarios.map((sc) => (
                    <option
                      key={sc.id}
                      value={sc.id}
                      className="bg-surface text-ink"
                    >
                      {sc.companyName} ({sc.difficulty})
                    </option>
                  ))}
                </select>

                <span
                  title="Kayıt girilen işlem sayısı"
                  className="hidden md:inline-flex items-center font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap"
                >
                  {recordedCount}/{totalTx}
                </span>
              </div>
            </div>

            {/* Center (xl+): 4 Accounting Stage Tabs */}
            <nav
              aria-label="Muhasebe aşamaları"
              className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-surface-2 border border-line h-auto"
            >
              {stages.map((st) => {
                const isActive = activeTab === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveTab(st.id)}
                    className={`relative isolate px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? 'text-ink font-semibold'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="workspace-stage-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 520,
                          damping: 38,
                        }}
                        className="absolute inset-0 rounded-md bg-surface shadow-xs z-0"
                      />
                    )}
                    <span className="relative z-10">{st.label}</span>
                    {st.status === 'ok' && (
                      <Check
                        className="w-3.5 h-3.5 text-credit relative z-10"
                        aria-label="Dengeli"
                      />
                    )}
                    {st.status === 'warn' && (
                      <AlertCircle
                        className="w-3.5 h-3.5 text-danger relative z-10"
                        aria-label="Dengesiz"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: QoL Tools + Finish */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Mode Toggle */}
              <button
                type="button"
                onClick={() =>
                  setMode(mode === 'ogrenme' ? 'calisma' : 'ogrenme')
                }
                title="Öğrenme ve Sınav modu arasında geç"
                className="hidden lg:inline-flex items-center px-2.5 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {mode === 'ogrenme' ? 'Öğrenme' : 'Sınav'}
              </button>

              {/* Calculator */}
              <button
                type="button"
                onClick={() => setIsCalculatorOpen((v) => !v)}
                aria-label="Hesap makinesini aç veya kapat"
                title="Hesap Makinesi"
                className={`p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isCalculatorOpen
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-2'
                }`}
              >
                <Calculator className="w-4 h-4" />
              </button>

              {/* Command Palette (Ctrl+K) */}
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Hızlı arama ve komutlar (Ctrl+K)"
                title="Hesap veya Senaryo Ara (Ctrl+K)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Search className="w-3.5 h-3.5" />
                <kbd className="hidden sm:inline font-mono text-[10px] text-ink-muted">
                  Ctrl K
                </kbd>
              </button>

              {/* Reset (2-step safe confirmation) */}
              <button
                type="button"
                onClick={handleResetClick}
                aria-label="Senaryoyu sıfırla"
                title="Bu senaryonun kayıtlarını sıfırla"
                className={`p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  confirmReset
                    ? 'bg-danger-soft text-danger px-2.5 text-xs font-medium flex items-center gap-1'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-2'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                {confirmReset && <span>Emin misin?</span>}
              </button>

              {/* Print Sheet */}
              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Çalışma kağıdını yazdır"
                title="Yazdır / PDF"
                className="hidden md:inline-flex p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Printer className="w-4 h-4" />
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'
                }
                className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              {/* Finish & Audit CTA */}
              <button
                type="button"
                onClick={finishScenarioAndShowSummary}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="hidden sm:inline">Bitir ve Karne Al</span>
                <span className="sm:hidden">Bitir</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Stage Tabs (< xl) */}
          <nav
            aria-label="Muhasebe aşamaları"
            className="flex xl:hidden items-center gap-1.5 pb-2.5 pt-1 overflow-x-auto h-auto"
          >
            {stages.map((st) => {
              const isActive = activeTab === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveTab(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isActive
                      ? 'bg-accent text-accent-fg font-semibold'
                      : 'bg-surface-2 text-ink-secondary'
                  }`}
                >
                  <span>{st.label}</span>
                  {st.status === 'ok' && (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {st.status === 'warn' && (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenAccountsGuide}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-2 text-ink-secondary whitespace-nowrap shrink-0 cursor-pointer"
            >
              TDHP Sözlük
            </button>
          </nav>
        </div>
      </header>

      {/* Main Studio Area with Crisp Fast Tab Transition */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-6 py-5 sm:py-6">
        <motion.div
          key={activeTab}
          initial={prefersReduced ? false : { opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeTab === 'yevmiye' && (
            <JournalEntryForm
              onOpenCalculator={() => setIsCalculatorOpen(true)}
              onOpenAccountsGuide={onOpenAccountsGuide}
            />
          )}
          {activeTab === 'defterikebir' && <LedgerView />}
          {activeTab === 'mizan' && <TrialBalanceView />}
          {activeTab === 'bilanco' && <BalanceSheetView />}
        </motion.div>
      </main>

      {/* Floating Collapsible KDV Calculator */}
      <QuickCalculator
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />
    </div>
  );
};
