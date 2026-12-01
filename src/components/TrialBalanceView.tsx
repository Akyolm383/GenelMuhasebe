import React, { useState } from 'react';
import { useAccountingStore } from '../store/useAccountingStore';
import { formatCurrency } from '../core/accountingEngine';
import { CurrencyInput } from './common/CurrencyInput';
import {
  CheckCircle2,
  AlertTriangle,
  Eye,
  Edit3,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export const TrialBalanceView: React.FC = () => {
  const { getTrialBalance } = useAccountingStore();
  const trialBalance = getTrialBalance();

  const [viewMode, setViewMode] = useState<'auto' | 'practice'>('auto');
  const [practiceRows, setPracticeRows] = useState<
    Record<
      string,
      {
        totalDebit: number;
        totalCredit: number;
        debitBalance: number;
        creditBalance: number;
      }
    >
  >({});

  const [practiceCheckResult, setPracticeCheckResult] = useState<{
    isChecked: boolean;
    errors: string[];
    isCorrect: boolean;
  }>({ isChecked: false, errors: [], isCorrect: false });

  const handlePracticeChange = (
    code: string,
    field: 'totalDebit' | 'totalCredit' | 'debitBalance' | 'creditBalance',
    val: number
  ) => {
    setPracticeRows((prev) => ({
      ...prev,
      [code]: {
        totalDebit: prev[code]?.totalDebit || 0,
        totalCredit: prev[code]?.totalCredit || 0,
        debitBalance: prev[code]?.debitBalance || 0,
        creditBalance: prev[code]?.creditBalance || 0,
        [field]: val,
      },
    }));
  };

  const handleFillExample = () => {
    const filled: typeof practiceRows = {};
    trialBalance.rows.forEach((r) => {
      filled[r.accountCode] = {
        totalDebit: r.totalDebit,
        totalCredit: r.totalCredit,
        debitBalance: r.debitBalance,
        creditBalance: r.creditBalance,
      };
    });
    setPracticeRows(filled);
    setPracticeCheckResult({ isChecked: false, errors: [], isCorrect: false });
  };

  const handleCheckPractice = () => {
    const errors: string[] = [];

    trialBalance.rows.forEach((actualRow) => {
      const user = practiceRows[actualRow.accountCode] || {
        totalDebit: 0,
        totalCredit: 0,
        debitBalance: 0,
        creditBalance: 0,
      };

      if (Math.abs(user.totalDebit - actualRow.totalDebit) > 0.01) {
        errors.push(
          `${actualRow.accountCode} ${actualRow.accountName}: Borç toplamı hatalı (Girilen: ${formatCurrency(user.totalDebit)}, Beklenen: ${formatCurrency(actualRow.totalDebit)}).`
        );
      }
      if (Math.abs(user.totalCredit - actualRow.totalCredit) > 0.01) {
        errors.push(
          `${actualRow.accountCode} ${actualRow.accountName}: Alacak toplamı hatalı (Girilen: ${formatCurrency(user.totalCredit)}, Beklenen: ${formatCurrency(actualRow.totalCredit)}).`
        );
      }
      if (Math.abs(user.debitBalance - actualRow.debitBalance) > 0.01) {
        errors.push(
          `${actualRow.accountCode} ${actualRow.accountName}: Borç bakiyesi hatalı (Girilen: ${formatCurrency(user.debitBalance)}, Beklenen: ${formatCurrency(actualRow.debitBalance)}).`
        );
      }
      if (Math.abs(user.creditBalance - actualRow.creditBalance) > 0.01) {
        errors.push(
          `${actualRow.accountCode} ${actualRow.accountName}: Alacak bakiyesi hatalı (Girilen: ${formatCurrency(user.creditBalance)}, Beklenen: ${formatCurrency(actualRow.creditBalance)}).`
        );
      }
    });

    setPracticeCheckResult({
      isChecked: true,
      errors,
      isCorrect: errors.length === 0,
    });
  };

  const practiceTotals = trialBalance.rows.reduce(
    (acc, r) => {
      const u = practiceRows[r.accountCode];
      if (!u) return acc;
      acc.totalDebit += u.totalDebit || 0;
      acc.totalCredit += u.totalCredit || 0;
      acc.debitBalance += u.debitBalance || 0;
      acc.creditBalance += u.creditBalance || 0;
      return acc;
    },
    { totalDebit: 0, totalCredit: 0, debitBalance: 0, creditBalance: 0 }
  );

  const displayedTotals =
    viewMode === 'practice'
      ? {
          totalDebit: practiceTotals.totalDebit,
          totalCredit: practiceTotals.totalCredit,
          totalDebitBalance: practiceTotals.debitBalance,
          totalCreditBalance: practiceTotals.creditBalance,
        }
      : trialBalance;

  const totalsMatch =
    Math.abs(displayedTotals.totalDebit - displayedTotals.totalCredit) < 0.01;
  const balancesMatch =
    Math.abs(
      displayedTotals.totalDebitBalance - displayedTotals.totalCreditBalance
    ) < 0.01;

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-sans font-semibold text-lg text-ink">
              Geçici Mizan Cetveli
            </h1>
            {trialBalance.rows.length > 0 && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-mono px-2.5 py-0.5 rounded-md font-medium ${
                  trialBalance.isBalanced
                    ? 'bg-credit-soft text-credit'
                    : 'bg-danger-soft text-danger'
                }`}
              >
                {trialBalance.isBalanced ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Dengeli</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Fark var</span>
                  </>
                )}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {trialBalance.rows.length} hareketli TDHP hesabı
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Mizan görünüm modu"
            className="inline-flex p-1 rounded-lg bg-surface-2 border border-line text-xs font-medium h-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('auto')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'auto'
                  ? 'bg-surface text-ink shadow-xs font-semibold'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Otomatik</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('practice')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'practice'
                  ? 'bg-surface text-ink shadow-xs font-semibold'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Kendin Doldur</span>
            </button>
          </div>
        </div>
      </div>

      {/* Practice Action Bar */}
      {viewMode === 'practice' && trialBalance.rows.length > 0 && (
        <div className="rounded-xl border border-line bg-surface p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-ink-secondary">
            T-cetveli sonuçlarına göre her hesabın borç, alacak ve kalan tutarlarını gir.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPracticeRows({});
                setPracticeCheckResult({
                  isChecked: false,
                  errors: [],
                  isCorrect: false,
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
            <button
              type="button"
              onClick={handleFillExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Çözümü Yükle</span>
            </button>
            <button
              type="button"
              onClick={handleCheckPractice}
              className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
            >
              Mizanı Kontrol Et
            </button>
          </div>
        </div>
      )}

      {/* Practice Feedback */}
      {practiceCheckResult.isChecked && viewMode === 'practice' && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-xs sm:text-sm ${
            practiceCheckResult.isCorrect
              ? 'bg-credit-soft/60 border-credit/30 text-ink'
              : 'bg-danger-soft/50 border-danger/30 text-ink'
          }`}
        >
          {practiceCheckResult.isCorrect ? (
            <div className="flex items-center gap-2 font-semibold text-credit">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tüm mizan toplamları ve bakiyeler doğru.</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-danger">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  Tespit edilen farklar ({practiceCheckResult.errors.length})
                </span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-ink-secondary">
                {practiceCheckResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Monograph Table */}
      <div className="rounded-xl border border-line bg-surface overflow-hidden tabular-nums">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-2/80 border-b border-line font-mono text-[11px] font-semibold text-ink-secondary text-center">
                <th
                  colSpan={2}
                  className="py-2.5 px-4 text-left border-r border-line"
                >
                  Hesap
                </th>
                <th colSpan={2} className="py-2.5 px-4 border-r border-line">
                  Tutarlar Toplamı (TL)
                </th>
                <th colSpan={2} className="py-2.5 px-4">
                  Kalanlar / Bakiyeler (TL)
                </th>
              </tr>
              <tr className="bg-surface-2/40 border-b border-line font-mono text-[11px] text-ink-muted uppercase tracking-wider">
                <th className="py-2.5 px-3 w-20 text-center border-r border-line">
                  Kod
                </th>
                <th className="py-2.5 px-4 border-r border-line">Hesap Adı</th>
                <th className="py-2.5 px-3 w-36 text-right border-r border-line">
                  Borç
                </th>
                <th className="py-2.5 px-3 w-36 text-right border-r border-line">
                  Alacak
                </th>
                <th className="py-2.5 px-3 w-36 text-right border-r border-line">
                  Borç Kalan
                </th>
                <th className="py-2.5 px-3 w-36 text-right">Alacak Kalan</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line/70 text-xs font-mono">
              {trialBalance.rows.length > 0 ? (
                trialBalance.rows.map((row) => {
                  if (viewMode === 'practice') {
                    const u = practiceRows[row.accountCode] || {
                      totalDebit: 0,
                      totalCredit: 0,
                      debitBalance: 0,
                      creditBalance: 0,
                    };
                    return (
                      <tr
                        key={row.accountCode}
                        className="hover:bg-surface-2/30"
                      >
                        <td className="py-2 px-3 text-center font-semibold text-accent border-r border-line">
                          {row.accountCode}
                        </td>
                        <td className="py-2 px-4 font-sans font-medium text-ink border-r border-line">
                          {row.accountName}
                        </td>
                        <td className="py-1.5 px-2 border-r border-line">
                          <CurrencyInput
                            value={u.totalDebit}
                            ariaLabel={`${row.accountCode} borç toplamı`}
                            onChange={(v) =>
                              handlePracticeChange(
                                row.accountCode,
                                'totalDebit',
                                v
                              )
                            }
                            className="py-1.5 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-2 border-r border-line">
                          <CurrencyInput
                            value={u.totalCredit}
                            ariaLabel={`${row.accountCode} alacak toplamı`}
                            onChange={(v) =>
                              handlePracticeChange(
                                row.accountCode,
                                'totalCredit',
                                v
                              )
                            }
                            className="py-1.5 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-2 border-r border-line">
                          <CurrencyInput
                            value={u.debitBalance}
                            tone="debit"
                            ariaLabel={`${row.accountCode} borç bakiyesi`}
                            onChange={(v) =>
                              handlePracticeChange(
                                row.accountCode,
                                'debitBalance',
                                v
                              )
                            }
                            className="py-1.5 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <CurrencyInput
                            value={u.creditBalance}
                            tone="credit"
                            ariaLabel={`${row.accountCode} alacak bakiyesi`}
                            onChange={(v) =>
                              handlePracticeChange(
                                row.accountCode,
                                'creditBalance',
                                v
                              )
                            }
                            className="py-1.5 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={row.accountCode}
                      className="hover:bg-surface-2/30 transition-colors"
                    >
                      <td className="py-3 px-3 text-center font-semibold text-accent border-r border-line">
                        {row.accountCode}
                      </td>
                      <td className="py-3 px-4 font-sans font-medium text-ink border-r border-line">
                        {row.accountName}
                      </td>
                      <td className="py-3 px-3 text-right text-ink border-r border-line">
                        {row.totalDebit > 0
                          ? formatCurrency(row.totalDebit)
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right text-ink border-r border-line">
                        {row.totalCredit > 0
                          ? formatCurrency(row.totalCredit)
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right text-debit font-semibold border-r border-line">
                        {row.debitBalance > 0
                          ? formatCurrency(row.debitBalance)
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right text-credit font-semibold">
                        {row.creditBalance > 0
                          ? formatCurrency(row.creditBalance)
                          : '—'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center font-sans text-sm text-ink-muted"
                  >
                    Henüz yevmiye kaydı girilmedi. Yevmiye sekmesinden kayıt
                    eklediğinde mizan otomatik oluşur.
                  </td>
                </tr>
              )}
            </tbody>

            <tfoot>
              <tr className="bg-surface-2 border-t border-line-strong font-mono text-xs font-bold text-ink">
                <td colSpan={2} className="py-3.5 px-4 border-r border-line">
                  Genel Toplam
                </td>
                <td className="py-3.5 px-3 text-right border-r border-line">
                  {formatCurrency(displayedTotals.totalDebit)}
                </td>
                <td className="py-3.5 px-3 text-right border-r border-line">
                  {formatCurrency(displayedTotals.totalCredit)}
                </td>
                <td className="py-3.5 px-3 text-right text-debit border-r border-line">
                  {formatCurrency(displayedTotals.totalDebitBalance)}
                </td>
                <td className="py-3.5 px-3 text-right text-credit">
                  {formatCurrency(displayedTotals.totalCreditBalance)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-line bg-surface-2/40 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-5">
            <span className={totalsMatch ? 'text-credit' : 'text-danger'}>
              Tutarlar: {totalsMatch ? 'Borç = Alacak' : 'Eşit değil'}
            </span>
            <span className={balancesMatch ? 'text-credit' : 'text-danger'}>
              Bakiyeler:{' '}
              {balancesMatch ? 'Borç Kalan = Alacak Kalan' : 'Eşit değil'}
            </span>
          </div>
          <span className="text-ink-muted">
            {viewMode === 'practice' ? 'Alıştırma toplamı' : 'Canlı mizan'}
          </span>
        </div>
      </div>
    </div>
  );
};
