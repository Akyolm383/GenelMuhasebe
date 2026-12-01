import React from 'react';
import { useAccountingStore } from '../store/useAccountingStore';
import { ModalDialog } from './common/ModalDialog';
import { X, Lightbulb, CheckCircle2 } from 'lucide-react';

export const HintModal: React.FC = () => {
  const {
    showHintModal,
    setShowHintModal,
    getActiveTransaction,
    hintLevels,
    requestNextHint,
  } = useAccountingStore();

  const activeTx = getActiveTransaction();
  const currentLevel = hintLevels[activeTx.id] || 1;
  const hints = activeTx.hints;

  return (
    <ModalDialog
      isOpen={showHintModal}
      onClose={() => setShowHintModal(false)}
      ariaLabelledBy="hint-modal-title"
      maxWidthClass="max-w-lg"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-surface">
        <div className="flex items-center gap-2.5 min-w-0">
          <Lightbulb className="w-4 h-4 text-accent shrink-0" />
          <div className="min-w-0">
            <h1
              id="hint-modal-title"
              className="font-sans font-semibold text-sm sm:text-base text-ink truncate"
            >
              Sokratik İpucu · Madde #{activeTx.order}
            </h1>
            <p className="text-xs text-ink-muted truncate">{activeTx.title}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowHintModal(false)}
          aria-label="Kapat"
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="px-5 py-2.5 border-b border-line bg-surface-2/60 flex items-center justify-between text-xs font-mono text-ink-secondary tabular-nums">
        <span>Aşama {currentLevel} / 4</span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`w-6 h-1.5 rounded-full ${
                lvl <= currentLevel ? 'bg-accent' : 'bg-line-strong'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Hints Body */}
      <div className="p-5 space-y-3 overflow-y-auto max-h-[58dvh]">
        {hints.slice(0, currentLevel).map((hint, idx) => (
          <div
            key={hint.level}
            className={`p-3.5 rounded-xl border ${
              idx === currentLevel - 1
                ? 'bg-accent-soft/60 border-accent/30'
                : 'bg-surface-2/50 border-line'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-ink mb-1">
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${
                  idx === currentLevel - 1 ? 'text-accent' : 'text-credit'
                }`}
              />
              <span>{hint.title}</span>
            </div>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed pl-5">
              {hint.content}
            </p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-line bg-surface-2/40 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowHintModal(false)}
          className="px-3.5 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface-2 cursor-pointer"
        >
          Kapat
        </button>

        {currentLevel < 4 ? (
          <button
            type="button"
            onClick={() => requestNextHint(activeTx.id)}
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
          >
            Sonraki İpucunu Aç
          </button>
        ) : (
          <span className="text-xs font-mono font-medium text-credit">
            Tüm aşamalar açıldı
          </span>
        )}
      </div>
    </ModalDialog>
  );
};
