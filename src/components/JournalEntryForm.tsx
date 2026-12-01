import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useAccountingStore } from '../store/useAccountingStore';
import { AccountSelect } from './common/AccountSelect';
import { CurrencyInput } from './common/CurrencyInput';
import { getAccountByCode } from '../core/accounts';
import { formatCurrency } from '../core/accountingEngine';
import {
  Plus,
  X,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Eye,
  EyeOff,
  Calculator,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export interface JournalEntryFormProps {
  readonly onOpenCalculator?: () => void;
  readonly onOpenAccountsGuide?: () => void;
}

export const JournalEntryForm: React.FC<JournalEntryFormProps> = ({
  onOpenCalculator,
  onOpenAccountsGuide,
}) => {
  const {
    getActiveTransaction,
    getLinesForActiveTransaction,
    getValidationForActiveTransaction,
    getLedgerAccounts,
    addLine,
    removeLine,
    updateLine,
    resetLinesForTransaction,
    autoFillCorrectSolution,
    requestNextHint,
    finishScenarioAndShowSummary,
    setActiveTab,
    setLedgerViewMode,
    setBalanceViewMode,
    mode,
    activeTransactionIndex,
    setActiveTransactionIndex,
    getCurrentScenario,
    userEntries,
  } = useAccountingStore();

  const activeTx = getActiveTransaction();
  const lines = getLinesForActiveTransaction();
  const validation = getValidationForActiveTransaction();
  const scenario = getCurrentScenario();
  const ledgerAccounts = getLedgerAccounts();

  const totalTx = scenario.transactions.length;
  const hasPrevTx = activeTransactionIndex > 0;
  const hasNextTx = activeTransactionIndex < totalTx - 1;

  const [revealedHintTxId, setRevealedHintTxId] = useState<string | null>(null);
  const [showLiveTPreview, setShowLiveTPreview] = useState<boolean>(true);
  const prefersReduced = useReducedMotion();
  const showExpectedHints = revealedHintTxId === activeTx.id;

  // Shortcut: Alt+Enter adds a new journal line quickly
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'Enter') {
        e.preventDefault();
        addLine(activeTx.id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTx.id, addLine]);

  const totalDebit = lines.reduce((sum, l) => sum + (l.debit || 0), 0);
  const totalCredit = lines.reduce((sum, l) => sum + (l.credit || 0), 0);
  const diff = Math.round((totalDebit - totalCredit) * 100) / 100;
  const isEntryBalanced =
    totalDebit > 0 && Math.abs(totalDebit - totalCredit) < 0.01;

  const expectedDebitTotal = activeTx.expectedEntry.lines.reduce(
    (sum, l) => sum + (l.debit || 0),
    0
  );
  const kdvLine = activeTx.expectedEntry.lines.find(
    (l) => l.accountCode === '191' || l.accountCode === '391'
  );
  const kdvAmount = kdvLine ? kdvLine.debit || kdvLine.credit : 0;
  const baseAmount =
    kdvAmount > 0
      ? Math.max(0, expectedDebitTotal - kdvAmount)
      : activeTx.amount || expectedDebitTotal;

  const handleDebitChange = (lineId: string, val: number) => {
    updateLine(activeTx.id, lineId, {
      debit: val,
      credit: val > 0 ? 0 : 0,
    });
  };

  const handleCreditChange = (lineId: string, val: number) => {
    updateLine(activeTx.id, lineId, {
      credit: val,
      debit: val > 0 ? 0 : 0,
    });
  };

  // Affected accounts for live T-account mini preview
  const activeAccountCodes = Array.from(
    new Set(
      lines
        .map((l) => l.accountCode)
        .filter((code): code is string => Boolean(code))
    )
  );

  const previewAccounts = activeAccountCodes.map((code) => {
    const existing = ledgerAccounts.find((a) => a.accountCode === code);
    if (existing) return existing;
    const accDef = getAccountByCode(code);
    const d = lines
      .filter((l) => l.accountCode === code)
      .reduce((s, l) => s + (l.debit || 0), 0);
    const c = lines
      .filter((l) => l.accountCode === code)
      .reduce((s, l) => s + (l.credit || 0), 0);
    return {
      accountCode: code,
      accountName: accDef?.name || 'Hesap',
      totalDebit: d,
      totalCredit: c,
      balance: Math.abs(d - c),
      balanceDirection: d > c ? 'BORC' : c > d ? 'ALACAK' : 'DENK',
    };
  });

  const hasAnyInput = lines.some(
    (l) => l.accountCode || l.debit > 0 || l.credit > 0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT PANE (4 Cols, Sticky on Desktop): Question Brief ALWAYS Visible */}
      <aside className="lg:col-span-4 lg:sticky lg:top-[4.5rem] space-y-4">
        {/* Compact Transaction Navigator */}
        <div className="rounded-xl border border-line bg-surface p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              İşlem {activeTx.order} / {totalTx} · {activeTx.date}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasPrevTx}
                onClick={() =>
                  setActiveTransactionIndex(activeTransactionIndex - 1)
                }
                aria-label="Önceki işlem"
                title="Önceki işlem (Alt+←)"
                className="p-1.5 rounded-lg border border-line text-ink-secondary hover:text-ink hover:bg-surface-2 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={!hasNextTx}
                onClick={() =>
                  setActiveTransactionIndex(activeTransactionIndex + 1)
                }
                aria-label="Sonraki işlem"
                title="Sonraki işlem (Alt+→)"
                className="p-1.5 rounded-lg border border-line text-ink-secondary hover:text-ink hover:bg-surface-2 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Numbered Transaction Stepper Chips */}
          <div className="flex flex-wrap gap-1.5">
            {scenario.transactions.map((tx, idx) => {
              const isCurrent = idx === activeTransactionIndex;
              const txLines = userEntries[tx.id] || [];
              const hasData = txLines.some(
                (l) => l.accountCode && (l.debit > 0 || l.credit > 0)
              );
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setActiveTransactionIndex(idx)}
                  title={`#${tx.order} ${tx.title}`}
                  className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isCurrent
                      ? 'bg-accent text-accent-fg'
                      : hasData
                      ? 'bg-credit-soft text-credit border border-credit/30'
                      : 'bg-surface-2 text-ink-secondary hover:text-ink'
                  }`}
                >
                  {tx.order}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Brief Card */}
        <motion.section
          key={activeTx.id}
          initial={prefersReduced ? false : { opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-line bg-surface p-5 space-y-4"
        >
          <div className="space-y-2">
            <h1 className="font-sans font-semibold text-lg text-ink leading-snug">
              {activeTx.title}
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {activeTx.description}
            </p>
          </div>

          {/* Concise Monetary Reference Strip */}
          <div className="grid grid-cols-2 gap-3 pt-3.5 border-t border-line font-mono text-xs tabular-nums">
            <div>
              <div className="text-ink-muted text-[11px]">İşlem Tutarı</div>
              <div className="text-ink font-semibold text-sm mt-0.5">
                {formatCurrency(baseAmount)}
              </div>
            </div>
            <div>
              <div className="text-ink-muted text-[11px]">
                {kdvAmount > 0 ? 'KDV Tutarı' : 'Toplam Yevmiye'}
              </div>
              <div className="text-ink font-semibold text-sm mt-0.5">
                {formatCurrency(kdvAmount > 0 ? kdvAmount : expectedDebitTotal)}
              </div>
            </div>
          </div>

          {/* Learning Mode Hint Controls (Hidden in Exam Mode) */}
          {mode === 'ogrenme' && (
            <div className="pt-3.5 border-t border-line space-y-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => requestNextHint(activeTx.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Adım İpucu</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHintTxId(showExpectedHints ? null : activeTx.id)
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-2 hover:bg-surface-2/80 text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {showExpectedHints ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>{showExpectedHints ? 'Hesapları Gizle' : 'Hesap İpucu'}</span>
                </button>
              </div>

              {showExpectedHints && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="p-3 rounded-lg bg-surface-2/70 border border-line space-y-1.5 font-mono text-xs"
                >
                  {activeTx.expectedEntry.lines.map((exp, i) => {
                    const def = getAccountByCode(exp.accountCode);
                    const isDebit = exp.debit > 0;
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="text-ink truncate">
                          {exp.accountCode} {def?.name}
                        </span>
                        <span
                          className={`font-semibold shrink-0 ${
                            isDebit ? 'text-debit' : 'text-credit'
                          }`}
                        >
                          {isDebit ? 'BORÇ' : 'ALACAK'}
                        </span>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          )}
        </motion.section>

        {/* Live T-Account Preview (Collapsible) */}
        {previewAccounts.length > 0 && (
          <section className="rounded-xl border border-line bg-surface overflow-hidden">
            <div className="px-4 py-2.5 border-b border-line flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowLiveTPreview((v) => !v)}
                className="text-xs font-semibold text-ink cursor-pointer"
              >
                Etkilenen T-Hesapları ({previewAccounts.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setLedgerViewMode('practice');
                  setActiveTab('defterikebir');
                }}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                Kendin Doldur
              </button>
            </div>

            {showLiveTPreview && (
              <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 font-mono text-xs tabular-nums">
                {previewAccounts.slice(0, 4).map((acc) => (
                  <div
                    key={acc.accountCode}
                    className="p-2.5 rounded-lg bg-surface-2/50 border border-line"
                  >
                    <div className="text-center font-semibold text-ink pb-1 border-b border-line-strong truncate">
                      {acc.accountCode} {acc.accountName}
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-line pt-1.5 text-[11px]">
                      <div className="pr-2">
                        <span className="text-ink-muted block">Borç</span>
                        <span className="text-debit font-semibold">
                          {acc.totalDebit > 0
                            ? formatCurrency(acc.totalDebit)
                            : '—'}
                        </span>
                      </div>
                      <div className="pl-2 text-right">
                        <span className="text-ink-muted block">Alacak</span>
                        <span className="text-credit font-semibold">
                          {acc.totalCredit > 0
                            ? formatCurrency(acc.totalCredit)
                            : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </aside>

      {/* RIGHT PANE (8 Cols): Precision Journal Entry Grid */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
          {/* Table Header Bar */}
          <div className="px-4 sm:px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-sans font-semibold text-sm sm:text-base text-ink">
                Yevmiye Maddesi #{String(activeTx.order).padStart(2, '0')}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {onOpenCalculator && (
                <button
                  type="button"
                  onClick={onOpenCalculator}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Hesap Makinesi</span>
                </button>
              )}
              {onOpenAccountsGuide && (
                <button
                  type="button"
                  onClick={onOpenAccountsGuide}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface-2/60 hover:bg-surface-2 text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>TDHP</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => addLine(activeTx.id)}
                title="Yeni satır ekle (Alt+Enter)"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Satır Ekle</span>
              </button>
            </div>
          </div>

          {/* Desktop Ledger Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-2/60 border-b border-line font-mono text-[11px] text-ink-muted uppercase tracking-wider">
                  <th className="py-2.5 px-4 w-16">Yön</th>
                  <th className="py-2.5 px-3">TDHP Hesabı</th>
                  <th className="py-2.5 px-3 text-right w-44">Borç (TL)</th>
                  <th className="py-2.5 px-3 text-right w-44">Alacak (TL)</th>
                  <th className="py-2.5 px-3 text-center w-12">
                    <span className="sr-only">Sil</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {lines.map((line, index) => {
                  const isDebit = line.debit > 0;
                  const isCredit = line.credit > 0;
                  const showBalanceDebit =
                    diff < -0.009 && line.debit === 0 && line.credit === 0;
                  const showBalanceCredit =
                    diff > 0.009 && line.debit === 0 && line.credit === 0;

                  return (
                    <tr
                      key={line.id}
                      className="hover:bg-surface-2/30 transition-colors"
                    >
                      <td className="py-2.5 px-4 align-top pt-3.5">
                        <span
                          className={`inline-flex items-center justify-center w-9 py-1 rounded font-mono text-[11px] font-semibold ${
                            isDebit
                              ? 'bg-debit-soft text-debit'
                              : isCredit
                              ? 'bg-credit-soft text-credit'
                              : 'bg-surface-2 text-ink-muted'
                          }`}
                        >
                          {isDebit ? 'B' : isCredit ? 'A' : index + 1}
                        </span>
                      </td>

                      <td
                        className={`py-2.5 px-3 align-top transition-all ${
                          isCredit ? 'pl-8' : ''
                        }`}
                      >
                        <AccountSelect
                          value={line.accountCode}
                          onChange={(code) =>
                            updateLine(activeTx.id, line.id, {
                              accountCode: code,
                            })
                          }
                        />
                      </td>

                      <td className="py-2.5 px-3 align-top">
                        <div className="space-y-1">
                          <CurrencyInput
                            value={line.debit}
                            tone="debit"
                            ariaLabel={`Satır ${index + 1} Borç tutarı`}
                            onChange={(val) => handleDebitChange(line.id, val)}
                          />
                          {showBalanceDebit && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDebitChange(line.id, Math.abs(diff))
                              }
                              className="w-full text-right text-[11px] font-mono text-debit hover:underline cursor-pointer"
                            >
                              +{formatCurrency(Math.abs(diff))} dengele
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 align-top">
                        <div className="space-y-1">
                          <CurrencyInput
                            value={line.credit}
                            tone="credit"
                            ariaLabel={`Satır ${index + 1} Alacak tutarı`}
                            onChange={(val) => handleCreditChange(line.id, val)}
                          />
                          {showBalanceCredit && (
                            <button
                              type="button"
                              onClick={() => handleCreditChange(line.id, diff)}
                              className="w-full text-right text-[11px] font-mono text-credit hover:underline cursor-pointer"
                            >
                              +{formatCurrency(diff)} dengele
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-2 text-center align-top pt-3.5">
                        <button
                          type="button"
                          onClick={() => removeLine(activeTx.id, line.id)}
                          aria-label={`Satır ${index + 1} sil`}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-danger-soft transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-surface-2/70 border-t border-line font-mono text-xs font-semibold tabular-nums">
                  <td colSpan={2} className="py-3 px-4 text-ink-secondary">
                    {Math.abs(diff) > 0.009 ? (
                      <span className="text-danger">
                        Fark: {formatCurrency(Math.abs(diff))} (
                        {diff > 0 ? 'Alacak eksik' : 'Borç eksik'})
                      </span>
                    ) : totalDebit > 0 ? (
                      <span className="text-credit">Borç = Alacak eşit</span>
                    ) : (
                      <span>Toplam</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right text-debit">
                    {formatCurrency(totalDebit)}
                  </td>
                  <td className="py-3 px-3 text-right text-credit">
                    {formatCurrency(totalCredit)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Card Rows (< md) */}
          <div className="md:hidden p-3 space-y-3">
            {lines.map((line, index) => {
              const isDebit = line.debit > 0;
              const isCredit = line.credit > 0;
              const showBalanceDebit =
                diff < -0.009 && line.debit === 0 && line.credit === 0;
              const showBalanceCredit =
                diff > 0.009 && line.debit === 0 && line.credit === 0;

              return (
                <div
                  key={line.id}
                  className="p-3.5 rounded-xl border border-line bg-surface-2/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                        isDebit
                          ? 'bg-debit-soft text-debit'
                          : isCredit
                          ? 'bg-credit-soft text-credit'
                          : 'bg-surface-2 text-ink-muted'
                      }`}
                    >
                      {isDebit
                        ? 'BORÇ'
                        : isCredit
                        ? 'ALACAK'
                        : `SATIR ${index + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLine(activeTx.id, line.id)}
                      aria-label={`Satır ${index + 1} sil`}
                      className="p-1.5 text-ink-muted hover:text-danger rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <AccountSelect
                    value={line.accountCode}
                    onChange={(code) =>
                      updateLine(activeTx.id, line.id, { accountCode: code })
                    }
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-debit font-medium block">
                        Borç (TL)
                      </span>
                      <CurrencyInput
                        value={line.debit}
                        tone="debit"
                        ariaLabel={`Satır ${index + 1} Borç`}
                        onChange={(val) => handleDebitChange(line.id, val)}
                      />
                      {showBalanceDebit && (
                        <button
                          type="button"
                          onClick={() =>
                            handleDebitChange(line.id, Math.abs(diff))
                          }
                          className="text-[11px] font-mono text-debit hover:underline cursor-pointer"
                        >
                          +{formatCurrency(Math.abs(diff))} dengele
                        </button>
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-credit font-medium block">
                        Alacak (TL)
                      </span>
                      <CurrencyInput
                        value={line.credit}
                        tone="credit"
                        ariaLabel={`Satır ${index + 1} Alacak`}
                        onChange={(val) => handleCreditChange(line.id, val)}
                      />
                      {showBalanceCredit && (
                        <button
                          type="button"
                          onClick={() => handleCreditChange(line.id, diff)}
                          className="text-[11px] font-mono text-credit hover:underline cursor-pointer"
                        >
                          +{formatCurrency(diff)} dengele
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Mobile Totals Strip */}
            <div className="p-3 rounded-lg bg-surface-2 flex items-center justify-between font-mono text-xs tabular-nums">
              <span className="text-debit font-semibold">
                B: {formatCurrency(totalDebit)}
              </span>
              <span className="text-credit font-semibold">
                A: {formatCurrency(totalCredit)}
              </span>
            </div>
          </div>

          {/* Bottom Utility Row inside Table Card */}
          <div className="px-4 sm:px-5 py-3 border-t border-line bg-surface flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => resetLinesForTransaction(activeTx.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-danger hover:bg-danger-soft transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>

              {mode === 'ogrenme' && (
                <button
                  type="button"
                  onClick={() => autoFillCorrectSolution(activeTx.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink-secondary transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Doğru Çözümü Doldur</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasNextTx ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTransactionIndex(activeTransactionIndex + 1)
                  }
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    validation.isValid && isEntryBalanced
                      ? 'bg-credit text-slate-950 hover:opacity-90'
                      : 'bg-surface-2 hover:bg-surface-2/80 text-ink border border-line-strong'
                  }`}
                >
                  {validation.isValid && isEntryBalanced
                    ? 'Doğrulandı · Sonraki İşlem'
                    : 'Sonraki İşlem'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setLedgerViewMode('practice');
                      setActiveTab('defterikebir');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-line-strong bg-surface-2 hover:bg-surface text-xs font-medium text-ink transition-colors cursor-pointer"
                  >
                    T-Cetvelini Doldur
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBalanceViewMode('practice');
                      setActiveTab('bilanco');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-line-strong bg-surface-2 hover:bg-surface text-xs font-medium text-ink transition-colors cursor-pointer"
                  >
                    Bilançoyu Doldur
                  </button>
                  <button
                    type="button"
                    onClick={finishScenarioAndShowSummary}
                    className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Görevi Bitir ve Karne Al
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Live Validation Feedback Strip (Clean, Actionable, Non-Intrusive) */}
        <AnimatePresence>
          {hasAnyInput && (
            <motion.div
              key={validation.isValid ? 'valid' : 'invalid'}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className={`rounded-xl border p-4 text-sm space-y-2 ${
                validation.isValid
                  ? 'bg-credit-soft/60 border-credit/30 text-ink'
                  : validation.diagnostics.some(
                      (d) => d.type !== 'CORRECT'
                    )
                  ? 'bg-danger-soft/50 border-danger/30 text-ink'
                  : 'bg-warn-soft/50 border-warn/30 text-ink'
              }`}
            >
              {validation.isValid ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-credit text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Yevmiye kaydı doğru ve dengeli.</span>
                  </div>
                  {activeTx.expectedEntry.educationalNotes && (
                    <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed pl-6">
                      {activeTx.expectedEntry.educationalNotes}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-xs uppercase font-mono tracking-wider text-ink">
                    <AlertTriangle className="w-4 h-4 text-warn shrink-0" />
                    <span>
                      Kontrol Notları (
                      {validation.diagnostics.length ||
                        validation.generalMessages.length}
                      )
                    </span>
                  </div>
                  <ul className="space-y-1.5 pl-6 list-disc text-xs sm:text-sm text-ink-secondary">
                    {validation.diagnostics.map((diag, i) => (
                      <li key={i} className="leading-relaxed">
                        <span className="font-medium text-ink">
                          {diag.message}
                        </span>
                        {diag.pedagogicalTip ? ` ${diag.pedagogicalTip}` : ''}
                      </li>
                    ))}
                    {validation.diagnostics.length === 0 &&
                      validation.generalMessages.map((msg, i) => (
                        <li key={`g-${i}`} className="leading-relaxed">
                          {msg}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
