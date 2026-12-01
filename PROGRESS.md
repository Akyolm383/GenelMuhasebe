# PROGRESS.md — Genel Muhasebe Stüdyosu

## 1. Seçilen Estetik Yön & Tasarım Sistemi
- **Arketip:** *Precision Financial Monograph & Obsidian Editorial Studio*
- **Tema ve Polarite:** Hem mavi-lacivert AI slop palet hem de zeytin/sarı alt tonlar tamamen temizlendi. Saf nötr siyah-grafit (**Pure Neutral Dark**: `#0A0A0A` zemin, `#121212` yüzey, `#1A1A1A` ikincil yüzey, `#FAFAFA` metin, saf beyaz `#FFFFFF` / `#09090B` ana butonlar, `#22C55E` finansal yeşil Alacak/Denge, `#F59E0B` amber düzenleyici, `#EF4444` kırmızı hata) ve saf nötr **Pure Light** (`#FAFAFA` / `#FFFFFF` / `#09090B`) temaya geçildi.
- **Tipografi:** `Fraunces` (sinematik editoryal serif başlıklar) + `Plus Jakarta Sans` (modern UI metinleri) + `JetBrains Mono` (`tabular-nums` zorunlu hesap kodları ve tutarlar). Tüm fontlar tam Türkçe (`latin-ext`) karakter desteklidir.
- **Özel Görseller (`public/images/`):**
  - `public/images/cinema-ledger-hero.jpg` — Koyu antrasit/titanyum denge heykeli, soğuk kenar ışıklı açılış sahnesi.
  - `public/images/cinema-monograph-stage.jpg` — Koyu mimari düzlemler ve prizma ışık kırılımı arka planı.

---

## 2. Tamamlanan Ekranlar, Sinematik İniş Sayfası ve QoL Yükseltmeleri
- **Sinematik İniş Sayfası (`WelcomeScreen` + `src/components/landing/*`):**
  - **Act I (`LandingHero.tsx`):** `100dvh` tam ekran atmosferik açılış, maskeli satır başlık açılışı (`overflow-hidden` clip maske), kaydırmaya bağlı görsel/kart paralaksı, kayan `layoutId` sekme pill'i ve altta kaydırma göstergesi.
  - **Act II (`AccountingPipelineSection.tsx`):** Masaüstünde `260dvh` yapışkan kaydırma sahnesi; kaydırmayla çizilen yaylı SVG omurgası, 4 aşamada dengeye oturan animasyonlu terazi çubuğu SVG'si, kayan `layoutId` aktif adım çerçevesi ve aşama içi kademeli satır girişleri.
  - **Act III (`InteractiveTdhbExplorer.tsx`):** `whileInView` girişi, kayan `layoutId` sınıf sekmeleri ve kademeli satır açılışıyla canlı aramalı TDHP tablosu.
  - **Act IV (`ScenarioSelectionSection.tsx` + Finale):** Kayan `layoutId` zorluk ve mod pill'leri, `whileInView` kademeli kart girişleri, yaylı hover yükselişi ve kaydırmaya bağlı ölçeklenen tipografik final bandı (`WelcomeScreen.tsx`) + üst barda kaydırma ilerleme çizgisi (`LandingNavbar.tsx`).
- **Stüdyo Mikro-Animasyonları (`WorkspaceScreen`, `JournalEntryForm`, `QuickCalculator`, `SummaryScreen`):** Veri girişini yavaşlatmayan hızlı `140ms` sekme/işlem geçişleri, `layoutId` kayan sekme göstergesi, yaylı açılıp kapanan yüzer hesap makinesi ve karne skor girişi (`prefers-reduced-motion` tam uyumlu).
- **Çalışma Tezgahı ve QoL Dönüşümü (`WorkspaceScreen` + Ortak Bileşenler):**
  - **Global Komut Paleti (`CommandPalette.tsx`, `Ctrl+K` / `⌘+K`):** Her ekrandan senaryo değiştirme, TDHP hesabı arama/kopyalama, sekme geçişi, KDV hesaplayıcı ve tema kontrolü.
  - **Sıkıştırılmış Üst Çubuk (`WorkspaceScreen.tsx`):** `56px` tek satır başlık içinde doğrudan senaryo seçici (`<select>`), canlı denge göstergeli 4 aşama sekmesi, `Alt+1..4` sekme kısayolları, `Alt+←/→` işlem geçişi ve `@media print` yazdırılabilir görünüm.
  - **Yapışkan Bölünmüş Yevmiye Masası (`JournalEntryForm.tsx`):** Sol sütunda sabit kalan soru metni ve işlem çipleri, sağ sütunda ekranı kaydırmadan görünen yevmiye tablosu.
  - **Klavye Odaklı Girişler (`AccountSelect.tsx`, `CurrencyInput.tsx`, `QuickCalculator.tsx`):** Ok tuşları/`Enter`/`Esc` ile tam klavye hesap seçimi, binlik ayırıcılı ve dört işlem destekli tutar girişi, eksik tarafa tek tıkla **`+... dengele`** butonu ve klavye/fare destekli, `00` tuşlu, son 3 işlem şeritli tam **Muhasebe Hesap Makinesi** (tek tıkla sonuç kopyalama).
  - **Büyük Defter, Mizan, Bilanço ve Denetim Karnesi (`LedgerView.tsx`, `TrialBalanceView.tsx`, `BalanceSheetView.tsx`, `SummaryScreen.tsx`):** Yevmiye referans satırlarını işaretleme ve tek tıkla **`+Aktar`** özelliği, temizlenmiş `Kendin Doldur` sınav provaları ve yan yana karşılaştırmalı denetim karnesi.
  - **Modern Web Standartları & `unslop-ui`:** Tüm modallar (`CommandPalette`, `HintModal`, `ScenarioGeneratorModal`, TDHP Sözlüğü, Yeni T-Cetveli) native `<dialog>` (`ModalDialog.tsx`, `showModal()`, `overscroll-behavior: contain`) ile yeniden kuruldu; sahte rozetler, yanıp sönen noktalar ve `//` başlık ön ekleri tamamen temizlendi.

---

## 3. Doğrulama Sonuçları
- **Build & Lint:** `npm run build` (`tsc -b && vite build`) ve `npm run lint` (`oxlint`) **0 hata, 0 uyarı** ile geçti.
- **Tarayıcı Doğrulaması (1440px Masaüstü & 375px Mobil):**
  - 0 konsol hatası, 0 ağ hatası, 0 yatay taşma.
  - Act II yapışkan kaydırma adımları, klavye `AccountSelect`, `+... dengele`, `Ctrl+K` komut paleti, KDV hesaplayıcı, T-Cetveli `+Aktar`, Açık/Koyu tema geçişi, Karne ekranı ve 375px mobil navbar/kart yerleşimleri canlı doğrulandı.

---

## 4. Sıradaki Adımlar
1. İsteğe bağlı olarak kullanıcıya özel **Süreli Sınav Simülasyonu** (geri sayım sayacı ve rastgele karma vaka paketi) eklenmesi.
2. Bundle boyutunu düşürmek için senaryo verileri ve çalışma ekranlarının Vite `React.lazy` ile dinamik bölünmesi.
