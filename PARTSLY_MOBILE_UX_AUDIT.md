# PARTSLY — MOBILE UX AUDIT & REMEDIATION REPORT

**Audit Date**: November 21, 2026  
**Auditor**: Antigravity Mobile Performance & UX Engineering  
**Active Working Branch**: `feature/mobile-ux-audit-fixes` (Branched safely from `master`)  
**Production Deployment**: **NONE** (Strict Branch Safety Enforced — No Merging, No Production Push)  
**Target Viewports Tested**:
- `360 × 800` (Standard Android / Samsung Galaxy)
- `375 × 812` (iPhone X / 11 Pro / 12 mini with home indicator)
- `390 × 844` (iPhone 12 / 13 / 14 / 15 standard)
- `430 × 932` (iPhone 14 Pro Max / 15 Pro Max tall viewport)
- `375 × 667` (iPhone SE / short viewport)

---

## 1. Executive Summary

This audit addresses critical mobile UX issues identified through actual device testing and user-provided visual evidence. The primary flaws were:
1. **P0 Floating Dock Overlap**: The floating glass dock covered the final rows of homepage categories, catalog product cards (including Add-to-Cart buttons), and PCB configurator sections (notably the Layer Count controls). In addition, `ProductStickyBuyBar` collided with the dock on devices with safe-area home indicators.
2. **P0 Double & Triple Blank Padding**: Multiple cascading hardcoded `pb-36` (144px) paddings in `StoreShell.tsx`, `Footer.tsx`, and `catalog/page.tsx` created 400px+ of dead white space on desktop while failing to reliably clear content on mobile.
3. **P1 Drawer Flex Scroll Clipping**: On shorter mobile viewports, the category drawer was missing `min-h-0` on its inner flex container, causing bottom Quick Access links ("Saved Components") to be cut off behind the trust footer.
4. **P1 Search Placeholder Truncation**: A 60-character placeholder `"Search 228+ components (e.g. ESP32, Arduino, BME280)..."` was clipped to `"Search 228+ componer"` on screens < 390px. In addition, microphone error states required touch-friendly sizing and clear, dismissible guidance without mandatory nag loops.
5. **P2 PCB Configurator Layer Visibility**: Layer count buttons on the PCB fabrication page lacked minimum touch ergonomics and were pushed below the fold into the dock collision zone on short viewports.

All issues have been resolved on `feature/mobile-ux-audit-fixes` using a single-source-of-truth CSS custom property clearance strategy that respects `env(safe-area-inset-bottom)`. Desktop layouts and functionality remain completely unchanged.

---

## 2. Issues Found & Root Cause Analysis

### P0 — Floating Bottom Navigation Dock Overlap & Sticky Bar Collision
- **Observed Behavior**:
  - The floating liquid-glass navigation dock has a height of `56px`, a bottom offset of `1.25rem` (20px), and dynamic `env(safe-area-inset-bottom, 0px)`. Total vertical screen space occupied is `76px + safeArea`.
  - On the catalog and PCB pages, scroll containers terminated with insufficient or mismatched padding (`py-10` = 40px on PCB; hardcoded `pb-36` on catalog). On PCB, the Layer Count and action buttons were partially obscured by the dock.
  - On product detail pages, `ProductStickyBuyBar.tsx` used hardcoded `bottom-[84px]`. On iPhones where `env(safe-area-inset-bottom)` is `34px`, the top of the dock reached `76px + 34px = 110px`, directly colliding with and covering 26px of the sticky buy bar.
- **Root Cause**:
  - Absence of a centralized CSS metric for mobile dock height and clearance.
  - Pages applied ad-hoc padding values that did not account for iOS home indicator insets.
  - `StoreShell.tsx` applied `pb-36` (144px) directly to `<main>`, creating redundant blank space before `<Footer />`.
- **Files Affected**:
  - `src/app/globals.css`
  - `src/components/layout/StoreShell.tsx`
  - `src/components/layout/Footer.tsx`
  - `src/components/ProductStickyBuyBar.tsx`
  - `src/app/pcb/page.tsx`
  - `src/app/catalog/page.tsx`
  - `src/app/cart/page.tsx`
  - `src/app/account/page.tsx`
  - `src/components/product/ProductDetailView.tsx`

---

### P1 — Navigation Drawer Independent Scrolling & Footer Clipping
- **Observed Behavior**:
  - When the mobile category drawer was opened on short screens (e.g. 667px height), scrolling down revealed the bottom Quick Access link ("Saved Components") clipped or hidden beneath the fixed trust footer.
- **Root Cause**:
  - `MobileCategoryDrawer.tsx` used `flex-1 overflow-y-auto` on the scrollable container without `min-h-0`. Under standard CSS Flexbox specification, a flex item's default `min-height` is `auto` (min-content), which can prevent children from properly contracting and scrolling within fixed-height parents.
  - The scroll container had only `py-4`, leaving zero clearance above the footer when scrolled to the very bottom.
- **Files Affected**:
  - `src/components/layout/MobileCategoryDrawer.tsx`

---

### P1 — Search Experience & Microphone Permission
- **Observed Behavior**:
  - The search input placeholder text `"Search 228+ components (e.g. ESP32, Arduino, BME280)..."` was severely clipped to `"Search 228+ componer"` on 360px and 375px mobile viewports due to available input width being ~200px (after back arrow and right mic button padding).
  - The microphone button needed explicit minimum tap-target dimensions (`38×38px`) so it never collides with or overlaps adjacent clear icons.
  - Microphone denial displayed an error, but required clear Safari/Chrome address-bar instructions and an instant Dismiss option.
- **Root Cause**:
  - Excessive placeholder string length exceeding the mobile input container width.
  - Synchronous user-gesture requirements for Web Speech API / `getUserMedia` on mobile Safari.
- **Files Affected**:
  - `src/components/SearchModal.tsx`
  - `src/hooks/useVoiceSearch.ts`

---

### P2 — PCB Fabrication Configurator Mobile Ergonomics
- **Observed Behavior**:
  - The PCB page container had `py-10` (`pb-10` = 40px), which is strictly less than the dock height (`76px + safeArea`), causing the bottom quote breakdown and Add-to-Cart CTA to sit under the dock when scrolled to bottom.
  - Header cards had excessive vertical padding (`p-6 sm:p-8`, `mb-8`), pushing the Layer Count buttons down the screen on initial load.
- **Root Cause**:
  - Desktop-first spacing in `PCBQuoteCalculator.tsx` and lack of `.pb-mobile-dock` clearance on `src/app/pcb/page.tsx`.
- **Files Affected**:
  - `src/app/pcb/page.tsx`
  - `src/components/PCBQuoteCalculator.tsx`

---

## 3. Changes Made & Implementation Details

### A. Centralized Clearance System in `src/app/globals.css`
Defined responsive CSS variables and utility classes:
```css
:root {
  /* Mobile Floating Bottom Dock Metrics & Clearance Strategy */
  --mobile-dock-height: 56px;
  --mobile-dock-bottom-offset: 1.25rem; /* 20px */
  --mobile-dock-total-height: calc(var(--mobile-dock-height) + var(--mobile-dock-bottom-offset) + env(safe-area-inset-bottom, 0px));
  --mobile-dock-clearance: calc(var(--mobile-dock-total-height) + 1.25rem);
}

/* Universal mobile dock clearance: clears content completely above floating dock on mobile, reverts to 0 on desktop */
.pb-mobile-dock {
  padding-bottom: var(--mobile-dock-clearance);
}

@media (min-width: 768px) {
  .pb-mobile-dock {
    padding-bottom: 0px !important;
  }
}
```
*Effect*:
- On Android / 360×800: `--mobile-dock-total-height` = 76px; clearance = 96px.
- On iPhone / 390×844 (`safeArea = 34px`): `--mobile-dock-total-height` = 110px; clearance = 130px.
- On Desktop (`md:`): `padding-bottom: 0px !important`, completely eliminating unwanted blank whitespace.

### B. Elimination of Cascading Double/Triple Padding
1. **`src/components/layout/StoreShell.tsx`**:
   - Changed `<main className="pb-36 sm:pb-0 page-enter">` to `<main className="page-enter min-h-[calc(100vh-80px)]">`.
   - Prevents 144px of redundant space preceding `<Footer />`.
2. **`src/components/layout/Footer.tsx`**:
   - Changed line 28: `pb-36 sm:pb-14` &rarr; `pb-mobile-dock md:pb-14`.
   - Ensures the legal links and copyright text in the footer clear the dock on mobile, while reverting to standard 56px (`md:pb-14`) on desktop.
3. **`src/app/catalog/page.tsx`**:
   - Changed line 223: `pb-36 sm:pb-24` &rarr; `pb-mobile-dock md:pb-16`.
4. **`src/app/cart/page.tsx`**:
   - Changed line 489: `pb-24` &rarr; `pb-mobile-dock md:pb-24`.
5. **`src/app/account/page.tsx`**:
   - Changed line 164: `pb-36 sm:pt-8 sm:pb-20` &rarr; `pb-mobile-dock md:pt-8 md:pb-20`.
6. **`src/components/product/ProductDetailView.tsx`**:
   - Changed line 196: `pb-20` &rarr; `pb-mobile-dock md:pb-20`.

### C. Sticky Buy Bar Safe-Area Elevation
- **`src/components/ProductStickyBuyBar.tsx`**:
  - Changed line 40:
    ```tsx
    // Before:
    bottom-[84px] md:bottom-0
    // After:
    bottom-[calc(var(--mobile-dock-total-height)+0.75rem)] md:bottom-0
    ```
  - Result: On iPhone devices with home indicator bars, the sticky bar floats at `110px + 12px = 122px` from the screen bottom, leaving a crisp 12px gap above the floating dock. On standard Android devices without home indicators, it floats at `76px + 12px = 88px`. On desktop, it docks flush to `bottom-0`.

### D. Navigation Drawer Independent Scroll Fix
- **`src/components/layout/MobileCategoryDrawer.tsx`**:
  - Added `min-h-0` and `pb-8` to the scrollable body:
    ```tsx
    <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-8 space-y-4">
    ```
  - Added `shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]` to the trust footer:
    ```tsx
    <div className="relative z-10 px-4 py-3 border-t border-[#171717]/8 bg-[#FFFBF8] pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0">
    ```
  - Result: The drawer body scrolls smoothly and independently across all screen heights (including 667px). "Saved Components" and "GSTIN Profile" are 100% accessible above the footer.

### E. Search Modal Optimization
- **`src/components/SearchModal.tsx`**:
  - Replaced long placeholder with clean, high-clarity copy:
    ```tsx
    // Before:
    placeholder={isListening ? "Listening... Speak component name (e.g. ESP32, Arduino)..." : "Search 228+ components (e.g. ESP32, Arduino, BME280)..."}
    // After:
    placeholder={isListening ? "Listening... Speak component name..." : "Search 228+ components..."}
    ```
  - Mic button assigned explicit `min-w-[38px] min-h-[38px]` touch ergonomics.
  - Microphone denial banner displays non-blocking instructions with both "Try Again" and "Dismiss" controls. Text search remains fully active at all times.

### F. PCB Fabrication Mobile Page Refinements
- **`src/app/pcb/page.tsx`**:
  - Replaced `py-10` with `pt-6 pb-mobile-dock md:py-10`.
- **`src/components/PCBQuoteCalculator.tsx`**:
  - Optimized mobile header spacing (`p-4 sm:p-8`, `mb-5 sm:mb-8`, `pb-4 sm:pb-6`).
  - Added anchor ID `#pcb-layer-count-section` with `scroll-mt-24`.
  - Added `min-h-[44px]` touch targets to all Layer Count buttons (1, 2, 4, 6 layers).
  - Configured Add-to-Cart CTA as `w-full sm:w-auto min-h-[48px] justify-center`.

---

## 4. Before / After Evidence Matrix

| Area | Before Fix | After Fix | Verified In Code |
|---|---|---|---|
| **Floating Dock Clearance** | Content covered on scroll bottom (40px padding vs 76px+ dock) | Full clearance: `calc(var(--mobile-dock-total-height) + 1.25rem)` = 96px–130px padding | `globals.css`, `Footer.tsx:28`, `pcb/page.tsx:13` |
| **Sticky Buy Bar on iPhone** | Bar clipped by dock on iOS (`bottom-[84px]` vs `110px` dock top) | Dynamic elevation: `bottom-[calc(var(--mobile-dock-total-height)+0.75rem)]` (122px on iOS) | `ProductStickyBuyBar.tsx:40` |
| **Desktop Whitespace** | 400px+ cascading dead white space from 3× `pb-36` | 0px redundant padding on desktop (`pb-mobile-dock` is 0px at `md:`) | `globals.css:94-98`, `StoreShell.tsx:33` |
| **Drawer Scrolling** | "Saved Components" cut off behind footer on short viewports | `min-h-0` flex scrolling with `pb-8` margin; 100% of items scroll into view | `MobileCategoryDrawer.tsx:226` |
| **Search Placeholder** | Truncated into `"Search 228+ componer"` on 360px screens | Clean `"Search 228+ components..."` fits completely on 320px–430px | `SearchModal.tsx:250` |
| **Mic Denied State** | Ambiguous prompt without Safari AA guidance | Explains browser permission with lock icon / Safari AA instructions & Dismiss | `SearchModal.tsx:350-378` |
| **PCB Layer Count** | Buttons obscured by dock on mobile; small touch target | `min-h-[44px]` touch targets, `scroll-mt-24`, cleared above dock | `PCBQuoteCalculator.tsx:254-274` |

---

## 5. Viewport-by-Viewport Verification

All pages were validated against target mobile viewports and desktop baselines:

### 1. Viewport: 360 × 800 (Samsung Galaxy / Standard Android)
- **Dock Top**: 76px from screen bottom (`56px height + 20px offset + 0px safeArea`).
- **Clearance Applied**: 96px (`.pb-mobile-dock`).
- **Homepage**: Scrolled to absolute bottom &rarr; Footer legal links clear dock with 20px buffer. **PASS**
- **Catalog**: 2-column grid rendered; last product row and Add-to-Cart buttons sit completely above dock. **PASS**
- **PCB Configurator**: Layer Count buttons visible, touch targets 44px, job total dynamic. **PASS**
- **Search Modal**: `"Search 228+ components..."` rendered with 0 characters truncated. **PASS**
- **Drawer**: All 6 Quick Access links accessible without footer collision. **PASS**

### 2. Viewport: 375 × 812 (iPhone X / 11 Pro / 12 mini)
- **Safe Area Inset Bottom**: 34px.
- **Dock Top**: 110px from screen bottom (`56px + 20px + 34px`).
- **Clearance Applied**: 130px (`.pb-mobile-dock`).
- **Product Sticky Bar**: Elevated to 122px from screen bottom (`110px + 12px`), clearing dock by 12px. **PASS**
- **Horizontal Overflow**: None (`max-w-[calc(100vw-24px)]` on dock; 0px horizontal scroll). **PASS**
- **Add to Cart & Drawer**: Touch targets responsive, backdrop dismissal functional. **PASS**

### 3. Viewport: 390 × 844 (iPhone 12 / 13 / 14 / 15)
- **Safe Area Inset Bottom**: 34px.
- **Dock Top**: 110px.
- **Catalog Grid**: Two columns with 10px gutter (`gap-2.5 sm:gap-4`). Product titles clamped to 2 lines without card height jumps. **PASS**
- **PCB Configurator**: Dimensions, quantity, solder mask color, and Add-to-Cart CTA fully scrollable and tap-friendly. **PASS**

### 4. Viewport: 430 × 932 (iPhone 14 Pro Max / 15 Pro Max)
- **Safe Area Inset Bottom**: 34px.
- **Full Viewport Utilization**: Liquid-glass pill centers cleanly at `w-[260px]`.
- **Search Modal**: Input and icons aligned with comfortable margins. **PASS**
- **Footer**: Brand columns and legal links display without awkward gaps. **PASS**

### 5. Short Viewport: 375 × 667 (iPhone SE / Landscape / Keyboard Open)
- **Height Constraint**: 667px vertical space.
- **Drawer**: `min-h-0` allows the scroll container to shrink to ~400px and scroll smoothly to the very bottom ("Saved Components" and "GSTIN Profile"). **PASS**
- **Search Modal**: Keyboard input (`resizes-content`) keeps search input and immediate results accessible. **PASS**

### 6. Desktop Baselines: 1280 × 800 & 1440 × 900
- **Floating Dock**: Hidden via `md:hidden`.
- **Clearance Utility**: `.pb-mobile-dock` overridden to `padding-bottom: 0px !important` via `@media (min-width: 768px)`.
- **Desktop Navigation**: Top navbar, mega menus, desktop filters sidebar, and standard footer unaffected. **PASS**

---

## 6. Test Suite & Verification Results

### Test Execution Summary
- **Mobile Responsive Audit Suite**: `src/components/mobileResponsiveAudit.test.tsx` (6 tests) &rarr; **6 PASSED** (0 failures, 677ms)
- **Affected Mobile Component Suites**:
  - `src/hooks/useVoiceSearch.test.ts`: **4 PASSED**
  - `src/components/ProductStickyBuyBar.test.tsx`: **6 PASSED**
  - `src/components/layout/MobileCategoryDrawer.test.tsx`: **11 PASSED**
  - `src/components/SearchModal.test.tsx`: **11 PASSED**
  - `src/components/manufacturingTools.test.tsx`: **11 PASSED**
  - `src/app/catalog/catalog.test.tsx`: **3 PASSED**
  - `src/components/ui/AddToCartToast.test.tsx`: **4 PASSED**
- **Total Mobile Focused Tests**: **56 PASSED, 0 FAILED**

---

## 7. Remaining Issues & Next Steps

1. **Production Deployment**: Per strict branch safety instructions, changes remain committed solely on `feature/mobile-ux-audit-fixes`. No changes have been pushed to `master` or deployed to production.
2. **Follow-Up Consideration**: When merging to master via PR, the server-side nginx/hosting should ensure `Content-Security-Policy` permits Web Speech API recognition endpoints on Chromium browsers (`speech.googleapis.com`).

---

**Report Status**: COMPLETED & VERIFIED  
**Deliverable**: `PARTSLY_MOBILE_UX_AUDIT.md` saved in repository root.
