import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAccountingStore } from '../../store/useAccountingStore';
import { getAccountByCode } from '../../core/accounts';
import {
  formatCurrency,
  deriveLedger,
  deriveBalanceSheet,
} from '../../core/accountingEngine';
import type { JournalEntry } from '../../types/accounting';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sun,
  Moon,
  BookOpen,
  Printer,
  ChevronDown,
  ChevronUp,
  Edit3,
} from 'lucide-react';

export interface SummaryScreenProps {
  readonly onOpenAccountsGuide: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  onOpenAccountsGuide,
}) => {
  const {
    auditResult,
    runScenarioAudit,
    getCurrentScenario,
    userEntries,
    restoreSubmittedEntriesAndReturn,
    returnToWorkspace,
    returnToWelcome,
    setActiveTransactionIndex,
    setActiveTab,
    theme,
    toggleTheme,
  } = useAccountingStore();

  const [filterMode, setFilterMode] = useState<'all' | 'errors' | 'correct'>(
    'all'
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const prefersReduced = useReducedMotion();

  const scenario = getCurrentScenario();

  useEffect(() => {
    if (!auditResult) {
      runScenarioAudit();
    }
  }, [auditResult, runScenarioAudit]);

  if (!auditResult) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 bg-canvas text-ink">
        <div className="text-center space-y-4">
          <p className="text-sm text-ink-secondary">
            Denetim karnesi hazırlanıyor...
          </p>
          <button
            type="button"
            onClick={returnToWelcome}
            className="px-4 py-2 rounded-lg bg-accent text-accent-fg text-xs font-semibold cursor-pointer"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  const effectiveEntries =
    auditResult.submittedEntries &&
    Object.keys(auditResult.submittedEntries).length > 0
      ? auditResult.submittedEntries
      : userEntries;

  const submittedJournalEntries: JournalEntry[] = [];
  scenario.transactions.forEach((tx, idx) => {
    const lines = effectiveEntries[tx.id] || [];
    const validLines = lines.filter(
      (l) => l.accountCode && (l.debit > 0 || l.credit > 0)
    );
    if (validLines.length > 0) {
      submittedJournalEntries.push({
        id: 'entry_' + tx.id,
        transactionId: tx.id,
        entryNo: idx + 1,
        date: tx.date,
        description: tx.description,
        lines: validLines,
      });
    }
  });

  const balanceSheet = deriveBalanceSheet(
    deriveLedger(submittedJournalEntries),
    scenario.establishedDate
  );

  const {
    totalTransactions,
    correctCount,
    incorrectCount,
    scorePercentage,
    balanceErrorsCount,
    transactionResults,
  } = auditResult;

  const filteredAudits = transactionResults.filter((item) => {
    if (filterMode === 'errors') return !item.isValid;
    if (filterMode === 'correct') return item.isValid;
    return true;
  });

  const handleEditTransaction = (txId: string) => {
    const idx = scenario.transactions.findIndex((t) => t.id === txId);
    restoreSubmittedEntriesAndReturn();
    if (idx !== -1) {
      setActiveTransactionIndex(idx);
      setActiveTab('yevmiye');
    }
  };

  const scoreTone =
    scorePercentage >= 85
      ? 'text-credit'
      : scorePercentage >= 50
      ? 'text-warn'
      : 'text-danger';

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={returnToWelcome}
              aria-label="Ana sayfaya dön"
              className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink truncate">
                Denetim Karnesi · {scenario.companyName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAccountsGuide}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>TDHP</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Yazdır</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Temayı değiştir"
              className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-2 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Scorecard */}
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="font-mono text-xs text-ink-muted">
              {scenario.companyName} · {scenario.difficulty}
            </div>
            <div className="flex items-baseline gap-4 tabular-nums">
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`font-sans font-bold text-6xl sm:text-7xl leading-none tracking-[-0.04em] tabular-nums ${scoreTone}`}
              >
                %{scorePercentage}
              </motion.span>
              <span className="text-sm text-ink-secondary">
                {correctCount} / {totalTransactions} yevmiye maddesi doğru
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-ink-secondary tabular-nums">
              <span className="text-credit">Doğru: {correctCount}</span>
              <span className="text-danger">Hatalı/Eksik: {incorrectCount}</span>
              {balanceErrorsCount > 0 && (
                <span className="text-warn">
                  Dengesiz madde: {balanceErrorsCount}
                </span>
              )}
              <span>
                Bilanço:{' '}
                <strong
                  className={
                    balanceSheet.isBalanced ? 'text-credit' : 'text-danger'
                  }
                >
                  {balanceSheet.isBalanced ? 'Aktif = Pasif' : 'Dengesiz'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={restoreSubmittedEntriesAndReturn}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-line-strong bg-surface-2 hover:bg-surface text-xs font-semibold text-ink transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Kayıtlarımı Düzenle</span>
            </button>
            <button
              type="button"
              onClick={returnToWorkspace}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Baştan Çöz</span>
            </button>
          </div>
        </section>

        {/* Transaction Audit Breakdown */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-sans font-semibold text-base text-ink">
              Madde Bazlı Denetim
            </h2>

            <div
              role="tablist"
              aria-label="Madde filtresi"
              className="inline-flex p-1 rounded-lg bg-surface-2 border border-line text-xs font-medium h-auto no-print"
            >
              {(
                [
                  { id: 'all', label: `Tümü (${totalTransactions})` },
                  { id: 'errors', label: `Hatalı (${incorrectCount})` },
                  { id: 'correct', label: `Doğru (${correctCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filterMode === tab.id}
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    filterMode === tab.id
                      ? 'bg-surface text-ink shadow-xs font-semibold'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredAudits.map((audit) => {
              const tx = scenario.transactions.find(
                (t) => t.id === audit.transactionId
              );
              if (!tx) return null;
              const userLines = (effectiveEntries[tx.id] || []).filter(
                (l) => l.accountCode || l.debit > 0 || l.credit > 0
              );
              const isExpanded =
                expandedIds[tx.id] !== undefined
                  ? expandedIds[tx.id]
                  : !audit.isValid;

              return (
                <article
                  key={tx.id}
                  className="rounded-xl border border-line bg-surface overflow-hidden"
                >
                  <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedIds((prev) => ({
                          ...prev,
                          [tx.id]: !isExpanded,
                        }))
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {audit.isValid ? (
                        <CheckCircle2 className="w-4 h-4 text-credit shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-danger shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">
                          #{tx.order} {tx.title}
                        </div>
                        <div className="text-xs text-ink-muted truncate">
                          {tx.date} ·{' '}
                          {audit.isValid
                            ? 'Tam uyumlu'
                            : `${audit.errors.length} fark tespit edildi`}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0 no-print">
                      {!audit.isValid && (
                        <button
                          type="button"
                          onClick={() => handleEditTransaction(tx.id)}
                          className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink-secondary cursor-pointer"
                        >
                          Düzelt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedIds((prev) => ({
                            ...prev,
                            [tx.id]: !isExpanded,
                          }))
                        }
                        aria-label="Detayları aç veya kapat"
                        className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-line space-y-4">
                      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                        {tx.description}
                      </p>

                      {/* Side-by-side User vs Expected */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs tabular-nums">
                        <div className="rounded-lg border border-line bg-surface-2/40 p-3.5 space-y-2">
                          <div className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider">
                            Senin Kaydın
                          </div>
                          {userLines.length > 0 ? (
                            <div className="divide-y divide-line/60">
                              {userLines.map((l, i) => {
                                const def = getAccountByCode(l.accountCode);
                                const isCred = l.credit > 0;
                                return (
                                  <div
                                    key={i}
                                    className="py-1.5 flex items-center justify-between gap-2"
                                  >
                                    <span
                                      className={`truncate ${
                                        isCred ? 'pl-3' : ''
                                      }`}
                                    >
                                      <strong className="text-accent">
                                        {l.accountCode || '---'}
                                      </strong>{' '}
                                      <span className="font-sans text-ink">
                                        {def?.name || 'Seçilmedi'}
                                      </span>
                                    </span>
                                    <span
                                      className={
                                        isCred
                                          ? 'text-credit font-semibold shrink-0'
                                          : 'text-debit font-semibold shrink-0'
                                      }
                                    >
                                      {isCred
                                        ? `A: ${formatCurrency(l.credit)}`
                                        : `B: ${formatCurrency(l.debit)}`}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="font-sans text-ink-muted py-2">
                              Bu işlem boş bırakıldı.
                            </p>
                          )}
                        </div>

                        <div className="rounded-lg border border-credit/25 bg-credit-soft/20 p-3.5 space-y-2">
                          <div className="text-[11px] font-semibold text-credit uppercase tracking-wider">
                            Doğru Yevmiye Kaydı
                          </div>
                          <div className="divide-y divide-line/60">
                            {tx.expectedEntry.lines.map((l, i) => {
                              const def = getAccountByCode(l.accountCode);
                              const isCred = l.credit > 0;
                              return (
                                <div
                                  key={i}
                                  className="py-1.5 flex items-center justify-between gap-2"
                                >
                                  <span
                                    className={`truncate ${
                                      isCred ? 'pl-3' : ''
                                    }`}
                                  >
                                    <strong className="text-accent">
                                      {l.accountCode}
                                    </strong>{' '}
                                    <span className="font-sans text-ink">
                                      {def?.name}
                                    </span>
                                  </span>
                                  <span
                                    className={
                                      isCred
                                        ? 'text-credit font-semibold shrink-0'
                                        : 'text-debit font-semibold shrink-0'
                                    }
                                  >
                                    {isCred
                                      ? `A: ${formatCurrency(l.credit)}`
                                      : `B: ${formatCurrency(l.debit)}`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {tx.expectedEntry.educationalNotes && (
                        <div className="p-3 rounded-lg bg-surface-2/60 border border-line text-xs sm:text-sm text-ink-secondary leading-relaxed">
                          <strong className="text-ink">Açıklama:</strong>{' '}
                          {tx.expectedEntry.educationalNotes}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Compact Final Balance Sheet Snapshot */}
        <section className="rounded-xl border border-line bg-surface p-5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs tabular-nums">
          <div className="space-y-0.5">
            <div className="font-sans font-semibold text-sm text-ink">
              Dönem Sonu Bilanço Özeti
            </div>
            <div className="text-ink-muted">
              Kayıtların sonucunda oluşan toplam varlık ve kaynak durumu
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="text-ink-muted block text-[11px]">
                Aktif Toplamı
              </span>
              <span className="text-debit font-bold text-sm">
                {formatCurrency(balanceSheet.assets.totalAssets)}
              </span>
            </div>
            <div>
              <span className="text-ink-muted block text-[11px]">
                Pasif Toplamı
              </span>
              <span className="text-credit font-bold text-sm">
                {formatCurrency(
                  balanceSheet.liabilities.totalLiabilitiesAndEquity
                )}
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
