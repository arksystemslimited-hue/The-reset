# The Reset — Hero Statement, Header Color & African Photography Update

Comprehensive implementation plan to refine the top-of-page presentation and imagery for The Reset. This plan aligns the hero typography and kicks, transforms the Header to Burnt Clay with crisp white accents, and updates the core visual assets to feature authentic African subjects in reflective natural landscapes and intimate circle discussions.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions were clarified and confirmed during Phase 1:
> - **Header Color & Contrast**: The main navigation Header will shift to **Burnt Clay (`#C96B4B`)** with white typography, warm canvas accents, and high-contrast call-to-action styling.
> - **Imagery Aesthetic & Demographics**: Generated and curated photographic assets will feature **African subjects** set in **reflective outdoor natural landscapes** and **intimate community circle discussions**, celebrating warmth, contemplation, and authentic connection.
> - **Hero Statement**: The headline will be updated directly to **"A space for Becoming"**, and all kicker tags/wording above the headline will be cleanly removed for an uncluttered, confident editorial entry.

---

### 1. Overview & Core Concept

- **What It Delivers**:
  1. **Direct Editorial Impact**: Immediate visual clarity by presenting the primary brand statement **"A space for Becoming"** without distracting kicker labels or pre-headers.
  2. **Elevated Header Presence**: Rich Burnt Clay navigation bar (`#C96B4B`) that visually anchors the page against the Warm Canvas background, providing clear visual contrast and immediate recognition.
  3. **Culturally Grounded Photography**: High-fidelity photographic assets featuring African individuals and communities in serene natural landscapes, journal reflection settings, and intimate gathering circles.

---

### 2. User Experience & Visual Design

#### A. Header Architecture & Color Styling
- **Background**: Burnt Clay (`#C96B4B` / `bg-[#C96B4B]/95`) with subtle border separator (`#A65437`).
- **Brand Wordmark**: Crisp white typography (`text-white`) with the official The Reset brand symbol.
- **Navigation Links**: High-legibility Warm Canvas tones (`text-[#F7F2EA]/90 hover:text-white`), with active states underlined by a subtle Warm Canvas accent bar.
- **Primary Action (CTA)**: High-contrast Reset Merlot pill/button (`bg-[#542F3A] text-white hover:bg-[#3E212A]`) or crisp light canvas button (`bg-[#F7F2EA] text-[#542F3A] hover:bg-white`) ensuring WCAG AA contrast.
- **Mobile Drawer**: Responsive Burnt Clay panel with clean touch targets ($\ge 44\text{px}$).

#### B. Hero Section Refinements
- **No Kicker Labels**: The pill/tag cluster (`"A space for becoming · A personal growth community"`) above the headline is eliminated.
- **Headline**: Sized confidently (`clamp(2.5rem, 5vw, 4.5rem)`) in Manrope bold: **"A space for Becoming"**.
- **Narrative Subtitle**: Preserves the core descriptor: *"The Reset brings individuals together through meaningful experiences, practical learning and intentional action, helping you grow, connect and make meaningful progress in your life."*
- **Action Buttons**: Preserves primary "Join The Reset" and secondary "Explore Communities" / "The Four Pillars" navigation.

#### C. African Photographic Assets Generation
Using the image generation tooling, we will generate four high-fidelity photographic assets:
1. **Hero Primary Asset (`hero_african_circle_gathering`)**: African adults in an intimate circle discussion in a warm, lush outdoor natural setting during golden hour, expressing genuine reflection and shared connection.
2. **Flagship Programme Asset (`programme_african_reflection_journey`)**: An African individual sitting peacefully in a scenic natural landscape with a journal, reflecting with intentional stillness in morning light.
3. **Gatherings & Workshops Asset (`gatherings_african_community_salon`)**: An outdoor pavilion gathering of African participants engaged in an earnest, supportive conversation circle surrounded by organic greenery.
4. **The Commons Asset (`commons_african_learning_space`)**: An African adult reading a thoughtful book in a sunlit open-air verandah surrounded by nature and literature.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Removal of Kicker vs. Secondary Title Placement**
  - *Chosen Approach*: Fully remove the kicker container above the headline in `Hero.tsx`.
  - *Why*: The user explicitly requested to "remove all wording above the Hero Section". Dropping the eyebrow tag lets "A space for Becoming" act as the single, commanding focal point.
- **Decision 2: Header CTA Contrast**
  - *Chosen Approach*: Use a Reset Merlot (`#542F3A`) or Warm Canvas (`#F7F2EA`) button on the Burnt Clay (`#C96B4B`) Header bar.
  - *Why*: A Burnt Clay button on a Burnt Clay header would create zero contrast; using the contrasting brand Merlot or Canvas delivers crisp visual hierarchy.
- **Decision 3: Dedicated Asset Integration**
  - *Chosen Approach*: Generate clean local JPEG assets and link them directly across `Hero.tsx`, `FlagshipProgrammeSection.tsx`, `GatheringsSection.tsx`, and `TheCommonsLandingSection.tsx`.
  - *Why*: Avoids brittle external image CDNs, prevents layout shift, and ensures rapid offline-capable loading.

---

### 4. Technical Architecture & System Layout

```
┌────────────────────────────────────────────────────────┐
│ Header.tsx                                             │
│ Background: #C96B4B (Burnt Clay)                       │
│ Text: White & Warm Canvas | CTA: Reset Merlot #542F3A  │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│ Hero.tsx                                               │
│ [No Kicker/Eyebrow Text]                               │
│ Headline: "A space for Becoming"                       │
│ Image: hero_african_circle_gathering (Natural Setting) │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│ Brand Sections (Four Pillars, Programme, Gatherings)   │
│ Integrated with African outdoor & gathering imagery    │
└────────────────────────────────────────────────────────┘
```

---

### 5. Execution Steps (Post-Approval)

1. **Asset Generation**: Generate the 4 African-centered outdoor landscape and community circle images using `generate_image`.
2. **Header Redesign (`src/components/Header.tsx`)**: Update header container, links, mobile drawer, and CTA to Burnt Clay (`#C96B4B`) with white text and accents.
3. **Hero Update (`src/components/Hero.tsx`)**:
   - Remove the kicker element above the headline.
   - Update `h1` headline to `"A space for Becoming"`.
   - Wire the newly generated African hero image with accessible alt text.
4. **Section Image Wiring**: Update `FlagshipProgrammeSection.tsx`, `GatheringsSection.tsx`, and `TheCommonsLandingSection.tsx` to reference the new African-subject photography.
5. **Build Verification**: Run `lint_applet` and `compile_applet` to verify compilation and layout integrity.
