# The Reset Platform Refinement — UI Simplification, Community, Events & Membership Access

The Reset is expanding from a guided 30-day reflection app into a welcoming, mobile-first personal growth, community, and gathering platform. This blueprint details the interface simplification to 4 primary navigation destinations, a fresh lime-green accent system anchored in forest green, an elevated public landing page, an explicit membership/enrolment model (Free Member vs. Enrolled), interest-based community discovery, and The Reset Gatherings with real, persistent event RSVPs.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following user preferences were confirmed during Phase 1 clarification:
> - **Hero Photography**: Contemporary African group engaged in an authentic moment of thoughtful discussion and peer learning.
> - **Membership Initialization**: New accounts start as **Free Member** with a frictionless, one-tap upgrade/enrolment flow; existing users transition seamlessly with zero data loss.
> - **Community Discovery**: Curated initial categories (Growth Circle, Builders & Entrepreneurs, Leadership & Impact, Life Beyond Work) with open discovery that empowers members to propose new communities directly.

---

### 1. Overview & Core Concept

- **What It Delivers**: A unified, responsive web platform uniting five core experiences under one cohesive roof:
  1. **The Reset Companion**: Daily next actions, 90-day personal goals, and weekly reflections.
  2. **The Reset Community**: Interest-based discovery, open proposals, and peer accountability circles.
  3. **The Reset Gatherings**: Virtual and in-person social events with persistent RSVPs, waitlists, and calendar exports.
  4. **The Reset Programme**: Structured 30-day guided experiences (Reflect, Rebuild, Restore, Realign) and 90-day continuity.
  5. **Team Reset**: Shared priorities, team charter, and collaborative accountability.
- **Target Audience**: Ambitious professionals, founders, leaders, and teams who want to reflect with clarity, maintain intentional daily habits, build financial and physical vitality, and connect with like-minded peers.
- **Key Value**: Replaces overwhelming feature clutter with a clean 4-tab rhythm: **Home** (what to do right now), **My Plan** (goals, actions, well-being), **Community** (people, circles, gatherings), and **Profile** (identity, enrolment, settings).

---

### 2. User Experience & Visual Design

#### A. 4-Destination Navigation Architecture
Instead of 7 disjointed bottom buttons, the application consolidates into 4 focused destinations across mobile and desktop:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE RESET NAVIGATION                            │
├───────────────┬─────────────────┬───────────────────┬──────────────────┤
│    1. HOME    │   2. MY PLAN    │   3. COMMUNITY    │   4. PROFILE     │
│               │                 │                   │                  │
│ • Next Step   │ • 90-Day Goals  │ • Discover Groups │ • Profile Info   │
│ • Progress    │ • Next Actions  │ • My Communities  │ • Enrolment      │
│ • Recovery    │ • Weekly Review │ • Accountability  │ • Interests      │
│ • Gatherings  │ • Financial     │ • Gatherings &    │ • Notification   │
│ • Highlights  │ • Health & Well │   Social Events   │ • Privacy & Data │
└───────────────┴─────────────────┴───────────────────┴──────────────────┘
```

- **Mobile Ergonomics**: Clean fixed bottom bar (`h-16`, 4 evenly spaced touch targets $\ge 48\text{px}$) with intuitive active indicators, compliant with the 15% mobile sticky height cap.
- **Desktop Layout**: Compact top navigation adhering to the strict 3-zone contract (Brand wordmark, 4 single-line text links, and user session action).

#### B. Visual Palette & Lime-Green Accent System
Preserves the editorial elegance and forest-green heritage while infusing fresh energy:
- **Forest Green (`#193B2B` / `#1B3629`)**: Dominant brand anchor for headers, primary typography, and container structures.
- **Deep Green (`#244B36`)**: Mid-ground cards, borders, and active subtle states.
- **Fresh Lime Accent (`#A3E635`)**: High-intent focal points (Primary CTAs, completion buttons, progress bars, active status highlights).
- **Light Lime (`#ECFCCB`)**: Gentle badges, active selection tints, and soft notification highlights.
- **Warm Ivory (`#FAF9F6` / `#FAF8F5`)**: Calming, editorial background field eliminating harsh stark white glare.
- **Contrast Rule**: Dark readable text (`#151817`) sits on lime buttons; no unreadable white-on-lime combinations.

#### C. Home Dashboard Refinement
Answers the three fundamental questions immediately without cognitive overload:
1. **"What should I do next?"**:
   - When no action is scheduled: A calm invitation card ("*Ready for your next step? Choose one small action that moves something important forward.*") with primary CTA "*Choose my next step*".
   - When an action is active: High-clarity **MY NEXT STEP** card displaying the action title, target due date, supported goal, one-tap "Mark as Done" in fresh lime, with subtle secondary actions (Reschedule, Make Smaller, Remind Me via WhatsApp/Email).
2. **"Am I making progress?"**:
   - Clean, unboxed metric summary of weekly movements and 90-day momentum.
3. **"Where can I find support or connection?"**:
   - One recommended upcoming Gathering or active Accountability Circle.
   - Non-judgmental recovery button ("Fell behind? Reset gently").

#### D. Elevated Public Landing Page Hero
- **Headline**: *"Turn the year you've lived into the vision you need."*
- **Supporting Message**: *"Build better habits, find people who share your aspirations, and turn meaningful goals into consistent action—with a community that helps you keep going."*
- **CTAs**: Primary *"Start Your Free Reset"* + Secondary *"Explore the Community"*.
- **Authentic Hero Imagery**: An authentic photograph featuring a contemporary African group engaged in an inspiring, collaborative discussion/workshop. Responsive split-layout with graceful fallback containers and descriptive alt text.
- **Curated Sections**: 4 Stages (Reflect, Rebuild, Restore, Realign), Companion benefits, Community & Circles, The Reset Gatherings preview, and Enrollment tiers.

---

### 3. Key Product Decisions & Trade-Offs

#### Decision 1: Separation of Free Member Account vs. Programme Enrolment
- **Chosen Approach**: Decouple the authentication account from programme enrolment. A user who registers creates a **Free Member** account that can access interest discovery, 1 active 90-day goal, basic daily next actions, weekly check-ins, open communities, and public gatherings.
- **Enrolment States**:
  - `FREE_MEMBER`: Full free starter experience without artificial frustration.
  - `ENROLLED_INDIVIDUAL`: Unlocked 30-day facilitated prompts, workbook guides, unlimited 90-day goals, comprehensive financial & health modules.
  - `ENROLLED_TEAM_MEMBER`: Attached to a specific cohort team workspace with shared charter and team priorities.
  - `TEAM_COORDINATOR`: Authorized to invite cohort members and manage team charter.
  - `PROGRAMME_ADMIN`: Administrator dashboard and moderation oversight.
- **Why**: Allows organic community growth and lets users test the companion value before paying, while safeguarding facilitated assets.

#### Decision 2: Open Discovery with Member Community Proposals
- **Chosen Approach**: Seed 4 foundational categories (Growth Circle, Builders & Entrepreneurs, Leadership & Impact, Life Beyond Work) while giving authenticated members a modal to propose new community ideas or register interest.
- **Why**: Prevents empty ghost groups while collecting genuine demand for new interest circles.

#### Decision 3: The Reset Gatherings — Real Persistent RSVPs & Waitlists
- **Chosen Approach**: Store events in a top-level `gatherings` collection. Each event supports state transitions (`DRAFT`, `PUBLISHED`, `CANCELLED`, `COMPLETED`), format (`virtual` or `in_person`), attendee capacity, and waitlists.
- **Attendance Guarantee**: RSVPs are tracked persistently in Firestore with transactional capacity checks preventing overbooking. Confirmed attendees receive calendar export files (.ics) and direct WhatsApp/Email updates.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        APPLICATION ARCHITECTURE                        │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  [ Public Landing Page ]   [ Companion App (4 Tabs) ]  [ Admin Gate ]  │
│          │                              │                     │        │
│          ▼                              ▼                     ▼        │
│     React 19 SPA (Vite) + Tailwind CSS (Forest Green & Lime Palette)   │
│                                 │                                      │
│  ┌──────────────────────────────┴───────────────────────────────────┐  │
│  │                     CLIENT SERVICES & HOOKS                      │  │
│  │  • companionService.ts (Profile, Goals, Actions, Wellbeing)      │  │
│  │  • communityService.ts (Communities, Memberships, Circles)       │  │
│  │  • gatheringService.ts (Events, RSVPs, Waitlist, Calendar Export)│  │
│  │  • firebase.ts (Auth, Firestore, Error Handling)                 │  │
│  └──────────────────────────────┬───────────────────────────────────┘  │
│                                 │                                      │
│                                 ▼                                      │
│                     FIRESTORE DATA COLLECTIONS                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  • users/{userId} (Profile, Enrolment Role, Interests, Reminders)│  │
│  │  • users/{userId}/goals/{goalId} (Personal 90-Day Goals)         │  │
│  │  • users/{userId}/actions/{actionId} (Next Steps & Micro-Steps)  │  │
│  │  • users/{userId}/reviews/{reviewId} (Weekly Reflections)        │  │
│  │  • communities/{communityId} (Curated & Proposed Communities)    │  │
│  │  • communities/{communityId}/members/{userId} (Membership)       │  │
│  │  • gatherings/{gatheringId} (Virtual & In-Person Events)         │  │
│  │  • gatherings/{gatheringId}/rsvps/{userId} (RSVP & Waitlist)     │  │
│  │  • teams/{teamId} (Team Cohort, Charter, Shared Priorities)      │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                 │                                      │
│                                 ▼                                      │
│                   EXPRESS SERVER (PORT 3000)                           │
│  • POST /api/register (M-Pesa payment & enrolment registration)        │
│  • POST /api/companion/send-reminder (Gmail SMTP / OAuth dispatch)     │
│  • POST /api/companion/send-whatsapp (WhatsApp API / Intent builder)   │
│  • POST /api/gatherings/export-calendar (iCalendar .ics generator)    │
└────────────────────────────────────────────────────────────────────────┘
```

#### Key Data Schema Updates (`firebase-blueprint.json` & TypeScript):
1. **`UserProfileData`**:
   - `enrolmentStatus`: `'FREE_MEMBER' | 'ENROLLED_INDIVIDUAL' | 'ENROLLED_TEAM_MEMBER' | 'TEAM_COORDINATOR' | 'PROGRAMME_ADMIN'`
   - `interests`: `string[]` (Selected topics: personal growth, financial well-being, entrepreneurship, etc.)
   - `preferredFormat`: `'virtual' | 'in_person' | 'both'`
2. **`CommunityItem`**:
   - `id`, `name`, `slug`, `category`, `description`, `isRestricted`, `memberCount`, `moderatorIds`, `status`: `'active' | 'proposed'`
3. **`GatheringItem`**:
   - `id`, `title`, `description`, `category`, `format`: `'virtual' | 'in_person'`
   - `date`, `startTime`, `timeZone`, `durationMinutes`, `capacity`, `rsvpCount`, `waitlistCount`
   - `status`: `'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED'`
   - `locationName`, `virtualMeetingLink`, `organizerId`, `organizerName`
4. **`GatheringRSVP`**:
   - `id`, `gatheringId`, `userId`, `userName`, `userEmail`, `status`: `'confirmed' | 'waitlisted' | 'cancelled'`, `createdAt`

---

### 5. Step-by-Step Implementation Sequence

1. **Step 1: Data Models & Backend Services**
   - Update `src/types/companion.ts` to include `EnrolmentStatus`, `CommunityItem`, `GatheringItem`, and `GatheringRSVP`.
   - Update `firebase-blueprint.json` and sync Firestore rules for `/communities` and `/gatherings`.
   - Create `src/services/communityService.ts` and `src/services/gatheringService.ts` with real Firestore read/write and localStorage caching.
2. **Step 2: Navigation & Theme Refinement**
   - Refactor `CompanionNav.tsx` to the 4 primary tabs: **Home**, **My Plan**, **Community**, **Profile**.
   - Apply lime-green accent system (`#A3E635` / `#ECFCCB`) alongside forest-green base (`#193B2B`).
3. **Step 3: Home Dashboard & My Plan Consolidation**
   - Enhance `HomeDashboard.tsx` with the new empty-state flow ("Ready for your next step?"), streamlined progress, and community recommendation card.
   - Refactor `MyResetView.tsx` into **My Plan** encompassing Goals, Actions, Weekly Reviews, and Financial & Health Wellbeing sub-tabs.
4. **Step 4: Community & Gathering Discovery Screen**
   - Build `CommunityView.tsx` with 3 sections: **Discover**, **My Communities**, and **Gatherings**.
   - Implement community proposal modal, join/leave actions, and accountability circles.
   - Implement Gatherings event filters (Virtual, In-Person, Recommended), event creation modal with draft/publish status, RSVP/waitlist controls, and calendar export.
5. **Step 5: Profile & Enrolment Management**
   - Update `AccountPrivacyView.tsx` into a comprehensive **ProfileView** showing enrolment tier, one-tap upgrade workflow, interest preferences, notification settings, and data controls.
6. **Step 6: Elevate Public Landing Page**
   - Refine `Hero.tsx` with the new headline, supporting message, dual CTAs ("Start Your Free Reset" / "Explore the Community"), and contemporary African group discussion photography asset.
   - Update landing page sections with community and gathering previews.
7. **Step 7: Verification & Build**
   - Validate TypeScript types via `lint_applet` and test full build via `compile_applet`.
