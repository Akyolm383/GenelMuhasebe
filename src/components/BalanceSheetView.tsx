import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  useAccountingStore,
  type CustomBalanceItem,
} from '../store/useAccountingStore';
import {
  formatCurrency,
  deriveLedger,
  deriveBalanceSheet,
} from '../core/accountingEngine';
import type { JournalEntry } from '../types/accounting';
import { ACCOUNTS_MAP, ACCOUNTS_LIST } from '../core/accounts';
import {
  CheckCircle2,
  AlertTriangle,
  Eye,
  Edit3,
  Plus,
  Trash2,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

export const BalanceSheetView: React.FC = () => {
  const {
    getBalanceSheet,
    getCurrentScenario,
    balanceViewMode: viewMode,
    setBalanceViewMode: setViewMode,
    practiceAssetItems: userAssetItems,
    setPracticeAssetItems: setUserAssetItems,
    practiceLiabilityItems: userLiabilityItems,
    setPracticeLiabilityItems: setUserLiabilityItems,
  } = useAccountingStore();

  const userBalanceSheet = getBalanceSheet();
  const scenario = getCurrentScenario();

  const expectedJournalEntries: JournalEntry[] = scenario.transactions.map(
    (tx, idx) => ({
      id: 'exp_' + tx.id,
      transactionId: tx.id,
      entryNo: idx + 1,
      date: tx.date,
      description: tx.description,
      lines: tx.expectedEntry.lines.map((l, lIdx) => ({
        id: `exp_l_${idx}_${lIdx}`,
        accountCode: l.accountCode,
        debit: l.debit,
        credit: l.credit,
      })),
    })
  );
  const expectedBalanceSheet = deriveBalanceSheet(
    deriveLedger(expectedJournalEntries),
    scenario.establishedDate
  );

  const hasUserBalanceActivity =
    userBalanceSheet.assets.totalAssets !== 0 ||
    userBalanceSheet.liabilities.totalLiabilitiesAndEquity !== 0;

  const balanceSheet =
    hasUserBalanceActivity || viewMode === 'auto'
      ? userBalanceSheet
      : expectedBalanceSheet;

  const [practiceFeedback, setPracticeFeedback] = useState<{
    isChecked: boolean;
    isCorrect: boolean;
    errors: string[];
  }>({ isChecked: false, isCorrect: false, errors: [] });

  const userTotalAssets = userAssetItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const userTotalLiabilities = userLiabilityItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const assetAccounts = ACCOUNTS_LIST.filter(
    (a) => a.accountClass === 1 || a.accountClass === 2
  );

  const liabilityAccounts = [
    ...ACCOUNTS_LIST.filter(
      (a) =>
        a.accountClass === 3 || a.accountClass === 4 || a.accountClass === 5
    ),
    ...(ACCOUNTS_MAP['590']
      ? []
      : [
          {
            code: '590',
            name: 'Dönem Net Kârı',
            nature: 'PASIF' as const,
            accountClass: 5,
            description: 'Dönem net kârı.',
            normalBalance: 'ALACAK' as const,
            isContra: false,
            statement: 'BILANCO' as const,
            ruleExplanation: 'Öz kaynakları artırır.',
          },
        ]),
    ...(ACCOUNTS_MAP['591']
      ? []
      : [
          {
            code: '591',
            name: 'Dönem Net Zararı (-)',
            nature: 'PASIFI_DUZENLEYICI' as const,
            accountClass: 5,
            description: 'Dönem net zararı.',
            normalBalance: 'BORC' as const,
            isContra: true,
            statement: 'BILANCO' as const,
            ruleExplanation: 'Öz kaynakları azaltır.',
          },
        ]),
  ];

  const getAutoGroupForAsset = (code: string): 'DONEN' | 'DURAN' =>
    code.startsWith('2') ? 'DURAN' : 'DONEN';

  const getAutoGroupForLiability = (
    code: string
  ): 'KVYK' | 'UVYK' | 'OZKAYNAK' => {
    if (code.startsWith('4')) return 'UVYK';
    if (code.startsWith('5')) return 'OZKAYNAK';
    return 'KVYK';
  };

  const handleAddAsset = () => {
    setUserAssetItems((prev) => [
      ...prev,
      {
        id: 'a_' + Math.random().toString(36).substring(2, 8),
        code: '',
        group: 'DONEN',
        amount: 0,
      },
    ]);
  };

  const handleUpdateAsset = (id: string, patch: Partial<CustomBalanceItem>) => {
    setUserAssetItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...patch };
        if (patch.code && !patch.group) {
          updated.group = getAutoGroupForAsset(patch.code);
        }
        return updated;
      })
    );
  };

  const handleAddLiability = () => {
    setUserLiabilityItems((prev) => [
      ...prev,
      {
        id: 'l_' + Math.random().toString(36).substring(2, 8),
        code: '',
        group: 'KVYK',
        amount: 0,
      },
    ]);
  };

  const handleUpdateLiability = (
    id: string,
    patch: Partial<CustomBalanceItem>
  ) => {
    setUserLiabilityItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...patch };
        if (patch.code && !patch.group) {
          updated.group = getAutoGroupForLiability(patch.code);
        }
        return updated;
      })
    );
  };

  const handleAutoFillSolution = () => {
    const assets: CustomBalanceItem[] = [
      ...balanceSheet.assets.currentAssets.items.map((item, idx) => ({
        id: 'sol_c_' + idx,
        code: item.code,
        group: 'DONEN' as const,
        amount: item.amount,
      })),
      ...balanceSheet.assets.nonCurrentAssets.items.map((item, idx) => ({
        id: 'sol_nc_' + idx,
        code: item.code,
        group: 'DURAN' as const,
        amount: item.amount,
      })),
    ];

    const liabilities: CustomBalanceItem[] = [
      ...balanceSheet.liabilities.shortTermLiabilities.items.map(
        (item, idx) => ({
          id: 'sol_st_' + idx,
          code: item.code,
          group: 'KVYK' as const,
          amount: item.amount,
        })
      ),
      ...balanceSheet.liabilities.longTermLiabilities.items.map(
        (item, idx) => ({
          id: 'sol_lt_' + idx,
          code: item.code,
          group: 'UVYK' as const,
          amount: item.amount,
        })
      ),
      ...balanceSheet.liabilities.equity.items.map((item, idx) => ({
        id: 'sol_eq_' + idx,
        code: item.code,
        group: 'OZKAYNAK' as const,
        amount: item.amount,
      })),
    ];

    setUserAssetItems(
      assets.length > 0
        ? assets
        : [{ id: 'a1', code: '100', group: 'DONEN', amount: 0 }]
    );
    setUserLiabilityItems(
      liabilities.length > 0
        ? liabilities
        : [{ id: 'l1', code: '500', group: 'OZKAYNAK', amount: 0 }]
    );
    setPracticeFeedback({ isChecked: false, isCorrect: false, errors: [] });
  };

  const handleResetPractice = () => {
    setUserAssetItems([{ id: 'a1', code: '', group: 'DONEN', amount: 0 }]);
    setUserLiabilityItems([
      { id: 'l1', code: '', group: 'OZKAYNAK', amount: 0 },
    ]);
    setPracticeFeedback({ isChecked: false, isCorrect: false, errors: [] });
  };

  const handleCheckPractice = () => {
    const errors: string[] = [];

    const expectedMap = new Map<
      string,
      { name: string; amount: number; side: 'AKTIF' | 'PASIF'; group: string }
    >();

    balanceSheet.assets.currentAssets.items.forEach((it) =>
      expectedMap.set(it.code, {
        name: it.name,
        amount: it.amount,
        side: 'AKTIF',
        group: 'DONEN',
      })
    );
    balanceSheet.assets.nonCurrentAssets.items.forEach((it) =>
      expectedMap.set(it.code, {
        name: it.name,
        amount: it.amount,
        side: 'AKTIF',
        group: 'DURAN',
      })
    );
    balanceSheet.liabilities.shortTermLiabilities.items.forEach((it) =>
      expectedMap.set(it.code, {
        name: it.name,
        amount: it.amount,
        side: 'PASIF',
        group: 'KVYK',
      })
    );
    balanceSheet.liabilities.longTermLiabilities.items.forEach((it) =>
      expectedMap.set(it.code, {
        name: it.name,
        amount: it.amount,
        side: 'PASIF',
        group: 'UVYK',
      })
    );
    balanceSheet.liabilities.equity.items.forEach((it) =>
      expectedMap.set(it.code, {
        name: it.name,
        amount: it.amount,
        side: 'PASIF',
        group: 'OZKAYNAK',
      })
    );

    const userMap = new Map<
      string,
      { amount: number; side: 'AKTIF' | 'PASIF'; group: string }
    >();

    userAssetItems
      .filter((i) => i.code)
      .forEach((i) => {
        const prev = userMap.get(i.code);
        userMap.set(i.code, {
          amount: (prev?.amount || 0) + (Number(i.amount) || 0),
          side: 'AKTIF',
          group: i.group,
        });
      });

    userLiabilityItems
      .filter((i) => i.code)
      .forEach((i) => {
        const prev = userMap.get(i.code);
        userMap.set(i.code, {
          amount: (prev?.amount || 0) + (Number(i.amount) || 0),
          side: 'PASIF',
          group: i.group,
        });
      });

    expectedMap.forEach((exp, code) => {
      const u = userMap.get(code);
      if (!u) {
        errors.push(
          `Eksik kalem: ${code} ${exp.name} (${exp.side} tarafına ${formatCurrency(exp.amount)} yazılmalı).`
        );
      } else {
        if (u.side !== exp.side) {
          errors.push(
            `${code} ${exp.name}: Yanlış tarafta (${exp.side} tarafında yer almalı).`
          );
        } else if (u.group !== exp.group) {
          errors.push(
            `${code} ${exp.name}: Yanlış grupta (${exp.group} grubunda yer almalı).`
          );
        }
        if (Math.abs(u.amount - exp.amount) > 0.01) {
          errors.push(
            `${code} ${exp.name}: Tutar hatalı (Girilen: ${formatCurrency(u.amount)}, Beklenen: ${formatCurrency(exp.amount)}).`
          );
        }
      }
    });

    userMap.forEach((_, code) => {
      if (!expectedMap.has(code)) {
        const def = ACCOUNTS_MAP[code];
        errors.push(
          `Fazla kalem: ${code} ${def?.name || ''} bu bilançoda yer almıyor.`
        );
      }
    });

    if (Math.abs(userTotalAssets - userTotalLiabilities) > 0.01) {
      errors.push(
        `Bilanço denkliği sağlanmadı: Aktif (${formatCurrency(userTotalAssets)}) ≠ Pasif (${formatCurrency(userTotalLiabilities)}).`
      );
    }

    const ok = errors.length === 0 && expectedMap.size > 0;
    setPracticeFeedback({ isChecked: true, isCorrect: ok, errors });
    if (ok) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    }
  };

  const practiceBalanced =
    Math.abs(userTotalAssets - userTotalLiabilities) < 0.01 &&
    (userTotalAssets !== 0 || userTotalLiabilities !== 0);

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-sans font-semibold text-lg text-ink">
              Bilanço ({scenario.companyName})
            </h1>
            <span
              className={`inline-flex items-center gap-1 text-xs font-mono px-2.5 py-0.5 rounded-md font-medium ${
                (viewMode === 'auto'
                  ? balanceSheet.isBalanced
                  : practiceBalanced)
                  ? 'bg-credit-soft text-credit'
                  : 'bg-danger-soft text-danger'
              }`}
            >
              {(viewMode === 'auto'
                ? balanceSheet.isBalanced
                : practiceBalanced) ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Aktif = Pasif</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Dengesiz</span>
                </>
              )}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary font-mono">
            Tarih: {balanceSheet.date}
          </p>
        </div>

        <div
          role="group"
          aria-label="Bilanço görünüm modu"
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

      {/* AUTO BALANCE SHEET */}
      {viewMode === 'auto' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 tabular-nums">
          {/* AKTİF (VARLIKLAR) */}
          <section className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col justify-between">
            <div>
              <div className="px-5 py-3.5 border-b border-line bg-surface-2/70 flex items-center justify-between">
                <h2 className="font-sans font-semibold text-sm text-ink">
                  Aktif (Varlıklar)
                </h2>
                <span className="font-mono text-xs text-debit font-semibold">
                  1 · 2 Sınıfları
                </span>
              </div>

              <div className="p-5 space-y-6">
                {/* 1. Dönen Varlıklar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-line text-xs font-mono font-semibold text-ink-secondary">
                    <span>I. Dönen Varlıklar</span>
                    <span className="text-ink">
                      {formatCurrency(balanceSheet.assets.currentAssets.total)}
                    </span>
                  </div>
                  {balanceSheet.assets.currentAssets.items.length > 0 ? (
                    <div className="divide-y divide-line/60 text-sm">
                      {balanceSheet.assets.currentAssets.items.map((item) => {
                        const isContra =
                          item.amount < 0 ||
                          Boolean(
                            ACCOUNTS_MAP[item.code]?.nature.startsWith(
                              'DUZENLEYICI'
                            )
                          );
                        return (
                          <div
                            key={item.code}
                            className="py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-xs font-semibold text-accent mr-2">
                                {item.code}
                              </span>
                              <span
                                className={
                                  isContra
                                    ? 'text-warn font-medium'
                                    : 'text-ink'
                                }
                              >
                                {item.name}
                              </span>
                            </div>
                            <span
                              className={`font-mono text-xs font-semibold shrink-0 ${
                                isContra ? 'text-warn' : 'text-ink'
                              }`}
                            >
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-muted py-2">Kayıt yok.</p>
                  )}
                </div>

                {/* 2. Duran Varlıklar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-line text-xs font-mono font-semibold text-ink-secondary">
                    <span>II. Duran Varlıklar</span>
                    <span className="text-ink">
                      {formatCurrency(
                        balanceSheet.assets.nonCurrentAssets.total
                      )}
                    </span>
                  </div>
                  {balanceSheet.assets.nonCurrentAssets.items.length > 0 ? (
                    <div className="divide-y divide-line/60 text-sm">
                      {balanceSheet.assets.nonCurrentAssets.items.map(
                        (item) => {
                          const isContra =
                            item.amount < 0 ||
                            Boolean(
                              ACCOUNTS_MAP[item.code]?.nature.startsWith(
                                'DUZENLEYICI'
                              )
                            );
                          return (
                            <div
                              key={item.code}
                              className="py-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="font-mono text-xs font-semibold text-accent mr-2">
                                  {item.code}
                                </span>
                                <span
                                  className={
                                    isContra
                                      ? 'text-warn font-medium'
                                      : 'text-ink'
                                  }
                                >
                                  {item.name}
                                </span>
                              </div>
                              <span
                                className={`font-mono text-xs font-semibold shrink-0 ${
                                  isContra ? 'text-warn' : 'text-ink'
                                }`}
                              >
                                {formatCurrency(item.amount)}
                              </span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-muted py-2">Kayıt yok.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line-strong bg-surface-2 flex items-center justify-between font-mono text-sm font-bold">
              <span className="text-ink">Aktif Toplamı</span>
              <span className="text-debit">
                {formatCurrency(balanceSheet.assets.totalAssets)}
              </span>
            </div>
          </section>

          {/* PASİF (KAYNAKLAR) */}
          <section className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col justify-between">
            <div>
              <div className="px-5 py-3.5 border-b border-line bg-surface-2/70 flex items-center justify-between">
                <h2 className="font-sans font-semibold text-sm text-ink">
                  Pasif (Kaynaklar)
                </h2>
                <span className="font-mono text-xs text-credit font-semibold">
                  3 · 4 · 5 Sınıfları
                </span>
              </div>

              <div className="p-5 space-y-6">
                {[
                  {
                    title: 'III. Kısa Vadeli Yabancı Kaynaklar',
                    group: balanceSheet.liabilities.shortTermLiabilities,
                  },
                  {
                    title: 'IV. Uzun Vadeli Yabancı Kaynaklar',
                    group: balanceSheet.liabilities.longTermLiabilities,
                  },
                  {
                    title: 'V. Öz Kaynaklar',
                    group: balanceSheet.liabilities.equity,
                  },
                ].map((sec) => (
                  <div key={sec.title} className="space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-line text-xs font-mono font-semibold text-ink-secondary">
                      <span>{sec.title}</span>
                      <span className="text-ink">
                        {formatCurrency(sec.group.total)}
                      </span>
                    </div>
                    {sec.group.items.length > 0 ? (
                      <div className="divide-y divide-line/60 text-sm">
                        {sec.group.items.map((item) => {
                          const isContra =
                            item.amount < 0 ||
                            Boolean(
                              ACCOUNTS_MAP[item.code]?.nature.startsWith(
                                'DUZENLEYICI'
                              )
                            );
                          return (
                            <div
                              key={item.code}
                              className="py-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="font-mono text-xs font-semibold text-accent mr-2">
                                  {item.code}
                                </span>
                                <span
                                  className={
                                    isContra
                                      ? 'text-warn font-medium'
                                      : 'text-ink'
                                  }
                                >
                                  {item.name}
                                </span>
                              </div>
                              <span
                                className={`font-mono text-xs font-semibold shrink-0 ${
                                  isContra ? 'text-warn' : 'text-ink'
                                }`}
                              >
                                {formatCurrency(item.amount)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-muted py-2">Kayıt yok.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line-strong bg-surface-2 flex items-center justify-between font-mono text-sm font-bold">
              <span className="text-ink">Pasif Toplamı</span>
              <span className="text-credit">
                {formatCurrency(
                  balanceSheet.liabilities.totalLiabilitiesAndEquity
                )}
              </span>
            </div>
          </section>
        </div>
      )}

      {/* PRACTICE MODE (Kendin Doldur) */}
      {viewMode === 'practice' && (
        <div className="space-y-4">
          {/* Action Strip */}
          <div className="rounded-xl border border-line bg-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-ink-secondary">
              Düzenleyici hesapları (103, 129, 257, 591) eksi (ör.{' '}
              <code className="font-mono text-warn">-20000</code>) olarak gir.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResetPractice}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-danger hover:bg-danger-soft cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
              <button
                type="button"
                onClick={handleAutoFillSolution}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Örnek Çözümü Yükle</span>
              </button>
              <button
                type="button"
                onClick={handleCheckPractice}
                className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
              >
                Bilançomu Kontrol Et
              </button>
            </div>
          </div>

          {/* Feedback */}
          {practiceFeedback.isChecked && (
            <div
              role="status"
              className={`rounded-xl border p-4 text-xs sm:text-sm ${
                practiceFeedback.isCorrect
                  ? 'bg-credit-soft/60 border-credit/30 text-ink'
                  : 'bg-danger-soft/50 border-danger/30 text-ink'
              }`}
            >
              {practiceFeedback.isCorrect ? (
                <div className="flex items-center gap-2 font-semibold text-credit">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Bilançonun tüm kalemleri ve eşitliği doğrulandı.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-danger">
                    <AlertTriangle className="w-4 h-4" />
                    <span>
                      Tespit edilen farklar ({practiceFeedback.errors.length})
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-ink-secondary">
                    {practiceFeedback.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Two-Column Interactive Builder */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 tabular-nums">
            {/* AKTİF Builder */}
            <section className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-4 py-3 border-b border-line bg-surface-2/60 flex items-center justify-between">
                  <h2 className="font-sans font-semibold text-sm text-ink">
                    Aktif (Varlıklar)
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddAsset}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-accent hover:bg-accent-hover text-accent-fg text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Kalem Ekle</span>
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  {userAssetItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-surface-2/40 border border-line space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Aktif hesabı seç"
                          value={item.code}
                          onChange={(e) =>
                            handleUpdateAsset(item.id, { code: e.target.value })
                          }
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-surface border border-line text-xs font-mono text-ink"
                        >
                          <option value="">Hesap seç...</option>
                          <optgroup label="1 · Dönen Varlıklar">
                            {assetAccounts
                              .filter((a) => a.accountClass === 1)
                              .map((a) => (
                                <option key={a.code} value={a.code}>
                                  {a.code} {a.name}
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="2 · Duran Varlıklar">
                            {assetAccounts
                              .filter((a) => a.accountClass === 2)
                              .map((a) => (
                                <option key={a.code} value={a.code}>
                                  {a.code} {a.name}
                                </option>
                              ))}
                          </optgroup>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setUserAssetItems((prev) =>
                              prev.filter((i) => i.id !== item.id)
                            )
                          }
                          aria-label="Kalemi sil"
                          className="p-2 rounded-lg text-ink-muted hover:text-danger hover:bg-danger-soft cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          aria-label="Aktif grubu"
                          value={item.group}
                          onChange={(e) =>
                            handleUpdateAsset(item.id, {
                              group: e.target.value as 'DONEN' | 'DURAN',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-ink"
                        >
                          <option value="DONEN">Dönen Varlık</option>
                          <option value="DURAN">Duran Varlık</option>
                        </select>

                        <div className="relative">
                          <input
                            type="number"
                            aria-label="Tutar (TL)"
                            value={item.amount === 0 ? '' : item.amount}
                            onChange={(e) =>
                              handleUpdateAsset(item.id, {
                                amount: parseFloat(e.target.value) || 0,
                              })
                            }
                            placeholder="0"
                            className="w-full pr-7 pl-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-xs font-semibold text-right text-ink"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-ink-muted">
                            ₺
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-line bg-surface-2 flex items-center justify-between font-mono text-xs font-bold">
                <span className="text-ink-secondary">Aktif Toplamı</span>
                <span className="text-debit">
                  {formatCurrency(userTotalAssets)}
                </span>
              </div>
            </section>

            {/* PASİF Builder */}
            <section className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-4 py-3 border-b border-line bg-surface-2/60 flex items-center justify-between">
                  <h2 className="font-sans font-semibold text-sm text-ink">
                    Pasif (Kaynaklar)
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddLiability}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-accent hover:bg-accent-hover text-accent-fg text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Kalem Ekle</span>
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  {userLiabilityItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-surface-2/40 border border-line space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Pasif hesabı seç"
                          value={item.code}
                          onChange={(e) =>
                            handleUpdateLiability(item.id, {
                              code: e.target.value,
                            })
                          }
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-surface border border-line text-xs font-mono text-ink"
                        >
                          <option value="">Hesap seç...</option>
                          <optgroup label="3 · Kısa Vadeli Yabancı Kaynaklar">
                            {liabilityAccounts
                              .filter((a) => a.accountClass === 3)
                              .map((a) => (
                                <option key={a.code} value={a.code}>
                                  {a.code} {a.name}
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="4 · Uzun Vadeli Yabancı Kaynaklar">
                            {liabilityAccounts
                              .filter((a) => a.accountClass === 4)
                              .map((a) => (
                                <option key={a.code} value={a.code}>
                                  {a.code} {a.name}
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="5 · Öz Kaynaklar">
                            {liabilityAccounts
                              .filter((a) => a.accountClass === 5)
                              .map((a) => (
                                <option key={a.code} value={a.code}>
                                  {a.code} {a.name}
                                </option>
                              ))}
                          </optgroup>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setUserLiabilityItems((prev) =>
                              prev.filter((i) => i.id !== item.id)
                            )
                          }
                          aria-label="Kalemi sil"
                          className="p-2 rounded-lg text-ink-muted hover:text-danger hover:bg-danger-soft cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          aria-label="Pasif grubu"
                          value={item.group}
                          onChange={(e) =>
                            handleUpdateLiability(item.id, {
                              group: e.target.value as
                                | 'KVYK'
                                | 'UVYK'
                                | 'OZKAYNAK',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-ink"
                        >
                          <option value="KVYK">K.V. Yabancı Kaynak</option>
                          <option value="UVYK">U.V. Yabancı Kaynak</option>
                          <option value="OZKAYNAK">Öz Kaynak</option>
                        </select>

                        <div className="relative">
                          <input
                            type="number"
                            aria-label="Tutar (TL)"
                            value={item.amount === 0 ? '' : item.amount}
                            onChange={(e) =>
                              handleUpdateLiability(item.id, {
                                amount: parseFloat(e.target.value) || 0,
                              })
                            }
                            placeholder="0"
                            className="w-full pr-7 pl-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-xs font-semibold text-right text-ink"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-ink-muted">
                            ₺
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-line bg-surface-2 flex items-center justify-between font-mono text-xs font-bold">
                <span className="text-ink-secondary">Pasif Toplamı</span>
                <span className="text-credit">
                  {formatCurrency(userTotalLiabilities)}
                </span>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
