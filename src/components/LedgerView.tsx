import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  useAccountingStore,
  type PracticeLedgerMovement,
} from '../store/useAccountingStore';
import { formatCurrency, deriveLedger } from '../core/accountingEngine';
import type { JournalEntry } from '../types/accounting';
import { ACCOUNTS_LIST, getAccountByCode } from '../core/accounts';
import { ModalDialog } from './common/ModalDialog';
import {
  Search,
  Eye,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
  X,
  FileText,
  RotateCcw,
  Lock,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export const LedgerView: React.FC = () => {
  const {
    getLedgerAccounts,
    getAllJournalEntries,
    setActiveTransactionIndex,
    setActiveTab,
    getCurrentScenario,
    ledgerViewMode: viewMode,
    setLedgerViewMode: setViewMode,
    practiceLedgerData: practiceData,
    setPracticeLedgerData: setPracticeData,
    practiceAccountCodes,
    setPracticeAccountCodes,
  } = useAccountingStore();

  const [filterQuery, setFilterQuery] = useState('');
  const [filterClass, setFilterClass] = useState<number | 'all'>('all');
  const [isReferenceOpen, setIsReferenceOpen] = useState(true);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [modalSearchQuery, setModalSearchQuery] = useState('');
  const [checkedJournalLines, setCheckedJournalLines] = useState<
    Record<string, boolean>
  >({});

  const userLedgerAccounts = getLedgerAccounts();
  const userJournalEntries = getAllJournalEntries();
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
  const expectedLedgerAccounts = deriveLedger(expectedJournalEntries);

  const hasUserJournal = userJournalEntries.length > 0;
  const displayJournalEntries = hasUserJournal
    ? userJournalEntries
    : expectedJournalEntries;
  const ledgerAccounts =
    userLedgerAccounts.length > 0 ? userLedgerAccounts : expectedLedgerAccounts;

  const [practiceResult, setPracticeResult] = useState<{
    isChecked: boolean;
    isCorrect: boolean;
    errors: string[];
  }>({ isChecked: false, isCorrect: false, errors: [] });

  const displayedAutoAccounts = (
    filterClass === 'all'
      ? ledgerAccounts
      : ledgerAccounts.filter((a) => a.accountClass === filterClass)
  ).filter(
    (acc) =>
      acc.accountCode.includes(filterQuery.trim()) ||
      acc.accountName
        .toLocaleLowerCase('tr-TR')
        .includes(filterQuery.trim().toLocaleLowerCase('tr-TR'))
  );

  const formatNatureLabel = (nature: string) => {
    if (nature.includes('DUZENLEYICI') || nature.includes('DÜZENLEYİCİ')) {
      return 'Düzenleyici (-)';
    }
    if (nature === 'AKTIF') return 'Aktif';
    if (nature === 'PASIF') return 'Pasif';
    if (nature === 'GELIR') return 'Gelir';
    if (nature === 'GIDER') return 'Gider';
    return nature;
  };

  const getNatureBadgeColor = (nature: string) => {
    if (nature.includes('DUZENLEYICI') || nature.includes('DÜZENLEYİCİ')) {
      return 'bg-warn-soft text-warn';
    }
    if (nature === 'AKTIF') return 'bg-debit-soft text-debit';
    if (nature === 'PASIF' || nature === 'GELIR') {
      return 'bg-credit-soft text-credit';
    }
    if (nature === 'GIDER') return 'bg-danger-soft text-danger';
    return 'bg-surface-2 text-ink-secondary';
  };

  const handleMovementClick = (txId: string) => {
    const index = scenario.transactions.findIndex((t) => t.id === txId);
    if (index !== -1) {
      setActiveTransactionIndex(index);
      setActiveTab('yevmiye');
    }
  };

  // --- Practice Actions ---
  const handleAddAccount = (code: string) => {
    if (!practiceAccountCodes.includes(code)) {
      setPracticeAccountCodes([...practiceAccountCodes, code]);
    }
    setPracticeData((prev) => ({
      ...prev,
      [code]: prev[code] || {
        debitMovements: [],
        creditMovements: [],
        debitTotal: '',
        creditTotal: '',
        balance: '',
        direction: 'BORC',
        isClosed: false,
      },
    }));
    setIsAddAccountModalOpen(false);
    setModalSearchQuery('');
  };

  // QoL: Quick post a reference journal line right into the corresponding T-account!
  const handleQuickPostLine = (
    lineKey: string,
    code: string,
    entryNo: number,
    side: 'debit' | 'credit',
    amount: number
  ) => {
    if (!practiceAccountCodes.includes(code)) {
      setPracticeAccountCodes((prev) =>
        prev.includes(code) ? prev : [...prev, code]
      );
    }
    setPracticeData((prev) => {
      const cur = prev[code] || {
        debitMovements: [],
        creditMovements: [],
        debitTotal: '',
        creditTotal: '',
        balance: '',
        direction: 'BORC',
        isClosed: false,
      };
      const newMov: PracticeLedgerMovement = {
        id: 'qp_' + Math.random().toString(36).substring(2, 8),
        entryNo: String(entryNo),
        amount: String(amount),
      };
      return {
        ...prev,
        [code]: {
          ...cur,
          debitMovements:
            side === 'debit'
              ? [...(cur.debitMovements || []), newMov]
              : cur.debitMovements || [],
          creditMovements:
            side === 'credit'
              ? [...(cur.creditMovements || []), newMov]
              : cur.creditMovements || [],
        },
      };
    });
    setCheckedJournalLines((prev) => ({ ...prev, [lineKey]: true }));
  };

  const handleRemoveAccount = (code: string) => {
    setPracticeAccountCodes(practiceAccountCodes.filter((c) => c !== code));
    setPracticeData((prev) => {
      const next = { ...prev };
      delete next[code];
      return next;
    });
  };

  const handleAddMovement = (code: string, side: 'debit' | 'credit') => {
    const newMov: PracticeLedgerMovement = {
      id: 'mov_' + Math.random().toString(36).substring(2, 8),
      entryNo: '',
      amount: '',
    };
    setPracticeData((prev) => {
      const cur = prev[code] || {
        debitMovements: [],
        creditMovements: [],
        debitTotal: '',
        creditTotal: '',
        balance: '',
        direction: 'BORC',
        isClosed: false,
      };
      const listKey = side === 'debit' ? 'debitMovements' : 'creditMovements';
      return {
        ...prev,
        [code]: {
          ...cur,
          [listKey]: [...(cur[listKey] || []), newMov],
        },
      };
    });
  };

  const handleUpdateMovement = (
    code: string,
    side: 'debit' | 'credit',
    movId: string,
    field: 'entryNo' | 'amount',
    val: string
  ) => {
    setPracticeData((prev) => {
      const cur = prev[code];
      if (!cur) return prev;
      const listKey = side === 'debit' ? 'debitMovements' : 'creditMovements';
      return {
        ...prev,
        [code]: {
          ...cur,
          [listKey]: (cur[listKey] || []).map((m) =>
            m.id === movId ? { ...m, [field]: val } : m
          ),
        },
      };
    });
  };

  const handleRemoveMovement = (
    code: string,
    side: 'debit' | 'credit',
    movId: string
  ) => {
    setPracticeData((prev) => {
      const cur = prev[code];
      if (!cur) return prev;
      const listKey = side === 'debit' ? 'debitMovements' : 'creditMovements';
      return {
        ...prev,
        [code]: {
          ...cur,
          [listKey]: (cur[listKey] || []).filter((m) => m.id !== movId),
        },
      };
    });
  };

  const handlePracticeField = (
    code: string,
    field: 'debitTotal' | 'creditTotal' | 'balance' | 'direction' | 'isClosed',
    val: string | boolean
  ) => {
    setPracticeData((prev) => {
      const cur = prev[code] || {
        debitMovements: [],
        creditMovements: [],
        debitTotal: '',
        creditTotal: '',
        balance: '',
        direction: 'BORC',
        isClosed: false,
      };
      return {
        ...prev,
        [code]: {
          ...cur,
          [field]: val,
        },
      };
    });
  };

  const handleFillSolution = () => {
    const codes = ledgerAccounts.map((a) => a.accountCode);
    const filled: typeof practiceData = {};
    ledgerAccounts.forEach((acc) => {
      filled[acc.accountCode] = {
        debitMovements: acc.debitMovements.map((m, i) => ({
          id: `sol_d_${acc.accountCode}_${i}`,
          entryNo: String(m.entryNo),
          amount: String(m.amount),
        })),
        creditMovements: acc.creditMovements.map((m, i) => ({
          id: `sol_c_${acc.accountCode}_${i}`,
          entryNo: String(m.entryNo),
          amount: String(m.amount),
        })),
        debitTotal: String(acc.totalDebit),
        creditTotal: String(acc.totalCredit),
        balance: String(acc.balance),
        direction: acc.balanceDirection,
        isClosed: true,
      };
    });
    setPracticeAccountCodes(codes);
    setPracticeData(filled);
    setPracticeResult({ isChecked: false, isCorrect: false, errors: [] });
  };

  const handleResetPractice = () => {
    setPracticeAccountCodes([]);
    setPracticeData({});
    setCheckedJournalLines({});
    setPracticeResult({ isChecked: false, isCorrect: false, errors: [] });
  };

  const handleCheckPractice = () => {
    const errors: string[] = [];
    const expectedMap = new Map(ledgerAccounts.map((a) => [a.accountCode, a]));

    ledgerAccounts.forEach((exp) => {
      if (!practiceAccountCodes.includes(exp.accountCode)) {
        errors.push(
          `Eksik hesap: ${exp.accountCode} ${exp.accountName} T-cetveli açılmamış.`
        );
      }
    });

    practiceAccountCodes.forEach((code) => {
      const exp = expectedMap.get(code);
      const def = getAccountByCode(code);
      if (!exp) {
        errors.push(
          `Fazla hesap: ${code} ${def?.name || ''} yevmiyede hareket görmemiş.`
        );
        return;
      }

      const entry = practiceData[code];
      if (!entry) return;

      const sumDebMov = (entry.debitMovements || []).reduce(
        (s, m) => s + (parseFloat(m.amount) || 0),
        0
      );
      const sumCredMov = (entry.creditMovements || []).reduce(
        (s, m) => s + (parseFloat(m.amount) || 0),
        0
      );

      if (Math.abs(sumDebMov - exp.totalDebit) > 0.01) {
        errors.push(
          `${code} ${exp.accountName}: Borç hareketleri toplamı ${formatCurrency(exp.totalDebit)} olmalı (girilen: ${formatCurrency(sumDebMov)}).`
        );
      }
      if (Math.abs(sumCredMov - exp.totalCredit) > 0.01) {
        errors.push(
          `${code} ${exp.accountName}: Alacak hareketleri toplamı ${formatCurrency(exp.totalCredit)} olmalı (girilen: ${formatCurrency(sumCredMov)}).`
        );
      }

      const uDebTot = parseFloat(entry.debitTotal) || 0;
      const uCredTot = parseFloat(entry.creditTotal) || 0;
      const uBal = parseFloat(entry.balance) || 0;

      if (Math.abs(uDebTot - exp.totalDebit) > 0.01) {
        errors.push(
          `${code} ${exp.accountName}: Borç alt toplamı hatalı (beklenen: ${formatCurrency(exp.totalDebit)}).`
        );
      }
      if (Math.abs(uCredTot - exp.totalCredit) > 0.01) {
        errors.push(
          `${code} ${exp.accountName}: Alacak alt toplamı hatalı (beklenen: ${formatCurrency(exp.totalCredit)}).`
        );
      }
      if (Math.abs(uBal - exp.balance) > 0.01) {
        errors.push(
          `${code} ${exp.accountName}: Kalan bakiye hatalı (beklenen: ${formatCurrency(exp.balance)}).`
        );
      }
      if (entry.direction !== exp.balanceDirection) {
        errors.push(
          `${code} ${exp.accountName}: Bakiye yönü ${exp.balanceDirection} olmalı.`
        );
      }
      if (!entry.isClosed) {
        errors.push(
          `${code} ${exp.accountName}: Hesabı çift çizgiyle kapatmayı unuttunuz.`
        );
      }
    });

    const ok = errors.length === 0 && practiceAccountCodes.length > 0;
    setPracticeResult({ isChecked: true, isCorrect: ok, errors });
    if (ok) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    }
  };

  const modalAccounts = ACCOUNTS_LIST.filter((acc) => {
    const q = modalSearchQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return true;
    return (
      acc.code.includes(q) ||
      acc.name.toLocaleLowerCase('tr-TR').includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-sans font-semibold text-lg text-ink">
            Büyük Defter (T-Cetveli)
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {viewMode === 'auto'
              ? `${ledgerAccounts.length} hesap yevmiye kayıtlarından otomatik çıkarıldı`
              : `${practiceAccountCodes.length} / ${ledgerAccounts.length} T-hesabı açıldı`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="T-Cetveli görünüm modu"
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

      {/* AUTO MODE */}
      {viewMode === 'auto' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 h-auto">
              {[
                { id: 'all', label: 'Tümü' },
                { id: 1, label: '1 · Dönen' },
                { id: 2, label: '2 · Duran' },
                { id: 3, label: '3 · KVYK' },
                { id: 5, label: '5 · Öz Kaynak' },
                { id: 6, label: '6 · Gelir' },
                { id: 7, label: '7 · Maliyet' },
              ].map((c) => {
                const active = filterClass === c.id;
                return (
                  <button
                    key={String(c.id)}
                    type="button"
                    onClick={() =>
                      setFilterClass(c.id as number | 'all')
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink text-canvas border-ink'
                        : 'bg-surface border-line text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-64">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                aria-label="T-hesaplarında ara"
                placeholder="Hesap ara (100, Kasa...)"
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-mono text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
          </div>

          {/* T-Accounts Grid */}
          {displayedAutoAccounts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 tabular-nums">
              {displayedAutoAccounts.map((acc) => (
                <article
                  key={acc.accountCode}
                  className="rounded-xl border border-line bg-surface p-4 flex flex-col justify-between"
                >
                  <div>
                    {/* T-Header */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-ink/80">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-accent text-sm mr-2">
                          {acc.accountCode}
                        </span>
                        <span className="font-semibold text-sm text-ink truncate">
                          {acc.accountName}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded shrink-0 ${getNatureBadgeColor(
                          acc.nature
                        )}`}
                      >
                        {formatNatureLabel(acc.nature)}
                      </span>
                    </div>

                    {/* T-Columns */}
                    <div className="grid grid-cols-2 divide-x divide-line-strong min-h-[108px] py-2.5 font-mono text-xs">
                      {/* Left: Debit */}
                      <div className="pr-3 space-y-1.5">
                        <div className="text-[10px] text-ink-muted uppercase tracking-wider">
                          Borç
                        </div>
                        {acc.debitMovements.map((m, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleMovementClick(m.transactionId)}
                            title="İlgili yevmiye maddesine git"
                            className="w-full flex items-center justify-between text-left hover:text-accent transition-colors cursor-pointer"
                          >
                            <span className="text-ink-muted text-[11px]">
                              #{m.entryNo}
                            </span>
                            <span className="font-semibold text-debit">
                              {formatCurrency(m.amount)}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Right: Credit */}
                      <div className="pl-3 space-y-1.5">
                        <div className="text-[10px] text-ink-muted uppercase tracking-wider text-right">
                          Alacak
                        </div>
                        {acc.creditMovements.map((m, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleMovementClick(m.transactionId)}
                            title="İlgili yevmiye maddesine git"
                            className="w-full flex items-center justify-between text-left hover:text-accent transition-colors cursor-pointer"
                          >
                            <span className="text-ink-muted text-[11px]">
                              #{m.entryNo}
                            </span>
                            <span className="font-semibold text-credit">
                              {formatCurrency(m.amount)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* T-Totals & Balance */}
                  <div className="pt-2.5 border-t border-line font-mono text-xs space-y-2">
                    <div className="grid grid-cols-2 divide-x divide-line">
                      <div className="pr-3 flex justify-between">
                        <span className="text-ink-muted">Top.</span>
                        <span className="font-semibold text-ink">
                          {formatCurrency(acc.totalDebit)}
                        </span>
                      </div>
                      <div className="pl-3 flex justify-between">
                        <span className="text-ink-muted">Top.</span>
                        <span className="font-semibold text-ink">
                          {formatCurrency(acc.totalCredit)}
                        </span>
                      </div>
                    </div>

                    <div className="px-2.5 py-1.5 rounded-lg bg-surface-2 flex items-center justify-between text-[11px]">
                      <span className="text-ink-secondary">
                        {acc.balanceDirection === 'BORC'
                          ? 'Borç Kalanı'
                          : acc.balanceDirection === 'ALACAK'
                          ? 'Alacak Kalanı'
                          : 'Kapalı (Denk)'}
                      </span>
                      <span
                        className={`font-bold ${
                          acc.balanceDirection === 'BORC'
                            ? 'text-debit'
                            : acc.balanceDirection === 'ALACAK'
                            ? 'text-credit'
                            : 'text-ink-muted'
                        }`}
                      >
                        {formatCurrency(acc.balance)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
              Arama kriterine uyan hesap bulunamadı.
            </div>
          )}
        </div>
      )}

      {/* PRACTICE MODE (Exam Sheet + Interactive Posting Checklist) */}
      {viewMode === 'practice' && (
        <div className="space-y-4">
          {/* Practice Command Toolbar */}
          <div className="rounded-xl border border-line bg-surface p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsReferenceOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface-2/70 hover:bg-surface-2 text-xs font-medium text-ink cursor-pointer"
              >
                {isReferenceOpen ? (
                  <PanelLeftClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                )}
                <span>
                  {isReferenceOpen ? 'Yevmiyeyi Gizle' : 'Yevmiye Referansı'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddAccountModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>T-Cetveli Aç</span>
              </button>
            </div>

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
                onClick={handleFillSolution}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-accent-soft hover:text-accent text-xs font-medium text-ink cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Örnek Çözümü Yükle</span>
              </button>
              <button
                type="button"
                onClick={handleCheckPractice}
                className="px-4 py-1.5 rounded-lg bg-credit text-slate-950 hover:opacity-90 text-xs font-semibold cursor-pointer"
              >
                T-Cetvellerimi Kontrol Et
              </button>
            </div>
          </div>

          {/* Audit Result */}
          {practiceResult.isChecked && (
            <div
              role="status"
              className={`rounded-xl border p-4 text-xs sm:text-sm ${
                practiceResult.isCorrect
                  ? 'bg-credit-soft/60 border-credit/30 text-ink'
                  : 'bg-danger-soft/50 border-danger/30 text-ink'
              }`}
            >
              {practiceResult.isCorrect ? (
                <div className="flex items-center gap-2 font-semibold text-credit">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Tebrikler! Tüm T-cetvelleri, hareketler, bakiyeler ve kapanış
                    çizgileri eksiksiz doğrulandı.
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-danger">
                    <AlertTriangle className="w-4 h-4" />
                    <span>
                      Kontrol sonucu ({practiceResult.errors.length} madde)
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-ink-secondary">
                    {practiceResult.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Split Workbench: Left Reference Journal + Right Interactive T-Accounts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {isReferenceOpen && (
              <aside className="lg:col-span-4 lg:sticky lg:top-[4.5rem] rounded-xl border border-line bg-surface overflow-hidden">
                <div className="px-4 py-3 border-b border-line bg-surface-2/60 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <FileText className="w-3.5 h-3.5 text-accent" />
                    <span>Yevmiye Referansı ({displayJournalEntries.length})</span>
                  </div>
                  <span className="text-[11px] font-mono text-ink-muted">
                    Tıkla = İşaretle
                  </span>
                </div>

                <div className="max-h-[65dvh] overflow-y-auto divide-y divide-line p-3 space-y-3">
                  {displayJournalEntries.map((entry) => (
                    <div key={entry.id} className="pt-2 first:pt-0 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                        <span className="font-semibold text-ink">
                          Madde #{entry.entryNo}
                        </span>
                        <span>{entry.date}</span>
                      </div>

                      <div className="space-y-1 font-mono text-xs tabular-nums">
                        {entry.lines.map((line, lIdx) => {
                          const accDef = getAccountByCode(line.accountCode);
                          const isDebit = line.debit > 0;
                          const amount = isDebit ? line.debit : line.credit;
                          const lineKey = `${entry.id}_${lIdx}`;
                          const isChecked = Boolean(checkedJournalLines[lineKey]);

                          return (
                            <div
                              key={lineKey}
                              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border transition-colors ${
                                isChecked
                                  ? 'bg-credit-soft/30 border-credit/25 opacity-70'
                                  : 'bg-surface-2/50 border-line/70 hover:border-line-strong'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setCheckedJournalLines((prev) => ({
                                    ...prev,
                                    [lineKey]: !prev[lineKey],
                                  }))
                                }
                                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                              >
                                <span
                                  className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                    isChecked
                                      ? 'bg-credit border-credit text-slate-950'
                                      : 'border-line-strong'
                                  }`}
                                >
                                  {isChecked && <Check className="w-3 h-3" />}
                                </span>
                                <span
                                  className={`truncate ${
                                    isChecked ? 'line-through' : ''
                                  } ${isDebit ? 'text-ink' : 'text-ink pl-2'}`}
                                >
                                  <strong
                                    className={
                                      isDebit ? 'text-debit' : 'text-credit'
                                    }
                                  >
                                    {line.accountCode}
                                  </strong>{' '}
                                  <span className="font-sans">
                                    {accDef?.name}
                                  </span>
                                </span>
                              </button>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`font-semibold ${
                                    isDebit ? 'text-debit' : 'text-credit'
                                  }`}
                                >
                                  {formatCurrency(amount)}
                                </span>
                                <button
                                  type="button"
                                  title="Bu satırı doğrudan T-cetveline aktar"
                                  aria-label={`${line.accountCode} hesabına aktar`}
                                  onClick={() =>
                                    handleQuickPostLine(
                                      lineKey,
                                      line.accountCode,
                                      entry.entryNo,
                                      isDebit ? 'debit' : 'credit',
                                      amount
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded bg-surface hover:bg-accent hover:text-accent-fg border border-line text-[10px] font-sans font-medium text-ink-secondary cursor-pointer transition-colors"
                                >
                                  +Aktar
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            )}

            {/* Right Interactive T-Accounts Canvas */}
            <div
              className={
                isReferenceOpen ? 'lg:col-span-8' : 'lg:col-span-12'
              }
            >
              {practiceAccountCodes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line-strong bg-surface p-10 text-center space-y-4">
                  <div className="space-y-1">
                    <h2 className="font-sans font-semibold text-base text-ink">
                      Sınav Kağıdı Hazır
                    </h2>
                    <p className="text-xs sm:text-sm text-ink-secondary max-w-md mx-auto">
                      Soldaki yevmiye kayıtlarına bakarak &ldquo;T-Cetveli Aç&rdquo;
                      butonuyla hesapları kendin oluştur veya satır yanındaki
                      &ldquo;+Aktar&rdquo; ile hızlıca taşı.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddAccountModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>İlk T-Cetvelini Aç</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 tabular-nums">
                  {practiceAccountCodes.map((code) => {
                    const def = getAccountByCode(code);
                    const entry = practiceData[code] || {
                      debitMovements: [],
                      creditMovements: [],
                      debitTotal: '',
                      creditTotal: '',
                      balance: '',
                      direction: 'BORC' as const,
                      isClosed: false,
                    };

                    return (
                      <article
                        key={code}
                        className="rounded-xl border border-line bg-surface p-4 space-y-3"
                      >
                        {/* T-Card Header */}
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-ink/80">
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-accent text-sm mr-2">
                              {code}
                            </span>
                            <span className="font-semibold text-sm text-ink truncate">
                              {def?.name || 'Hesap'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveAccount(code)}
                            aria-label={`${code} hesabını kaldır`}
                            className="p-1 rounded text-ink-muted hover:text-danger hover:bg-danger-soft cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Two Columns: Debit vs Credit Movements */}
                        <div className="grid grid-cols-2 divide-x divide-line-strong gap-0 font-mono text-xs">
                          {/* Debit Side */}
                          <div className="pr-2.5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-wider text-debit font-semibold">
                                Borç (Sol)
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddMovement(code, 'debit')}
                                className="text-[11px] text-accent hover:underline cursor-pointer"
                              >
                                + Ekle
                              </button>
                            </div>
                            <div className="space-y-1.5">
                              {(entry.debitMovements || []).map((m) => (
                                <div
                                  key={m.id}
                                  className="flex items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    value={m.entryNo}
                                    onChange={(e) =>
                                      handleUpdateMovement(
                                        code,
                                        'debit',
                                        m.id,
                                        'entryNo',
                                        e.target.value
                                      )
                                    }
                                    placeholder="#"
                                    aria-label="Madde no"
                                    className="w-9 px-1.5 py-1 rounded bg-surface-2 border border-line text-center text-[11px] text-ink"
                                  />
                                  <input
                                    type="number"
                                    value={m.amount}
                                    onChange={(e) =>
                                      handleUpdateMovement(
                                        code,
                                        'debit',
                                        m.id,
                                        'amount',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Tutar"
                                    aria-label="Borç tutarı"
                                    className="flex-1 min-w-0 px-2 py-1 rounded bg-surface-2 border border-line text-right text-xs text-ink"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveMovement(code, 'debit', m.id)
                                    }
                                    aria-label="Borç hareketini sil"
                                    className="p-0.5 text-ink-muted hover:text-danger cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Credit Side */}
                          <div className="pl-2.5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-wider text-credit font-semibold">
                                Alacak (Sağ)
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAddMovement(code, 'credit')
                                }
                                className="text-[11px] text-accent hover:underline cursor-pointer"
                              >
                                + Ekle
                              </button>
                            </div>
                            <div className="space-y-1.5">
                              {(entry.creditMovements || []).map((m) => (
                                <div
                                  key={m.id}
                                  className="flex items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    value={m.entryNo}
                                    onChange={(e) =>
                                      handleUpdateMovement(
                                        code,
                                        'credit',
                                        m.id,
                                        'entryNo',
                                        e.target.value
                                      )
                                    }
                                    placeholder="#"
                                    aria-label="Madde no"
                                    className="w-9 px-1.5 py-1 rounded bg-surface-2 border border-line text-center text-[11px] text-ink"
                                  />
                                  <input
                                    type="number"
                                    value={m.amount}
                                    onChange={(e) =>
                                      handleUpdateMovement(
                                        code,
                                        'credit',
                                        m.id,
                                        'amount',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Tutar"
                                    aria-label="Alacak tutarı"
                                    className="flex-1 min-w-0 px-2 py-1 rounded bg-surface-2 border border-line text-right text-xs text-ink"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveMovement(code, 'credit', m.id)
                                    }
                                    aria-label="Alacak hareketini sil"
                                    className="p-0.5 text-ink-muted hover:text-danger cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Totals + Balance + Close Double-Underline */}
                        <div
                          className={`pt-2.5 border-t border-line space-y-2.5 ${
                            entry.isClosed ? 'pb-2 double-underline' : ''
                          }`}
                        >
                          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                            <div>
                              <label className="text-[10px] text-ink-muted block mb-1">
                                Borç Toplamı
                              </label>
                              <input
                                type="number"
                                value={entry.debitTotal}
                                onChange={(e) =>
                                  handlePracticeField(
                                    code,
                                    'debitTotal',
                                    e.target.value
                                  )
                                }
                                placeholder="0"
                                className="w-full px-2 py-1.5 rounded-lg bg-surface-2 border border-line text-right text-ink"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-ink-muted block mb-1">
                                Alacak Toplamı
                              </label>
                              <input
                                type="number"
                                value={entry.creditTotal}
                                onChange={(e) =>
                                  handlePracticeField(
                                    code,
                                    'creditTotal',
                                    e.target.value
                                  )
                                }
                                placeholder="0"
                                className="w-full px-2 py-1.5 rounded-lg bg-surface-2 border border-line text-right text-ink"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-12 gap-2 items-end font-mono text-xs">
                            <div className="col-span-5">
                              <label className="text-[10px] text-ink-muted block mb-1">
                                Kalan Bakiye
                              </label>
                              <input
                                type="number"
                                value={entry.balance}
                                onChange={(e) =>
                                  handlePracticeField(
                                    code,
                                    'balance',
                                    e.target.value
                                  )
                                }
                                placeholder="0"
                                className="w-full px-2 py-1.5 rounded-lg bg-surface-2 border border-line text-right text-ink"
                              />
                            </div>
                            <div className="col-span-4">
                              <label className="text-[10px] text-ink-muted block mb-1">
                                Yön
                              </label>
                              <select
                                value={entry.direction}
                                onChange={(e) =>
                                  handlePracticeField(
                                    code,
                                    'direction',
                                    e.target.value
                                  )
                                }
                                className="w-full px-2 py-1.5 rounded-lg bg-surface-2 border border-line text-xs text-ink"
                              >
                                <option value="BORC" className="bg-surface">
                                  Borç
                                </option>
                                <option value="ALACAK" className="bg-surface">
                                  Alacak
                                </option>
                                <option value="DENK" className="bg-surface">
                                  Denk
                                </option>
                              </select>
                            </div>
                            <div className="col-span-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handlePracticeField(
                                    code,
                                    'isClosed',
                                    !entry.isClosed
                                  )
                                }
                                className={`w-full py-1.5 rounded-lg text-[11px] font-sans font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                                  entry.isClosed
                                    ? 'bg-credit-soft text-credit border-credit/40'
                                    : 'bg-surface-2 text-ink-secondary border-line hover:text-ink'
                                }`}
                              >
                                <Lock className="w-3 h-3" />
                                <span>{entry.isClosed ? 'Kapalı' : 'Kapat'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Native <dialog> Modal: Open New T-Account */}
      <ModalDialog
        isOpen={isAddAccountModalOpen}
        onClose={() => setIsAddAccountModalOpen(false)}
        ariaLabel="Yeni T-Cetveli aç"
        maxWidthClass="max-w-lg"
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-sans font-semibold text-base text-ink">
            Yeni T-Cetveli Aç
          </h2>
          <button
            type="button"
            onClick={() => setIsAddAccountModalOpen(false)}
            aria-label="Kapat"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-line bg-surface-2/50">
          <input
            type="text"
            value={modalSearchQuery}
            onChange={(e) => setModalSearchQuery(e.target.value)}
            placeholder="Hesap kodu veya adı ara (100, 153, 320)..."
            autoFocus
            className="w-full px-3 py-2 rounded-lg bg-surface border border-line text-sm font-mono text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="overflow-y-auto max-h-80 divide-y divide-line/60">
          {modalAccounts.map((acc) => {
            const alreadyAdded = practiceAccountCodes.includes(acc.code);
            return (
              <button
                key={acc.code}
                type="button"
                disabled={alreadyAdded}
                onClick={() => handleAddAccount(acc.code)}
                className="w-full px-5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-surface-2/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-accent text-xs mr-2.5">
                    {acc.code}
                  </span>
                  <span className="text-sm font-medium text-ink">
                    {acc.name}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-ink-muted shrink-0">
                  {alreadyAdded ? 'Açık' : '+ Aç'}
                </span>
              </button>
            );
          })}
        </div>
      </ModalDialog>
    </div>
  );
};
