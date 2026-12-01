import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { createPortal } from 'react-dom';
import { ACCOUNTS_LIST, getAccountByCode } from '../../core/accounts';
import { ChevronDown, Search, Check } from 'lucide-react';

export interface AccountSelectProps {
  readonly value: string;
  readonly onChange: (accountCode: string) => void;
  readonly onSelectComplete?: () => void;
  readonly placeholder?: string;
  readonly compact?: boolean;
}

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

export const AccountSelect: React.FC<AccountSelectProps> = ({
  value,
  onChange,
  onSelectComplete,
  placeholder = 'Kod veya hesap adı yaz (örn: 153)...',
  compact = false,
}) => {
  const listboxId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState<DropdownPosition>({
    top: 0,
    left: 0,
    width: 380,
    openUpward: false,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedAccount = value ? getAccountByCode(value) : undefined;

  const filteredAccounts = useMemo(() => {
    const q = searchTerm.trim().toLocaleLowerCase('tr-TR');
    if (!q) return ACCOUNTS_LIST;

    return ACCOUNTS_LIST.filter(
      (acc) =>
        acc.code.includes(q) ||
        acc.name.toLocaleLowerCase('tr-TR').includes(q) ||
        acc.description.toLocaleLowerCase('tr-TR').includes(q)
    ).sort((a, b) => {
      const aExact = a.code === q ? 0 : a.code.startsWith(q) ? 1 : 2;
      const bExact = b.code === q ? 0 : b.code.startsWith(q) ? 1 : 2;
      if (aExact !== bExact) return aExact - bExact;
      return a.code.localeCompare(b.code);
    });
  }, [searchTerm]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownHeight = 330;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const openUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
    const width = Math.min(Math.max(rect.width, 360), window.innerWidth - 24);

    let left = rect.left;
    if (left + width > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - width - 12);
    }

    setPosition({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      openUpward,
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      updatePosition();
      inputRef.current?.focus();
    }, 10);

    const handleScrollOrResize = () => updatePosition();
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
    setSearchTerm('');
    if (onSelectComplete) {
      onSelectComplete();
    } else {
      triggerRef.current?.focus();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredAccounts.length === 0 ? 0 : (prev + 1) % filteredAccounts.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredAccounts.length === 0
          ? 0
          : (prev - 1 + filteredAccounts.length) % filteredAccounts.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredAccounts[activeIndex];
      if (target) handleSelect(target.code);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filteredAccounts.length - 1));
    }
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(true);
    } else if (/^[0-9a-zA-ZçğıöşüÇĞİÖŞÜ]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typing directly on focused button opens & pre-fills search!
      e.preventDefault();
      setSearchTerm(e.key);
      setIsOpen(true);
    }
  };

  const getShortNature = (nature: string) => {
    if (nature.includes('DUZENLEYICI')) return '(-) Düzenleyici';
    if (nature === 'AKTIF') return 'Aktif';
    if (nature === 'PASIF') return 'Pasif';
    if (nature === 'GELIR') return 'Gelir';
    if (nature === 'GIDER') return 'Gider';
    return nature;
  };

  const getNatureColor = (nature: string) => {
    if (nature.includes('DUZENLEYICI')) return 'text-warn bg-warn-soft';
    if (nature === 'AKTIF') return 'text-debit bg-debit-soft';
    if (nature === 'PASIF') return 'text-credit bg-credit-soft';
    if (nature === 'GELIR') return 'text-credit bg-credit-soft';
    if (nature === 'GIDER') return 'text-danger bg-danger-soft';
    return 'text-ink-secondary bg-surface-2';
  };

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => {
          setActiveIndex(0);
          setIsOpen((v) => !v);
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full text-left bg-surface-2/70 hover:bg-surface-2 border rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'
        } ${isOpen ? 'border-accent bg-surface' : 'border-line'}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {selectedAccount ? (
            <>
              <span className="font-mono font-semibold text-accent shrink-0">
                {selectedAccount.code}
              </span>
              <span className="font-medium text-ink truncate">
                {selectedAccount.name}
              </span>
            </>
          ) : (
            <span className="text-ink-muted truncate text-xs sm:text-sm">
              {placeholder}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-accent' : ''
          }`}
        />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: 'fixed',
              top: position.openUpward ? undefined : `${position.top}px`,
              bottom: position.openUpward
                ? `${window.innerHeight - position.top}px`
                : undefined,
              left: `${position.left}px`,
              width: `${position.width}px`,
              zIndex: 99999,
            }}
            className="bg-surface border border-line-strong rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-3 py-2.5 border-b border-line bg-surface-2/60 flex items-center gap-2">
              <Search className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                aria-label="TDHP hesabı ara"
                placeholder="Kod (153, 191, 320) veya ad yaz..."
                className="w-full text-xs sm:text-sm font-mono bg-transparent border-none focus:outline-none text-ink placeholder:text-ink-muted"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="text-xs text-ink-muted hover:text-ink cursor-pointer px-1"
                >
                  Temizle
                </button>
              )}
            </div>

            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              className="max-h-64 overflow-y-auto divide-y divide-line/60"
            >
              {filteredAccounts.length > 0 ? (
                filteredAccounts.map((acc, idx) => {
                  const isSelected = acc.code === value;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={acc.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      data-option-index={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(acc.code)}
                      className={`w-full text-left px-3 py-2 cursor-pointer flex items-center justify-between gap-2 transition-colors text-xs ${
                        isActive
                          ? 'bg-accent-soft text-ink'
                          : isSelected
                          ? 'bg-surface-2/80 text-ink'
                          : 'hover:bg-surface-2/50 text-ink'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono font-semibold text-accent w-8 shrink-0">
                          {acc.code}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-ink truncate">
                            {acc.name}
                          </div>
                          <div className="text-[11px] text-ink-muted truncate">
                            {acc.ruleExplanation}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${getNatureColor(
                            acc.nature
                          )}`}
                        >
                          {getShortNature(acc.nature)}
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-5 text-center text-xs text-ink-muted">
                  &ldquo;{searchTerm}&rdquo; için hesap bulunamadı.
                </div>
              )}
            </div>

            <div className="px-3 py-1.5 bg-surface-2/50 border-t border-line text-[11px] font-mono text-ink-muted flex items-center justify-between">
              <span>{filteredAccounts.length} hesap</span>
              <span>↑↓ Seç · Enter Onayla · Esc Kapat</span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
