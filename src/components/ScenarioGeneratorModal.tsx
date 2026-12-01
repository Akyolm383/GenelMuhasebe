import React, { useState } from 'react';
import { X, Dice5, Building2 } from 'lucide-react';
import type {
  GeneratorDifficulty,
  GeneratorFocusArea,
} from '../types/generator';
import { generateScenario } from '../core/scenarioGenerator';
import {
  useAccountingStore,
  type AppMode,
} from '../store/useAccountingStore';
import { ModalDialog } from './common/ModalDialog';

export interface ScenarioGeneratorModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly selectedMode: AppMode;
}

const SAMPLE_NAMES = [
  'Kuzey Ticaret İşletmesi',
  'Atlas Toptan ve Dağıtım',
  'Zirve Kırtasiye ve Ofis',
  'Hilal Perakende Gıda',
  'Anadolu Hırdavat Sanayi',
  'Boğaziçi Mobilya',
  'Pusula Elektronik',
  'Doğu Yapı Market',
  'Marmara Kitap ve Dağıtım',
  'Toros Tekstil',
];

const FOCUS_OPTIONS: {
  id: GeneratorFocusArea;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'genel',
    title: 'Genel Karma',
    subtitle: 'Kasa, Banka, Çek, KDV, Bordro ve Kapanış',
  },
  {
    id: 'cek_senet',
    title: 'Çek ve Ciro (101 / 103)',
    subtitle: 'Alınan çek, verilen çek (-) ve ciro',
  },
  {
    id: 'kdv_islemleri',
    title: 'KDV İşlemleri (191 / 391)',
    subtitle: '%20 KDV alış-satış, POS (108) ve mahsup',
  },
  {
    id: 'mal_ve_maliyet',
    title: 'Alış-Satış ve STMM (621)',
    subtitle: 'Ticari mal, iskonto (611) ve maliyet',
  },
  {
    id: 'faiz_kredi',
    title: 'Banka Kredisi ve Faiz (300 / 780)',
    subtitle: 'Kredi kullanımı, faiz tahakkuku ve taksit',
  },
  {
    id: 'hazir_degerler',
    title: 'Hazır Değerler (101 / 103)',
    subtitle: 'Çek tahsili, ciro ve banka ödemeleri',
  },
  {
    id: 'supheli_alacak',
    title: 'Şüpheli Alacak (128 / 129)',
    subtitle: 'Karşılık ayırma, tahsilat ve iptal',
  },
  {
    id: 'bordro',
    title: 'Personel Bordrosu (335 / 361)',
    subtitle: 'Brüt ücret, SGK kesintisi ve net maaş',
  },
  {
    id: 'varlik_satisi',
    title: 'Duran Varlık Satışı (679 / 689)',
    subtitle: 'Demirbaş satışı, 257 amortisman ve kâr/zarar',
  },
  {
    id: 'donem_sonu',
    title: 'Dönem Sonu 690 Kapanış',
    subtitle: 'Gelir-gider devri ve net kâr (590)',
  },
];

export const ScenarioGeneratorModal: React.FC<ScenarioGeneratorModalProps> = ({
  isOpen,
  onClose,
  selectedMode,
}) => {
  const { startCustomScenario } = useAccountingStore();

  const [difficulty, setDifficulty] = useState<GeneratorDifficulty>('Orta');
  const [focusArea, setFocusArea] = useState<GeneratorFocusArea>('cek_senet');
  const [transactionCount, setTransactionCount] = useState<number>(6);
  const [companyName, setCompanyName] = useState<string>(SAMPLE_NAMES[0]);

  const handleRandomizeName = () => {
    const remaining = SAMPLE_NAMES.filter((n) => n !== companyName);
    setCompanyName(remaining[Math.floor(Math.random() * remaining.length)]);
  };

  const handleGenerateAndStart = () => {
    const generated = generateScenario({
      difficulty,
      focusArea,
      transactionCount,
      companyName: companyName.trim() || undefined,
    });
    startCustomScenario(generated, selectedMode);
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="gen-modal-title"
      maxWidthClass="max-w-xl"
    >
      <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-surface">
        <div>
          <h1
            id="gen-modal-title"
            className="font-sans font-semibold text-base text-ink"
          >
            Özel Çalışma Sorusu Üret
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Konu, zorluk ve işlem sayısını belirle.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 space-y-5 overflow-y-auto max-h-[65dvh]">
        {/* Focus Area */}
        <div className="space-y-2">
          <span className="text-xs font-mono font-medium text-ink-secondary block">
            1. Ders Konusu
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FOCUS_OPTIONS.map((opt) => {
              const active = focusArea === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFocusArea(opt.id)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-accent bg-accent-soft text-ink'
                      : 'border-line bg-surface-2/40 hover:border-line-strong text-ink'
                  }`}
                >
                  <div className="text-xs font-semibold text-ink">
                    {opt.title}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    {opt.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-2">
          <span className="text-xs font-mono font-medium text-ink-secondary block">
            2. Zorluk Seviyesi
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['Kolay', 'Orta', 'İleri'] as const).map((level) => {
              const active = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setDifficulty(level);
                    if (level === 'Kolay' && transactionCount > 6)
                      setTransactionCount(5);
                    if (level === 'İleri' && transactionCount < 6)
                      setTransactionCount(8);
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-center text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-surface-2/40 text-ink-secondary hover:text-ink'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Transaction Count */}
        <div className="space-y-2">
          <span className="text-xs font-mono font-medium text-ink-secondary block">
            3. İşlem Sayısı
          </span>
          <div className="grid grid-cols-4 gap-2 tabular-nums">
            {[4, 6, 8, 10].map((cnt) => {
              const active = transactionCount === cnt;
              return (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setTransactionCount(cnt)}
                  className={`py-2 rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-surface-2/40 text-ink-secondary hover:text-ink'
                  }`}
                >
                  {cnt} soru
                </button>
              );
            })}
          </div>
        </div>

        {/* Company Name */}
        <div className="space-y-2">
          <label
            htmlFor="gen-company-name"
            className="text-xs font-mono font-medium text-ink-secondary block"
          >
            4. İşletme Adı
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
              <input
                id="gen-company-name"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-2 border border-line text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
            <button
              type="button"
              onClick={handleRandomizeName}
              aria-label="Rastgele işletme adı seç"
              className="px-3 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface text-xs font-medium text-ink-secondary hover:text-ink inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Dice5 className="w-4 h-4" />
              <span className="hidden sm:inline">Değiştir</span>
            </button>
          </div>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-line bg-surface-2/40 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface-2 cursor-pointer"
        >
          Vazgeç
        </button>
        <button
          type="button"
          onClick={handleGenerateAndStart}
          className="px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold cursor-pointer"
        >
          Oluştur ve Başla
        </button>
      </div>
    </ModalDialog>
  );
};
