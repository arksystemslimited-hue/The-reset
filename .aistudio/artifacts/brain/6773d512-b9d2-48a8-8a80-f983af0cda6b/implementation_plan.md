# Vercel SPA Routing Configuration & /admin Access Plan

Resolve the 404 error when navigating to `https://startwiser.vercel.app/admin`, configure Vercel SPA rewrites for clean URL handling, provide instant fallback access via `#admin`, and ensure full admin dashboard functionality and Google Authentication compatibility on Vercel.

### User Review & Critical Decisions

> [!IMPORTANT]
> **Key Confirmations & Root Cause**:
> - **Cause of the 404**: Vercel serves static Vite builds by looking for exact file matches in `dist/`. Since there is no physical `admin.html` file, Vercel returns `404: NOT_FOUND` unless an SPA rewrite rule is provided.
> - **Primary Fix**: Add `vercel.json` with a rewrite rule (`"source": "/(.*)", "destination": "/index.html"`) so all routes route through React.
> - **Instant Workaround**: Before redeploying, `https://startwiser.vercel.app/#admin` works immediately on any static host.
> - **Firebase Authorized Domain**: For Google Sign-In to function on `startwiser.vercel.app`, the domain must be added to Authorized Domains in Firebase Authentication.
> - **Client-Side Data Resilience**: Ensure the `/admin` dashboard gracefully uses both backend API endpoints and local client storage (`localStorage`) so participant data and analytics work whether hosted on a full-stack container or a static Vercel deployment.

---

### 1. Overview & Core Concept

- **What It Does**:
  1. Creates `vercel.json` at the root of the project with SPA rewrites.
  2. Ensures client-side fallback in `AdminDashboard.tsx` and `RegistrationForm.tsx` so participant sign-ups, analytics, and CSV exports remain fully operational on static hosts like Vercel.
  3. Provides clear, step-by-step instructions for adding `startwiser.vercel.app` to Firebase Authorized Domains for Google Sign-In.

---

### 2. User Experience & How to Access `/admin`

- **Clean URL Access (Once Redeployed with `vercel.json`)**:
  - Visit: `https://startwiser.vercel.app/admin`
  - Vercel routes to `index.html`, React activates the admin route, and presents the secure sign-in gate restricted to `thereset.startwiser@gmail.com`.
- **Instant Hash URL Access (Works Right Now)**:
  - Visit: `https://startwiser.vercel.app/#admin`
  - Bypasses Vercel server-side routing entirely and loads the admin portal immediately.
- **Admin Authentication Flow on Vercel**:
  1. Organizer opens `https://startwiser.vercel.app/admin` (or `#admin`).
  2. Clicks **Sign in with Google**.
  3. Authenticates with `thereset.startwiser@gmail.com`.
  4. Accesses the full KPI dashboard (Views, Registrations, Conversion Rate, Pipeline Value), the searchable attendee roster, and the CSV exporter.

---

### 3. Key Technical Decisions & Changes

- **Add `vercel.json`**:
  ```json
  {
    "rewrites": [
      {
        "source": "/(.*)",
        "destination": "/index.html"
      }
    ]
  }
  ```
- **Hybrid Data Synchronization (Server API + LocalStorage)**:
  - On static Vercel hosting, Express server endpoints (`/api/*`) might not be running unless configured with serverless functions.
  - The frontend will check both the backend API and client-side storage (`the_reset_registrations` & `the_reset_page_views`). If the server returns 404/500, the applet seamlessly falls back to the local client database, ensuring zero lost registrations and working CSV exports.
- **Firebase Authorized Domain Step**:
  - In Firebase Console (`gen-lang-client-0273769010`):
    - Go to **Authentication** > **Settings** > **Authorized domains**.
    - Add `startwiser.vercel.app`.

---

### 4. Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              Browser at startwiser.vercel.app/admin         │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 Vercel Edge Routing (vercel.json)           │
│                                                             │
│  Rewrite: /(.*) ──> /index.html                             │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   React Applet (App.tsx)                    │
│                                                             │
│  1. Detects path /admin or hash #admin                      │
│  2. Checks Firebase Auth for thereset.startwiser@gmail.com │
│  3. Loads Analytics & Registrations                         │
│     (Hybrid API + LocalStorage Fallback)                    │
│  4. Renders full Dashboard & CSV Export                     │
└─────────────────────────────────────────────────────────────┘
```
