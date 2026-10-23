# The Reset — Admin Security Hardening, Editorial CMS & Community Management

A comprehensive architectural plan to remediate administrative access security, introduce a full-featured editorial content management system (CMS) with reviewer moderation, empower community owners with circle lifecycle controls, and enable member article contributions across The Reset and My Reset.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following user preferences were confirmed during clarification:
> - **Admin Authentication**: Authenticate verified administrators strictly via Google Sign-In matching authorized administrative accounts (`thereset.startwiser@gmail.com`). Remove all hardcoded passcodes, client-side secret checks, and public footer links.
> - **Article Storage**: Persist editorial articles and member submissions in Firestore collections (`/articles` and `/article_submissions`), initialized and seeded from the current curated insights articles.
> - **Member Submission Discovery**: Provide dual entry points for article submissions—both inside the **Profile** (dedicated "My Contributions" tab) and inside the **Community** hub ("Contribute an Article" action).

---

### 1. Overview & Core Concept

- **What It Delivers**:
  1. **Zero-Secret Admin Security**: Complete elimination of hardcoded passcodes (`reset2026!`), UI credential hints, and public admin navigation links. Administrative routes and API mutations are safeguarded by Firebase Google Auth and server-side email verification against trusted admin records.
  2. **Editorial Content Management System (CMS)**: A dedicated admin workspace supporting full article lifecycles (Draft, Pending Review, Published, Archived), markdown/rich formatting with sanitization, instant previews, category assignment, reading time calculation, and soft/hard deletion with confirmation.
  3. **Member Article Submissions & Editorial Review**: Authenticated members can draft, submit, and track articles from both My Reset Profile and Community. Editors can review, approve, request changes with reviewer notes, or reject.
  4. **Community & Circle Lifecycle Management**: Authorized circle owners and moderators gain complete management controls (edit title, description, cover image, topic tags, membership approval mode, member removal, and archiving).
  5. **Clear Content Boundaries**: Strict architectural separation between **Insights** (original long-form editorial essays and guides) and **The Commons** (curated third-party learning resources, books, podcasts, and video tools).
- **Target Audience**:
  - *Public Visitors*: Discover long-form published insights and community philosophy with zero exposure to administrative pathways.
  - *Active Members*: Reflect, track 90-day goals, join circles, and contribute thought leadership.
  - *Circle Owners & Moderators*: Cultivate discussions, review membership requests, and update group settings.
  - *Platform Editors & Administrators*: Curate editorial content, moderate submissions, and oversee system health securely.

---

### 2. User Experience & Visual Design

#### A. Navigation & Entry Integrity
- **Public Header & Footer**:
  - The public top navigation retains the clean 3-zone contract: Brand wordmark (`The Reset`), 4 single-line links (`Programme`, `Community`, `Insights`, `FAQs`), and 1 primary CTA (`My Reset` / `Reserve Spot`).
  - **Security Removal**: Remove the `Facilitator & Admin` link from `Footer.tsx`. The admin portal (`/admin`) remains an unadvertised, direct-navigation route accessible only to verified administrators.
- **Admin Authentication Experience**:
  - Remove the plaintext passcode input and remove the text hint ("Default passcode is reset2026!").
  - Present an elegant, secure Google Sign-In interface: "Sign in with your authorized administrator Google account".
  - If a signed-in user's email does not match an authorized administrator, display a clean, non-revealing error message ("Access restricted to authorized personnel") without leaking system internals.

#### B. Admin Editorial CMS Dashboard
- **Tabs & Filters**: Segmented view for **All Articles**, **Published**, **Drafts**, **Pending Submissions**, and **Archived**.
- **Article Editor View**:
  - Clean two-column or split-pane editor: Title, Slug (auto-generated with manual override), Excerpt/Kicker, Category, Reading Time, Cover Image URL / generator, and Content area.
  - Live Preview toggle rendering typography matching the public `/insights/:slug` view.
  - Publishing controls: "Save as Draft", "Submit for Review", "Publish Now", "Unpublish to Draft", "Archive", and "Delete Article" (with a two-step confirmation modal).
- **Submissions Moderation Queue**:
  - Dedicated reviewer tray showing author name, submission date, proposed category, and status.
  - Actions: **Approve & Publish**, **Request Changes** (with author-visible feedback note), or **Decline** with feedback.

#### C. Member Article Submissions in My Reset
- **Discovery Locations**:
  1. *Community Hub*: "Contribute an Article" button in the Community actions bar.
  2. *Profile View*: "My Contributions" tab alongside Enrolment, Interests, and Notification settings.
- **Submission Workflow**:
  - Simple, distraction-free modal/drawer to draft titles, kickers, categories, and content.
  - Real-time status tracker: `Draft` → `Pending Review` → `Changes Requested` → `Published`.
  - When changes are requested, the member sees the editor's constructive note and can update and resubmit with one tap.

#### D. Community & Circle Management Modal
- **Owner Controls**:
  - When the viewing user is the `ownerId` or listed in `moderatorIds`, a "Manage Circle" gear icon appears on the circle card and detail view.
  - Settings Modal:
    - Edit name, description, cover image, and tags.
    - Set joining policy (`Open` vs. `Approval Required`).
    - View roster of members with "Remove Member" and "Promote to Moderator" options.
    - Danger zone: "Archive Circle" or "Delete Circle" with safety confirmation.

#### E. Visual Aesthetics & Styling Discipline
- **Color Discipline**:
  - 60% Neutral Canvas: Warm ivory (`#FAF9F6`) on public pages; deep calm slate/forest backgrounds for dark elements.
  - 30% Structural Surfaces: Forest green (`#193B2B`), muted card containers (`#244B36` / `#F3F4F1`), hairline dividers (`border-emerald-900/10`).
  - 10% Fresh Lime Accent: High-intent buttons and active states (`#A3E635` text `#151817`).
- **Zero-Pill Rule**: Metadata (dates, read time, author name, category) rendered as clean unboxed text separated by subtle middots (`·`).
- **Typography**: Space Grotesk for bold headlines; Plus Jakarta Sans for body prose; tabular numerals (`tabular-nums`) for dates, times, and statistics.

---

### 3. Key Product Decisions & Trade-Offs

#### Decision 1: Pure Google OAuth Verification vs. Passcode
- **Chosen Approach**: Transition admin authorization entirely to Google Sign-In with server-verified admin email checks against `thereset.startwiser@gmail.com` (and environment-configurable admin lists).
- **Why**: Completely eliminates vulnerable hardcoded credentials (`reset2026!`) in frontend source code and network payloads. Leverages Google OAuth security, session timeouts, and verified identity tokens.
- **Revocation & Audit**: Every administrative mutation checks the Firebase Bearer token or authenticated user session on the server. Sensitive actions (publish, archive, delete, role change) generate audit log records with timestamps and actor emails (never logging credentials).

#### Decision 2: Firestore-Backed Articles with Seed Fallback
- **Chosen Approach**: Store editorial articles and member submissions in Firestore collections `articles` and `article_submissions`. If Firestore is uninitialized, seed it automatically from `src/data/insightsData.ts` on first admin boot or server boot.
- **Why**: Allows editors to publish, edit, and moderate articles without code deployments or server restarts, while ensuring 100% backward compatibility with existing static routes and SEO metadata.

#### Decision 3: Member Submission Lifecycle Protection
- **Chosen Approach**: Submissions live in a dedicated `article_submissions` collection with state transitions: `draft` -> `submitted` -> `changes_requested` -> `approved` -> `published`. Approved articles copy into the public `articles` collection with `authorType: 'member'`.
- **Why**: Prevents untrusted member content from leaking directly into the public indexing sitemap or Insights feed before editorial review.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE RESET ARCHITECTURE                          │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  [ Public Insights ]      [ My Reset Community ]     [ Admin Portal ]  │
│  • Published articles     • Propose Circles          • Manage Articles │
│  • Category filters       • Manage Owned Circles     • Moderate Drafts │
│  • Article JSON-LD        • Submit Contributions     • Circle Auditing │
│           │                          │                       │         │
│           ▼                          ▼                       ▼         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     CLIENT APPLICATION (SPA)                     │  │
│  │  • articleService.ts (CRUD, drafts, review, publish, seed)       │  │
│  │  • communityService.ts (circle CRUD, member management, archive) │  │
│  │  • AdminLoginGate.tsx (Google Auth verified email gate)          │  │
│  │  • ArticleEditor.tsx (Rich markdown editor, live preview)        │  │
│  └──────────────────────────────────┬───────────────────────────────┘  │
│                                     │                                  │
│                                     ▼                                  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     EXPRESS SERVER (PORT 3000)                   │  │
│  │  • GET  /api/insights (Only published articles + cache headers)  │  │
│  │  • POST /api/admin/verify-session (Google Auth UID/email verify) │  │
│  │  • POST /api/admin/articles (Create/edit/publish/archive/delete) │  │
│  │  • POST /api/admin/submissions/review (Approve/changes/reject)   │  │
│  │  • GET  /sitemap.xml (Dynamically reflects all published articles)│ │
│  └──────────────────────────────────┬───────────────────────────────┘  │
│                                     │                                  │
│                                     ▼                                  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      FIRESTORE DATABASE                          │  │
│  │  • /articles/{articleId} (Editorial published & draft articles)  │  │
│  │  • /article_submissions/{subId} (Member drafts & review records) │  │
│  │  • /communities/{communityId} (Circles with owner & mod roles)   │  │
│  │  • /admin_audit_logs/{logId} (Administrative audit trail)        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

#### Data Schema Additions (`firebase-blueprint.json` & TypeScript):

1. **`Article`**:
   - `id`: `string`
   - `slug`: `string` (unique, URL-friendly)
   - `title`: `string`
   - `kicker`: `string`
   - `excerpt`: `string`
   - `content`: `string` (markdown or structured text)
   - `category`: `'Reflect' | 'Rebuild' | 'Restore' | 'Realign' | 'Personal Growth' | 'Financial Well-Being' | 'Health & Vitality'`
   - `readingTimeMinutes`: `number`
   - `coverImageUrl`: `string`
   - `author`: `{ name: string, role: string, avatarUrl?: string, uid?: string }`
   - `status`: `'draft' | 'published' | 'archived'`
   - `publishedAt`: `string | null`
   - `createdAt`: `string`
   - `updatedAt`: `string`

2. **`ArticleSubmission`**:
   - `id`: `string`
   - `userId`: `string`
   - `authorName`: `string`
   - `authorEmail`: `string`
   - `title`: `string`
   - `kicker`: `string`
   - `excerpt`: `string`
   - `content`: `string`
   - `proposedCategory`: `string`
   - `status`: `'draft' | 'pending_review' | 'changes_requested' | 'approved' | 'rejected'`
   - `reviewerNotes`: `string | null`
   - `publishedArticleId`: `string | null`
   - `createdAt`: `string`
   - `updatedAt`: `string`

3. **`AdminAuditLog`**:
   - `id`: `string`
   - `action`: `'publish_article' | 'unpublish_article' | 'delete_article' | 'approve_submission' | 'reject_submission' | 'archive_community'`
   - `actorEmail`: `string`
   - `actorUid`: `string`
   - `targetId`: `string`
   - `details`: `string`
   - `timestamp`: `string`

---

### 5. Step-by-Step Implementation Sequence

1. **Step 1: Admin Security Remediation**
   - In `src/components/Footer.tsx`, remove the `Facilitator & Admin` link from public navigation.
   - In `src/components/AdminLoginGate.tsx`, eliminate the hardcoded `reset2026!` default passcode, strip out displayed password hints, and replace with Google Sign-In checking the verified email (`thereset.startwiser@gmail.com`).
   - In `server.ts`, remove the exposed passcode verification route; add token/email verification middleware for all `/api/admin/*` routes and audit logging.
2. **Step 2: Article & Submission Data Models & Storage Service**
   - Update `firebase-blueprint.json` to define `Article`, `ArticleSubmission`, and `AdminAuditLog` entities.
   - Create `src/services/articleService.ts` to manage fetching published articles, drafting, updating, submitting, reviewing, and automatic seeding from `src/data/insightsData.ts`.
3. **Step 3: Admin Editorial CMS Dashboard**
   - Expand `src/components/AdminDashboard.tsx` with tabs: **Overview**, **Articles (CMS)**, **Submissions (Review Queue)**, **Communities & Circles**, and **Audit Logs**.
   - Build `ArticleEditorModal.tsx` with title, slug, excerpt, markdown content, category selector, reading time, live preview, and publish/draft toggles.
   - Build moderation actions with reviewer feedback notes for member submissions.
4. **Step 4: Public Insights Enhancement**
   - Update `src/components/InsightsView.tsx` and `src/components/ArticleDetailView.tsx` to query published articles from `articleService.ts` (with static fallback), preserving instant load, category filters, and search.
   - Ensure dynamic sitemap `/sitemap.xml` in `server.ts` includes published Firestore articles.
5. **Step 5: Community & Circle Owner Management**
   - In `src/components/CommunityView.tsx`, add a "Manage" action for circle owners/moderators.
   - Build `ManageCommunityModal.tsx` enabling owners to edit circle details, toggle approval requirements, remove members, and archive the circle.
6. **Step 6: Member Article Submissions in My Reset**
   - Add a "Contribute an Article" button in `CommunityView.tsx` and a "Contributions" tab in `AccountPrivacyView.tsx`.
   - Build `MemberSubmissionModal.tsx` allowing members to draft, submit for review, view reviewer feedback, and revise.
7. **Step 7: Verification & Build**
   - Run `lint_applet` to verify TypeScript compliance.
   - Run `compile_applet` to confirm the production build passes cleanly.
