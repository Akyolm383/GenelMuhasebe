# Design System: Genel Muhasebe Stüdyosu (Precision Financial Monograph)

## 1. Visual Theme & Product Fit
- **Archetype:** *Precision Financial Monograph & Obsidian Editorial Studio* — combining the atmospheric scroll-driven storytelling of an architectural flagship on the landing page with the razor-sharp, keyboard-first ergonomics of a modern financial terminal in the interactive workspace.
- **Mode Polarity:** **Dark-first Obsidian Slate** (`#090B10`) for dramatic focus, depth, and long-session eye comfort, paired with a **Crisp Swiss Alabaster** (`#F7F8FA`) light mode. Warm beige stationery textures, terracotta accents, and heavy nested card stacks are retired completely.
- **Density:** Expressive, breathable full-bleed pacing on the Landing Page (`WelcomeScreen`); compact, zero-scroll-waste split-pane analytical density in the Studio Workspace (`WorkspaceScreen`) and Audit Report (`SummaryScreen`).

---

## 2. Color Palette & Tokens

### Dark Mode (Default — Pure Neutral Graphite & Crisp White)
- **Canvas Background (`--bg-canvas`):** `#0A0A0A` (Pure neutral dark — zero blue, zero brown/olive)
- **Primary Surface (`--bg-surface`):** `#121212` (Pure neutral graphite)
- **Recessed Surface (`--bg-surface-2`):** `#1A1A1A` (Inputs, wells, segmented tracks)
- **Foreground Primary (`--text-primary`):** `#FAFAFA` (Crisp pure white)
- **Foreground Secondary (`--text-secondary`):** `#A1A1AA` (Neutral Zinc 400)
- **Foreground Muted (`--text-muted`):** `#71717A` (Neutral Zinc 500)
- **Border Hairline (`--border-subtle`):** `rgba(255, 255, 255, 0.08)`
- **Primary Action (`--accent` / `--accent-fg`):** `#FFFFFF` / `#09090B` (High-contrast inverted monochrome)
- **Ledger Debit (`--debit`):** `#E4E4E7` (Crisp neutral silver-white — left column / Borç)
- **Ledger Credit & Equilibrium (`--credit`):** `#22C55E` (Clean financial green — right column / Alacak / Balanced)
- **Contra / Attention (`--warning`):** `#F59E0B` (Clean amber)
- **Imbalance / Error (`--danger`):** `#EF4444` (Clean red)

### Light Mode (Pure Neutral Paper & Ink)
- **Canvas Background (`--bg-canvas`):** `#FAFAFA` (Pure neutral light)
- **Primary Surface (`--bg-surface`):** `#FFFFFF` (Crisp sheet)
- **Recessed Surface (`--bg-surface-2`):** `#F4F4F5` (Neutral Zinc 100)
- **Foreground Primary (`--text-primary`):** `#09090B` (Neutral Zinc 950)
- **Foreground Secondary (`--text-secondary`):** `#52525B` (Neutral Zinc 600)
- **Foreground Muted (`--text-muted`):** `#71717A` (Neutral Zinc 500)
- **Border Hairline (`--border-subtle`):** `#E4E4E7`
- **Primary Action (`--accent` / `--accent-fg`):** `#09090B` / `#FFFFFF`
- **Ledger Debit (`--debit`):** `#18181B`
- **Ledger Credit & Equilibrium (`--credit`):** `#16A34A`
- **Contra / Attention (`--warning`):** `#D97706`
- **Imbalance / Error (`--danger`):** `#DC2626`

- **Radius Scale:** `0.5rem` (inputs/chips), `0.75rem` (panels/tables), `1rem` (modals/sheets), `9999px` (pills/segmented buttons).

---

## 3. Typography
All fonts include full `latin-ext` Turkish diacritic support (`ğ, ü, ş, ı, İ, ö, ç`).
- **Editorial Display (`--font-display`):** `'Fraunces'`, serif (`opsz: 9..144`, `weight: 400–600`, italic accents for cinematic titles, tight tracking `-0.03em`).
- **UI & Headings (`--font-sans`):** `'Plus Jakarta Sans'`, sans-serif (`weight: 400–700`, `line-height: 1.55`, balanced headings).
- **Ledger, Codes & Monetary Metrics (`--font-mono`):** `'JetBrains Mono'`, monospace (`weight: 400–600`, strict `font-variant-numeric: tabular-nums`).

---

## 4. Layout & Responsive Strategy
- **Landing Page (`WelcomeScreen`):** Four full-craft narrative acts:
  1. **Act I (`min-h-[100dvh]`):** Full-bleed atmospheric opening with monumental `Fraunces` display typography, art-directed architectural equilibrium sculpture, and scroll-scrubbed entry transition.
  2. **Act II (`260dvh` sticky track on desktop / clean vertical flow on mobile):** Scroll-scrubbed live accounting choreography drawing an inline SVG ledger path as one real commercial transaction morphs through Belge → Yevmiye → T-Cetveli → Bilanço.
  3. **Act III:** Compact, high-clarity TDHP Account Explorer with `h-auto` class filter tabs and live search.
  4. **Act IV:** Filterable Scenario Directory with inline Learning/Exam mode switch, one-click launch, custom generator modal, and an atmospheric typographic finale.
- **Studio Workspace (`WorkspaceScreen`):**
  - Compact `56px` single-row sticky header with inline scenario switcher, segmented accounting stage tabs (`Yevmiye`, `T-Cetveli`, `Mizan`, `Bilanço`), `Ctrl+K` Command Palette, inline KDV Calculator popover, and theme toggle.
  - **Split-Pane Yevmiye Workbench (`4:8` sticky left brief + right entry grid):** The active question text and transaction switcher stay pinned on the left while the student works in the journal table on the right — zero scrolling back and forth.
  - **Responsive Collapse:** Below `1024px` (`lg`), split panes stack cleanly with collapsible reference drawers and `44px` minimum touch targets, zero horizontal overflow at `375px`.

---

## 5. Component, QoL & Motion Standards
- **Keyboard-First Ergonomics:**
  - Global `Ctrl+K` / `⌘+K` Command Palette (`<dialog>`) to jump to any scenario, inspect any TDHP account, or trigger workspace actions.
  - Full `ArrowUp` / `ArrowDown` / `Enter` / `Escape` navigation in `AccountSelect`.
  - One-click **Dengele (Farkı Yaz)** button on journal lines when Debit ≠ Credit, inline `%20 KDV` calculator with copy-to-clipboard, and `Alt+←` / `Alt+→` transaction switching.
  - Click-to-check posted lines in the T-Account reference journal panel so students track which lines they already transferred.
- **Modern Web Standards:** Native `<dialog>` (`showModal()`, `overscroll-behavior: contain`, light-dismiss fallback), `color-scheme`, `accent-color`, `focus-visible:outline-none` with a single `focus-visible:ring-2`, and `h-auto` tab containers.
- **Motion Discipline:** Compositor-only transforms (`transform`, `opacity`, `clip-path`), Framer Motion `useScroll` / `useTransform` / `useSpring` on the landing page, snappy `150ms–220ms` micro-transitions in the workspace, and full `prefers-reduced-motion` support.

---

## 6. Anti-Patterns
- No beige dot-matrix paper backgrounds or nested `rounded-[2rem]` card-inside-card stacks.
- No decorative eyebrow pills (`BÖLÜM 02 // ...`), pulsing `animate-ping` status dots, `01 •` decorative numbering on non-sequential labels, or inline capsule badges inside headlines.
- No thick colored edge stripes (`h-1.5` top bars or `border-l-4` decorative accents).
- No generic AI filler copy or redundant subtitles repeating headings.
