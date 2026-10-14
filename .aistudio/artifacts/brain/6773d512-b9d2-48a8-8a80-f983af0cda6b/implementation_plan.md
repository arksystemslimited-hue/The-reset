# Dedicated Secure Admin Dashboard & Analytics (/admin)

A private, protected administrative portal accessible exclusively via the `/admin` route for `thereset.startwiser@gmail.com`, featuring full analytics (page views, conversion rate, registrations, potential revenue), a participant roster with CSV export, email dispatch controls, and complete removal of all administrative links from the public landing page.

### User Review & Critical Decisions

> [!IMPORTANT]
> **Summary of Confirmed Choices**:
> - **Zero Public Exposure**: The public landing page footer and header will have zero trace of administrative, integration, or setup links.
> - **Access Restriction & Redirect**: Accessing `/admin` is restricted strictly to `thereset.startwiser@gmail.com`. Anyone unauthenticated or attempting access with any other account will be automatically redirected back to `/`.
> - **Full Analytics Dashboard**: The private portal will measure and report total page views, total registrations, overall conversion rate (%), estimated revenue (KSh), participant list with real-time search, CSV export, and background Gmail dispatcher health.

---

### 1. Overview & Core Concept

- **What It Does**: Provides a dedicated, secure `/admin` tab for the organizer to track landing page performance and manage attendees in real time without polluting the visitor experience.
- **Target User**: Organizer (`thereset.startwiser@gmail.com`).
- **Key Value**: Clean separation of concerns. Public visitors experience a focused, uncluttered single-purpose landing page, while the organizer gains actionable insights and attendee management behind a secure gate.

---

### 2. User Experience & Visual Design

- **Public Landing Page (`/`)**:
  - The footer only displays participant support links (WhatsApp: `+254 722 161 957`, Email: `thereset.startwiser@gmail.com`) and copyright.
  - Page views are automatically tracked via lightweight server logging upon arrival.
- **Admin Route (`/admin`)**:
  - **Gated Authentication**: If not signed in as `thereset.startwiser@gmail.com`, shows a secure admin authentication prompt. If an unverified user tries to access or enters with an unauthorized account, the app automatically redirects to `/`.
  - **Overview Metrics Grid**:
    - *Total Page Views*: Aggregated landing page impressions.
    - *Total Registrations*: Confirmed participant sign-ups.
    - *Conversion Rate*: Real-time percentage `(Registrations / Page Views) * 100`.
    - *Total Pipeline Value*: `Registrations × KSh 1,000`.
  - **Attendee Management Roster**:
    - Table displaying Name, Email, WhatsApp Number, Sign-up Date/Time, and Delivery Status.
    - Search & filter bar.
    - One-click **Export CSV** button for attendee onboarding.
  - **Email Automation & System Health**:
    - Status of background dispatch for `thereset.startwiser@gmail.com`.
    - Live test dispatch button.
    - Token refresh / update control.
  - **Return to Site & Sign Out**: Clean top bar with navigation back to the live site and sign-out control.

---

### 3. Key Product Decisions & Trade-Offs

- **Client & Server Route Guarding**:
  - *Chosen Approach*: Route-level checking in React router / path state for `/admin` coupled with Firebase Auth identity check verifying `currentUser.email === 'thereset.startwiser@gmail.com'`. Server APIs (`/api/admin/*`) require admin session token or header verification.
  - *Why*: Ensures unauthorized visitors navigating to `/admin` are immediately bounced back to the homepage without viewing private attendee data.
- **Lightweight First-Party Page Analytics**:
  - *Chosen Approach*: Server-side page view logging stored in `data/analytics.json` (recording timestamp and daily count).
  - *Why*: Eliminates dependencies on external tracking scripts (e.g. Google Analytics / cookies) while providing privacy-respecting, accurate visit and conversion stats.

---

### 4. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                      Public Visitor (at /)                      │
│                                                                 │
│  - No admin links or badges                                     │
│  - Triggers POST /api/analytics/view (silent increment)         │
│  - Completes registration via POST /api/register                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   Admin User (at /admin)                        │
│                                                                 │
│  1. Verifies auth email === thereset.startwiser@gmail.com       │
│     (Unauthorized / non-admin bounced to /)                    │
│                                                                 │
│  2. Loads GET /api/admin/metrics & GET /api/admin/registrations │
│                                                                 │
│  3. Admin Dashboard View:                                       │
│     ┌────────────────────────────────────────────────────────┐  │
│     │ [Views: 142] [Sign-ups: 18] [Conv: 12.7%] [KSh 18,000] │  │
│     └────────────────────────────────────────────────────────┘  │
│     ┌────────────────────────────────────────────────────────┐  │
│     │ Attendee Table (Search + CSV Export)                   │  │
│     └────────────────────────────────────────────────────────┘  │
│     ┌────────────────────────────────────────────────────────┐  │
│     │ 24/7 Gmail Dispatch Status & Live Test Sender          │  │
│     └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

- **Server Endpoints (`server.ts`)**:
  - `POST /api/analytics/view`: Increments and logs page visits into `data/analytics.json`.
  - `GET /api/admin/metrics`: Returns total views, registration count, conversion rate, and revenue estimate.
  - `GET /api/admin/registrations`: Returns the list of attendees (restricted to admin).
  - `GET /api/admin/export-csv`: Streams a formatted `.csv` file with participant details.
