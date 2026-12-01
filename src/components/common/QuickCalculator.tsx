import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Calculator, Copy, Check, Delete, X } from 'lucide-react';

export interface QuickCalculatorProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

interface HistoryEntry {
  expr: string;
  result: number;
}

const formatNumber = (num: number): string => {
  if (!Number.isFinite(num)) return 'Hata';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(num);
};

const safeEvaluate = (raw: string): number | null => {
  const normalized = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  if (!normalized) return 0;

  // Convert trailing/inline percentages: "100000*20%" -> "100000*(20/100)", "100000+20%" -> "100000*(1+20/100)"
  let expr = normalized.replace(
    /(\d+(?:\.\d+)?)([+-])(\d+(?:\.\d+)?)%/g,
    '($1$2($1*$3/100))'
  );
  expr = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  // Strip trailing operator if incomplete
  expr = expr.replace(/[+\-*/.]+$/, '');
  if (!expr) return 0;

  if (!/^[0-9+\-*/().]+$/.test(expr)) return null;

  try {
    const val = new Function(`"use strict"; return (${expr});`)();
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Math.round(val * 10000) / 10000;
    }
    return null;
  } catch {
    return null;
  }
};

export const QuickCalculator: React.FC<QuickCalculatorProps> = ({
  isOpen,
  onClose,
}) => {
  const [expression, setExpression] = useState<string>('');
  const [lastResult, setLastResult] = useState<number>(0);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => containerRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const livePreview = expression ? safeEvaluate(expression) : lastResult;

  const appendToken = (token: string) => {
    const isOperator = ['+', '−', '×', '÷'].includes(token);

    if (justEvaluated) {
      setJustEvaluated(false);
      if (isOperator) {
        setExpression(`${String(lastResult).replace('.', ',')}${token}`);
        return;
      }
      if (token === '%') {
        setExpression(`${String(lastResult).replace('.', ',')}%`);
        return;
      }
      setExpression(token === ',' ? '0,' : token);
      return;
    }

    if (isOperator) {
      if (!expression) {
        if (lastResult !== 0) {
          setExpression(`${String(lastResult).replace('.', ',')}${token}`);
        }
        return;
      }
      // Replace consecutive operator cleanly
      if (/[+−×÷]$/.test(expression)) {
        setExpression(expression.slice(0, -1) + token);
        return;
      }
    }

    if (token === ',') {
      const currentSegment = expression.split(/[+−×÷]/).pop() || '';
      if (currentSegment.includes(',')) return;
      if (!currentSegment) {
        setExpression(expression + '0,');
        return;
      }
    }

    setExpression((prev) => prev + token);
  };

  const handleBackspace = () => {
    if (justEvaluated) {
      setExpression('');
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setExpression('');
    setLastResult(0);
    setJustEvaluated(false);
  };

  const handleEquals = () => {
    if (!expression) return;
    const result = safeEvaluate(expression);
    if (result === null) return;
    setHistory((prev) =>
      [{ expr: expression, result }, ...prev].slice(0, 3)
    );
    setLastResult(result);
    setExpression(String(result).replace('.', ','));
    setJustEvaluated(true);
  };

  const handleCopyResult = () => {
    const valToCopy =
      livePreview !== null && Number.isFinite(livePreview)
        ? Math.round(livePreview * 100) / 100
        : lastResult;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(String(valToCopy)).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      appendToken(e.key);
    } else if (e.key === '+') {
      e.preventDefault();
      appendToken('+');
    } else if (e.key === '-') {
      e.preventDefault();
      appendToken('−');
    } else if (e.key === '*') {
      e.preventDefault();
      appendToken('×');
    } else if (e.key === '/') {
      e.preventDefault();
      appendToken('÷');
    } else if (e.key === '.' || e.key === ',') {
      e.preventDefault();
      appendToken(',');
    } else if (e.key === '%') {
      e.preventDefault();
      appendToken('%');
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      handleEquals();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
    } else if (e.key === 'Delete' || e.key.toLowerCase() === 'c') {
      e.preventDefault();
      handleClear();
    }
  };

  const keys: {
    label: React.ReactNode;
    ariaLabel: string;
    action: () => void;
    variant?: 'num' | 'op' | 'fn' | 'eq';
  }[] = [
    { label: 'C', ariaLabel: 'Temizle', action: handleClear, variant: 'fn' },
    {
      label: <Delete className="w-4 h-4 mx-auto" />,
      ariaLabel: 'Son karakteri sil',
      action: handleBackspace,
      variant: 'fn',
    },
    { label: '%', ariaLabel: 'Yüzde', action: () => appendToken('%'), variant: 'fn' },
    { label: '÷', ariaLabel: 'Böl', action: () => appendToken('÷'), variant: 'op' },

    { label: '7', ariaLabel: '7', action: () => appendToken('7') },
    { label: '8', ariaLabel: '8', action: () => appendToken('8') },
    { label: '9', ariaLabel: '9', action: () => appendToken('9') },
    { label: '×', ariaLabel: 'Çarp', action: () => appendToken('×'), variant: 'op' },

    { label: '4', ariaLabel: '4', action: () => appendToken('4') },
    { label: '5', ariaLabel: '5', action: () => appendToken('5') },
    { label: '6', ariaLabel: '6', action: () => appendToken('6') },
    { label: '−', ariaLabel: 'Çıkar', action: () => appendToken('−'), variant: 'op' },

    { label: '1', ariaLabel: '1', action: () => appendToken('1') },
    { label: '2', ariaLabel: '2', action: () => appendToken('2') },
    { label: '3', ariaLabel: '3', action: () => appendToken('3') },
    { label: '+', ariaLabel: 'Topla', action: () => appendToken('+'), variant: 'op' },

    { label: '0', ariaLabel: '0', action: () => appendToken('0') },
    { label: '00', ariaLabel: 'Çift sıfır', action: () => appendToken('00') },
    { label: ',', ariaLabel: 'Virgül', action: () => appendToken(',') },
    { label: '=', ariaLabel: 'Hesapla', action: handleEquals, variant: 'eq' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          ref={containerRef}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          aria-label="Hesap Makinesi"
          initial={
            prefersReduced
              ? false
              : { opacity: 0, y: 16, scale: 0.95 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReduced
              ? undefined
              : { opacity: 0, y: 12, scale: 0.96 }
          }
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 32,
          }}
          className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[18.5rem] bg-surface border border-line-strong rounded-2xl shadow-2xl overflow-hidden no-print focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent will-change-transform"
        >
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-line flex items-center justify-between bg-surface-2/60">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink">
          <Calculator className="w-3.5 h-3.5 text-ink-secondary" />
          <span>Hesap Makinesi</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hesap makinesini kapat"
          className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mini Calculation Tape (Last 3) */}
      {history.length > 0 && (
        <div className="px-3.5 pt-2.5 pb-1 space-y-1 border-b border-line/60 bg-surface-2/30 font-mono text-[11px] tabular-nums">
          {history.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setExpression(String(item.result).replace('.', ','));
                setLastResult(item.result);
                setJustEvaluated(true);
              }}
              title="Bu sonucu tekrar kullan"
              className="w-full flex items-center justify-between gap-2 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <span className="truncate">{item.expr}</span>
              <span className="font-semibold text-ink-secondary shrink-0">
                = {formatNumber(item.result)}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Display */}
      <div className="px-4 py-3.5 bg-surface text-right font-mono tabular-nums space-y-1 border-b border-line">
        <div className="text-xs text-ink-muted min-h-[1.125rem] truncate">
          {expression || '0'}
        </div>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyResult}
            title="Sonucu panoya kopyala"
            aria-label="Sonucu panoya kopyala"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-surface-2 hover:bg-surface-elevated text-[11px] font-sans font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-credit" />
                <span className="text-credit">Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Kopyala</span>
              </>
            )}
          </button>
          <div className="text-2xl font-bold text-ink truncate">
            {livePreview !== null ? formatNumber(livePreview) : 'Hata'}
          </div>
        </div>
      </div>

      {/* Tactile Keypad */}
      <div className="p-2.5 grid grid-cols-4 gap-1.5 font-mono text-sm">
        {keys.map((k, idx) => {
          const styleClass =
            k.variant === 'eq'
              ? 'bg-accent hover:bg-accent-hover text-accent-fg font-bold'
              : k.variant === 'op'
              ? 'bg-surface-2 hover:bg-surface-elevated text-ink font-semibold border border-line'
              : k.variant === 'fn'
              ? 'bg-surface-2/60 hover:bg-surface-2 text-ink-secondary hover:text-ink font-medium'
              : 'bg-surface hover:bg-surface-2 text-ink font-medium border border-line/70';

          return (
            <button
              key={idx}
              type="button"
              aria-label={k.ariaLabel}
              onClick={k.action}
              className={`h-11 rounded-lg transition-colors active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${styleClass}`}
            >
              {k.label}
            </button>
          );
        })}
      </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
