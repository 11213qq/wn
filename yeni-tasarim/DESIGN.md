# Yiyingari Balık Ekmek — DESIGN.md (/awwwards)

## Phase 0: Brief
- **Subject:** Yiyingari Balık Ekmek, an Aegean coastal fish-sandwich (*balık ekmek*) and grilled seafood counter in Turkey.
- **Audience:** Hungry coastal diners walking by or sitting at evening tables scanning a QR code on their phone.
- **Job:** Present the 13-item menu with upfront TL prices (synced live from the owner's SQLite admin panel), let tables assemble a shared order ticket (*Masa Listem*), and entertain guests while they wait (*Ödül Çarkı*, mini-games, *Kılçık Falı*, stories).
- **Stack:** Existing zero-dependency static HTML/CSS/JS served by `server.mjs` (Node.js + SQLite) with real multi-page routes (`/`, `/menu.html`, `/404.html`) and native CSS cross-document View Transitions (`@view-transition { navigation: auto; }`).

## Phase 1: Concept Card
- **Idea:** The site is Yiyingari's blue-rimmed enamel menu board and counter ticket (*Emaye Tabak & Tezgâh Fişi*), where every dish row previews its real plate photo live and stamps directly onto your table ticket.
- **Metaphor:** Blue-rimmed Aegean white enamel plates and waxed deli counter tickets.
- **Signature:** Interactive ruled counter index on `/` where hovering any dish row updates a large sticky enamel plate preview beside the list (with click-to-detail and 1-tap ticket stamp), paired with a live-rotating 6-slice coastal prize wheel.
- **Emotion:** Sunlit, crisp, salt-air directness in under 3 seconds.
- **Motion verb:** Stamp and slide like a counter ticket (`cubic-bezier(0.22, 0.7, 0.28, 1)`).
- **Screenshot:** The four-corner enamel hero with giant tight-tracked neo-grotesk type beside the bright daylight balık ekmek portrait, or the interactive counter index with a crisp enamel plate preview floating beside the ruled price list.

## Phase 2: Art Direction System
### Palette (Sampled directly from the blue-rimmed enamel plates in `urun-*.webp`)
- **ground:** `#f5f7f9` (crisp enamel white)
- **surface:** `#ffffff` (pure porcelain)
- **cobalt (field):** `#0a366e` (Aegean enamel rim cobalt)
- **ink:** `#071a30` (deep harbor navy)
- **muted:** `#415a75` (weathered slate, ≥ 6.8:1 on `#f5f7f9`)
- **line:** `rgba(10, 54, 110, 0.16)` (enamel rim hairline)
- **accent:** `#c63322` (counter stamp red, ≥ 5.4:1 with white text)
- **lemon:** `#e6b422` (fresh lemon wedge highlight, used only on dark cobalt fields)

### Typography
- **Primary & Display:** `Plus Jakarta Sans` (self-hosted local variable `.woff2`, 400–800). Display headlines at `clamp(48px, 7.2vw, 112px)` with `-0.045em` tracking and `0.90` leading.
- **Figures:** Tabular numerals (`font-variant-numeric: tabular-nums`) for all prices, counts, and ticket numbers.
- **Case:** Sentence case everywhere; no uppercase tracked eyebrow spam, no forced serif italic clichés.

### Genericness Test
- Removed warm cream + terracotta + italic serif editorial defaults.
- Removed 3-column equal SaaS feature cards and 4-column equal product card grids on the homepage.
- Replaced with a stark blue-and-white Aegean enamel aesthetic, an interactive ruled counter index with live sticky plate preview, and real multi-page `/menu.html` routing with continuous View Transitions.
