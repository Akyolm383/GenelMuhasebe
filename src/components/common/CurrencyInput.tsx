import React, { useState } from 'react';

export interface CurrencyInputProps {
  readonly value: number;
  readonly onChange: (val: number) => void;
  readonly placeholder?: string;
  readonly ariaLabel: string;
  readonly tone?: 'default' | 'debit' | 'credit';
  readonly className?: string;
  readonly inputRef?: React.Ref<HTMLInputElement>;
  readonly onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const formatDisplay = (num: number): string => {
  if (!num) return '';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Parses Turkish formatted numbers (e.g. "120.000,50" or "120000")
 * and simple arithmetic expressions (e.g. "100000*0.2" or "50000+10000").
 */
const parseAmountInput = (raw: string): number => {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return 0;

  // Allow simple safe math: digits, +, -, *, /, decimal separators
  if (/^[0-9.,+\-*/()]+$/.test(cleaned) && /[+\-*/]/.test(cleaned)) {
    const expr = cleaned.replace(/,/g, '.');
    try {
      // Safe tiny evaluator using Function on strictly validated numeric math chars
      const result = new Function(`"use strict"; return (${expr});`)();
      if (typeof result === 'number' && Number.isFinite(result) && result >= 0) {
        return Math.round(result * 100) / 100;
      }
    } catch {
      // fall through to standard parse
    }
  }

  // Handle Turkish format "120.000,50" vs standard "120000.50"
  let normalized = cleaned;
  if (normalized.includes(',') && normalized.includes('.')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(normalized)) {
    normalized = normalized.replace(/\./g, '');
  }

  const parsed = parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100) / 100;
};

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  placeholder = '0',
  ariaLabel,
  tone = 'default',
  className = '',
  inputRef,
  onKeyDown,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState<string>('');

  const displayedValue = isFocused
    ? draft
    : value > 0
    ? formatDisplay(value)
    : '';

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    setDraft(value > 0 ? String(value) : '');
    // Select all on focus for rapid overwriting
    requestAnimationFrame(() => e.target.select());
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = parseAmountInput(draft);
    onChange(parsed);
    setDraft(parsed > 0 ? formatDisplay(parsed) : '');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setDraft(next);
    // Live update immediately when it's a plain number (wait for blur/Enter if typing an operator)
    if (!/[+\-*/]$/.test(next.trim())) {
      const parsed = parseAmountInput(next);
      onChange(parsed);
    }
  };

  const handleInternalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const parsed = parseAmountInput(draft);
      onChange(parsed);
      setDraft(parsed > 0 ? String(parsed) : '');
    }
    onKeyDown?.(e);
  };

  const toneClasses =
    tone === 'debit' && value > 0
      ? 'border-debit/40 bg-debit-soft/60 text-ink focus-visible:ring-debit'
      : tone === 'credit' && value > 0
      ? 'border-credit/40 bg-credit-soft/60 text-ink focus-visible:ring-credit'
      : 'border-line bg-surface-2/60 text-ink focus-visible:ring-accent';

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      value={displayedValue}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={handleChange}
      onKeyDown={handleInternalKeyDown}
      placeholder={placeholder}
      className={`w-full text-right font-mono text-sm font-semibold tabular-nums rounded-lg px-2.5 py-2 border transition-colors focus-visible:outline-none focus-visible:ring-2 placeholder:text-ink-muted/60 ${toneClasses} ${className}`}
    />
  );
};
