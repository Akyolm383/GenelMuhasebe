import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ModalDialog } from './ModalDialog';
import { useAccountingStore, type ActiveTab } from '../../store/useAccountingStore';
import { ACCOUNTS_LIST } from '../../core/accounts';
import {
  Search,
  FolderOpen,
  BookOpen,
  Calculator,
  Sun,
  Moon,
  Wand2,
  Layers,
  X,
} from 'lucide-react';

export interface CommandPaletteProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onOpenCalculator?: () => void;
  readonly onOpenGenerator?: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Senaryolar' | 'Hızlı İşlemler' | 'TDHP Hesap Planı';
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenCalculator,
  onOpenGenerator,
}) => {
  const {
    currentScreen,
    getAllScenarios,
    startScenario,
    setActiveTab,
    mode,
    setMode,
    theme,
    toggleTheme,
    returnToWelcome,
  } = useAccountingStore();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const scenarios = getAllScenarios();

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    const result: PaletteItem[] = [];

    // 1. Quick Actions
    const actions: PaletteItem[] = [];
    if (currentScreen === 'workspace') {
      const tabs: { id: ActiveTab; label: string }[] = [
        { id: 'yevmiye', label: 'Yevmiye Defterine Geç' },
        { id: 'defterikebir', label: 'Büyük Defter (T-Cetveli) Aç' },
        { id: 'mizan', label: 'Geçici Mizan Tablosunu Aç' },
        { id: 'bilanco', label: 'Bilanço Ekranını Aç' },
      ];
      tabs.forEach((t) => {
        actions.push({
          id: `tab-${t.id}`,
          group: 'Hızlı İşlemler',
          title: t.label,
          subtitle: 'Çalışma sekmesi',
          icon: <Layers className="w-4 h-4 text-accent" />,
          onSelect: () => {
            setActiveTab(t.id);
            onClose();
          },
        });
      });
    }

    if (onOpenCalculator) {
      actions.push({
        id: 'act-calc',
        group: 'Hızlı İşlemler',
        title: 'Hesap Makinesini Aç',
        subtitle: 'Dört işlem, yüzde ve işlem geçmişi',
        icon: <Calculator className="w-4 h-4 text-debit" />,
        onSelect: () => {
          onClose();
          onOpenCalculator();
        },
      });
    }

    if (onOpenGenerator) {
      actions.push({
        id: 'act-gen',
        group: 'Hızlı İşlemler',
        title: 'Özel Çalışma Sorusu Üret',
        subtitle: 'Konu ve zorluk seçerek yeni vaka oluştur',
        icon: <Wand2 className="w-4 h-4 text-credit" />,
        onSelect: () => {
          onClose();
          onOpenGenerator();
        },
      });
    }

    actions.push({
      id: 'act-mode',
      group: 'Hızlı İşlemler',
      title:
        mode === 'ogrenme'
          ? 'Sınav Moduna Geç (İpuçlarını Gizle)'
          : 'Öğrenme Moduna Geç (İpuçlarını Aç)',
      subtitle: `Mevcut mod: ${mode === 'ogrenme' ? 'Öğrenme' : 'Sınav'}`,
      icon: <BookOpen className="w-4 h-4 text-warn" />,
      onSelect: () => {
        setMode(mode === 'ogrenme' ? 'calisma' : 'ogrenme');
        onClose();
      },
    });

    actions.push({
      id: 'act-theme',
      group: 'Hızlı İşlemler',
      title: theme === 'dark' ? 'Açık Temaya Geç' : 'Koyu Temaya Geç',
      subtitle: 'Görünüm tercihi',
      icon:
        theme === 'dark' ? (
          <Sun className="w-4 h-4 text-warn" />
        ) : (
          <Moon className="w-4 h-4 text-ink-secondary" />
        ),
      onSelect: () => {
        toggleTheme();
        onClose();
      },
    });

    if (currentScreen !== 'welcome') {
      actions.push({
        id: 'act-home',
        group: 'Hızlı İşlemler',
        title: 'Ana Sayfaya Dön',
        subtitle: 'Tüm senaryolar ve hesap planı',
        icon: <FolderOpen className="w-4 h-4 text-ink-secondary" />,
        onSelect: () => {
          returnToWelcome();
          onClose();
        },
      });
    }

    // Filter actions
    actions.forEach((a) => {
      if (
        !q ||
        a.title.toLocaleLowerCase('tr-TR').includes(q) ||
        a.subtitle.toLocaleLowerCase('tr-TR').includes(q)
      ) {
        result.push(a);
      }
    });

    // 2. Scenarios
    scenarios.forEach((sc) => {
      const hay = `${sc.companyName} ${sc.title} ${sc.difficulty}`.toLocaleLowerCase('tr-TR');
      if (!q || hay.includes(q)) {
        result.push({
          id: `sc-${sc.id}`,
          group: 'Senaryolar',
          title: sc.companyName,
          subtitle: `${sc.transactions.length} işlem · ${sc.title}`,
          badge: sc.difficulty,
          icon: <FolderOpen className="w-4 h-4 text-accent" />,
          onSelect: () => {
            startScenario(sc.id, mode);
            onClose();
          },
        });
      }
    });

    // 3. TDHP Accounts (show matching accounts — limit to 20 when query empty so list stays crisp)
    const matchedAccounts = ACCOUNTS_LIST.filter(
      (acc) =>
        !q ||
        acc.code.includes(q) ||
        acc.name.toLocaleLowerCase('tr-TR').includes(q) ||
        acc.ruleExplanation.toLocaleLowerCase('tr-TR').includes(q)
    ).slice(0, q ? 30 : 12);

    matchedAccounts.forEach((acc) => {
      result.push({
        id: `acc-${acc.code}`,
        group: 'TDHP Hesap Planı',
        title: `${acc.code} ${acc.name}`,
        subtitle: acc.ruleExplanation,
        badge: acc.normalBalance === 'BORC' ? 'Borç Kalan' : 'Alacak Kalan',
        icon: (
          <span className="font-mono text-xs font-semibold text-accent w-7 text-center">
            {acc.code}
          </span>
        ),
        onSelect: () => {
          // Copy code to clipboard for quick pasting if user clicks an account in palette
          if (navigator.clipboard) {
            navigator.clipboard.writeText(acc.code).catch(() => {});
          }
          onClose();
        },
      });
    });

    return result;
  }, [
    query,
    currentScreen,
    scenarios,
    mode,
    theme,
    onOpenCalculator,
    onOpenGenerator,
    setActiveTab,
    setMode,
    toggleTheme,
    returnToWelcome,
    startScenario,
    onClose,
  ]);

  const safeSelectedIdx =
    items.length === 0 ? 0 : Math.min(selectedIdx, items.length - 1);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-palette-index="${safeSelectedIdx}"]`
    );
    el?.scrollIntoView({ block: 'nearest' });
  }, [safeSelectedIdx, isOpen]);

  const handleCloseClean = () => {
    setQuery('');
    setSelectedIdx(0);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) =>
        items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[safeSelectedIdx]?.onSelect();
    }
  };

  let lastGroup = '';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={handleCloseClean}
      ariaLabel="Hızlı komut ve hesap arama"
      maxWidthClass="max-w-2xl"
    >
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line bg-surface">
        <Search className="w-4 h-4 text-ink-muted shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Hesap kodu (103, 153), senaryo adı veya işlem ara..."
          aria-label="Komut, senaryo veya hesap ara"
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={handleCloseClean}
          aria-label="Kapat"
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={listRef}
        className="overflow-y-auto max-h-[60dvh] p-2 space-y-0.5"
      >
        {items.length === 0 ? (
          <div className="py-12 text-center text-sm text-ink-muted">
            &ldquo;{query}&rdquo; ile eşleşen sonuç yok.
          </div>
        ) : (
          items.map((item, idx) => {
            const showGroupHeader = item.group !== lastGroup;
            lastGroup = item.group;
            const isSelected = idx === safeSelectedIdx;

            return (
              <React.Fragment key={item.id}>
                {showGroupHeader && (
                  <div className="px-3 pt-3 pb-1 text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider">
                    {item.group}
                  </div>
                )}
                <button
                  type="button"
                  data-palette-index={idx}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={item.onSelect}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft text-ink'
                      : 'text-ink hover:bg-surface-2/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0 flex items-center justify-center">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-ink-muted truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  {item.badge && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface-2 text-ink-secondary shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-line bg-surface-2/50 flex items-center justify-between text-[11px] font-mono text-ink-muted">
        <span>↑↓ Gezin · Enter Seç · Esc Kapat</span>
        <span>TDHP kodu seçildiğinde panoya kopyalanır</span>
      </div>
    </ModalDialog>
  );
};
