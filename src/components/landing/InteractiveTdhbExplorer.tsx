import React, { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Search } from 'lucide-react';
import { ACCOUNTS_LIST } from '../../core/accounts';

export interface InteractiveTdhbExplorerProps {
  readonly onOpenAccountsGuide: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const CLASS_TABS = [
  { id: 'all', label: 'Tümü', rule: 'Tüm Tekdüzen Hesap Planı sınıfları' },
  {
    id: '1',
    label: '1 · Dönen Varlıklar',
    rule: 'Artışlar Borç, azalışlar Alacak yazılır. Düzenleyici (-) hesaplar ters çalışır.',
  },
  {
    id: '2',
    label: '2 · Duran Varlıklar',
    rule: 'Artışlar Borç, azalışlar Alacak yazılır. 257 Birikmiş Amortisman (-) alacaklı çalışır.',
  },
  {
    id: '3',
    label: '3 · K.V. Yabancı Kaynaklar',
    rule: 'Borç doğduğunda Alacak, ödendiğinde Borç yazılır.',
  },
  {
    id: '5',
    label: '5 · Öz Kaynaklar',
    rule: 'Sermaye ve kâr artışları Alacak, azalışlar Borç yazılır.',
  },
  {
    id: '6',
    label: '6 · Gelir Tablosu',
    rule: 'Gelirler Alacak, indirim ve maliyet hesapları Borç çalışır.',
  },
  {
    id: '7',
    label: '7 · Maliyet Hesapları',
    rule: 'Dönem giderleri Borç tarafına kaydedilir, dönem sonunda devredilir.',
  },
] as const;

export const InteractiveTdhbExplorer: React.FC<
  InteractiveTdhbExplorerProps
> = ({ onOpenAccountsGuide }) => {
  const prefersReduced = useReducedMotion();
  const [selectedClass, setSelectedClass] = useState<string>('1');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeTabMeta =
    CLASS_TABS.find((t) => t.id === selectedClass) || CLASS_TABS[0];

  const accounts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return ACCOUNTS_LIST.filter((acc) => {
      const classMatch =
        selectedClass === 'all' || String(acc.accountClass) === selectedClass;
      if (!classMatch && !q) return false;
      if (!q) return true;
      return (
        acc.code.includes(q) ||
        acc.name.toLocaleLowerCase('tr-TR').includes(q) ||
        acc.ruleExplanation.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [selectedClass, searchQuery]);

  const visibleAccounts = searchQuery.trim() ? accounts : accounts.slice(0, 12);

  return (
    <section
      id="hesap-plani"
      className="py-20 lg:py-28 border-b border-line scroll-mt-16"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-[-0.025em] text-ink">
              Tekdüzen Hesap Planı
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary max-w-xl">
              {activeTabMeta.rule}
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Hesap planında ara"
                placeholder="Hesap ara..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface border border-line text-sm font-mono text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
            <button
              type="button"
              onClick={onOpenAccountsGuide}
              className="px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-2 text-xs font-medium text-ink transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Tam Liste ({ACCOUNTS_LIST.length})
            </button>
          </div>
        </div>

        {/* Class Filter Tabs with Sliding Pill */}
        <div
          role="tablist"
          aria-label="TDHP hesap sınıfları"
          className="flex flex-wrap gap-1.5 h-auto"
        >
          {CLASS_TABS.map((tab) => {
            const isActive = selectedClass === tab.id && !searchQuery.trim();
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setSelectedClass(tab.id);
                  setSearchQuery('');
                }}
                className={`relative isolate px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'text-canvas border-transparent'
                    : 'bg-surface border-line text-ink-secondary hover:text-ink hover:border-line-strong'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="tdhp-class-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-ink z-0"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Clean Architectural Table */}
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-2/60 text-[11px] font-mono text-ink-muted uppercase tracking-wider">
                  <th className="py-3 px-4 w-24">Kod</th>
                  <th className="py-3 px-4">Hesap Adı</th>
                  <th className="py-3 px-4 hidden md:table-cell">İşleyiş Kuralı</th>
                  <th className="py-3 px-4 text-right w-36">Normal Bakiye</th>
                </tr>
              </thead>
              <tbody
                key={`${selectedClass}-${searchQuery}`}
                className="divide-y divide-line/70 text-sm tabular-nums"
              >
                {visibleAccounts.length > 0 ? (
                  visibleAccounts.map((acc, idx) => {
                    const isContra = acc.nature.startsWith('DUZENLEYICI');
                    return (
                      <motion.tr
                        key={acc.code}
                        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: Math.min(idx * 0.02, 0.2),
                          ease: EASE_OUT_EXPO,
                        }}
                        className="hover:bg-surface-2/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                          {acc.code}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-ink">
                            {acc.name}
                          </div>
                          <div className="text-xs text-ink-muted md:hidden mt-0.5">
                            {acc.ruleExplanation}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-ink-secondary hidden md:table-cell max-w-md">
                          {acc.ruleExplanation}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span
                            className={`inline-block font-mono text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap ${
                              isContra
                                ? 'bg-warn-soft text-warn'
                                : acc.normalBalance === 'BORC'
                                ? 'bg-debit-soft text-debit'
                                : 'bg-credit-soft text-credit'
                            }`}
                          >
                            {isContra
                              ? 'Düzenleyici (-)'
                              : acc.normalBalance === 'BORC'
                              ? 'Borç'
                              : 'Alacak'}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 text-center text-sm text-ink-muted"
                    >
                      &ldquo;{searchQuery}&rdquo; ile eşleşen hesap bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!searchQuery.trim() && accounts.length > visibleAccounts.length && (
            <div className="px-4 py-3 border-t border-line bg-surface-2/40 flex items-center justify-between text-xs text-ink-secondary">
              <span>Bu sınıfta toplam {accounts.length} hesap var.</span>
              <button
                type="button"
                onClick={onOpenAccountsGuide}
                className="font-medium text-ink hover:underline cursor-pointer"
              >
                Tümünü Aç
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
};
