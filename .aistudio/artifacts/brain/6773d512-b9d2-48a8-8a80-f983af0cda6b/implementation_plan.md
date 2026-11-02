# MyReset Brand Color System & Social Share Preview Card

Implementation plan to bring the full brand design system into the **MyReset (`/companion`)** member workspace using **Deep Reset Merlot contrast cards with Burnt Clay action buttons**, and generate a rich **branded social preview card (1200x630)** for WhatsApp, LinkedIn, X/Twitter, and iMessage link sharing.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following choices were confirmed in Phase 1:
> - **Social Link Preview Style**: Generate and configure a **branded social preview card** featuring the authentic African community hero gathering photograph, official The Reset logo mark, and primary tagline *"A space for Becoming · Your growth, in motion."*
> - **MyReset Color Treatment**: The member workspace will feature **Deep Reset Merlot (`#542F3A`) high-contrast cards** paired with **Burnt Clay (`#C96B4B`) primary action buttons**, Warm Canvas (`#F7F2EA`) surfaces, and Soft Peach (`#E9BBA7`) accents, removing all legacy emerald/lime hues.

---

### 1. Overview & Core Concept

- **What It Delivers**:
  1. **Cohesive Member Space**: Transforms the private personal growth companion (`/companion`) to mirror the warmth, maturity, and confidence of the public redesign, centering on Deep Reset Merlot focus containers, Burnt Clay milestone triggers, and Warm Canvas typography.
  2. **Rich Link Unfurling**: When users share `https://thereset.co.ke/` (or any sub-route) on WhatsApp, Twitter/X, Slack, Facebook, or LinkedIn, social crawlers will display a dedicated, high-resolution 1200×630 OpenGraph card with the African gathering scene and official wordmark.

---

### 2. User Experience & Visual Design

#### A. MyReset Member Space (`src/components/companion/`)
- **Dashboard Focal Container (`HomeDashboard.tsx`)**:
  - Main Focus Card: Deep Reset Merlot (`bg-[#542F3A]`) with Warm Canvas typography, Soft Peach (`#E9BBA7`) kickers, and Burnt Clay (`#C96B4B`) "Next Step" buttons.
  - Active Step Card (`MyNextStepCard.tsx`): Merlot header border, Burnt Clay completion pill, Warm Canvas background.
  - Goal & Habit Tracker: Progress bars in Burnt Clay with Soft Peach secondary track (replacing lime/green).
- **Plan & Goals (`MyPlanView.tsx`)**:
  - Segmented View Tabs: Merlot pill indicators, Burnt Clay active states.
  - Goal cards: Deep Merlot contrast badges, Burnt Clay "+ Add Action" and edit triggers.
- **Community & Wellbeing (`CommunityView.tsx`, `WellbeingView.tsx`)**:
  - Circle memberships: Burnt Clay "Joined" badge, Merlot discussion headers.
- **Modal Dialogs (`CompanionAuthModal.tsx`, `GoalCreationWizard.tsx`, `RecoveryFlowModal.tsx`)**:
  - Consistent Warm Canvas background, Merlot headers, and Burnt Clay submit buttons.

#### B. Branded Social Share Card & OpenGraph Integration
- **Asset Generation**:
  - Generate a 1200×630 (16:9 / 1.91:1) photographic social share card asset (`the_reset_social_share_card`) featuring:
    - The authentic African community garden gathering.
    - Prominent The Reset wordmark and brand symbol.
    - Taglines: *"A space for Becoming"* and *"Your growth, in motion."*
  - Save directly to `public/the-reset-og-share.png` and `public/the-reset-preview.jpg`.
- **OpenGraph & Twitter Tag Sync**:
  - `index.html`: Ensure `og:image`, `og:image:width: 1200`, `og:image:height: 630`, `twitter:card: summary_large_image`, and `twitter:image` resolve to the branded preview asset.
  - `server-seo.ts`: Ensure dynamic crawler requests for `/`, `/discover`, `/experiences`, etc. serve the new share card image URL and meta tags.
  - `src/utils/seo.ts`: Keep client-side route transitions in sync.

---

### 3. Key Technical Decisions & Trade-Offs

- **Decision 1: Static Pre-render in `public/` for Social Crawlers**
  - *Chosen Approach*: Write the generated image asset directly to `public/the-reset-og-share.png` and `public/the-reset-preview.jpg`.
  - *Why*: Social media crawlers (WhatsApp, Facebook, Twitter, iMessage) don't execute client-side JavaScript; they require a static, instantly accessible image file referenced in the raw HTML `<head>`.
- **Decision 2: Deep Merlot Contrast in MyReset**
  - *Chosen Approach*: Use Deep Reset Merlot (`#542F3A`) as the background for the primary daily focus container and stage banners, contrasted with Warm Canvas (`#F7F2EA`) text and Burnt Clay (`#C96B4B`) buttons.
  - *Why*: Delivers an intentional, mature workspace that commands focus without feeling clinical or sterile.

---

### 4. Technical Architecture & System Flow

```
┌────────────────────────────────────────────────────────┐
│ Social Link Shared (WhatsApp, Twitter, LinkedIn)      │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ Crawlers read raw HTML from server-seo.ts & index.html │
│ - og:image -> /the-reset-og-share.png (1200x630)       │
│ - og:title -> "The Reset | A space for Becoming"       │
│ - twitter:card -> summary_large_image                  │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ Member Space (MyReset /companion)                      │
│ - HomeDashboard: Deep Reset Merlot focus container     │
│ - Action Controls: Burnt Clay (#C96B4B) buttons        │
│ - Cards: Warm Canvas & Soft Peach accents             │
└────────────────────────────────────────────────────────┘
```

---

### 5. Execution Steps (Post-Approval)

1. **Social Share Card Generation**:
   - Generate high-fidelity social share card asset using `generate_image`.
   - Ensure the image is mirrored at `public/the-reset-og-share.png` and `public/the-reset-preview.jpg`.
2. **Meta Tags Configuration (`index.html` & `server-seo.ts`)**:
   - Update `index.html` and `server-seo.ts` with the new share preview image, titles, and descriptions.
3. **MyReset Sub-Components Theming (`src/components/companion/`)**:
   - Update `HomeDashboard.tsx` to use Deep Reset Merlot focus card with Burnt Clay buttons.
   - Update `MyNextStepCard.tsx` to replace green accents with Burnt Clay and Merlot.
   - Update `MyPlanView.tsx`, `CommunityView.tsx`, and `WellbeingView.tsx`.
   - Update `GoalCreationWizard.tsx` and `CompanionAuthModal.tsx`.
4. **Verification**:
   - Run `lint_applet` and `compile_applet`.
