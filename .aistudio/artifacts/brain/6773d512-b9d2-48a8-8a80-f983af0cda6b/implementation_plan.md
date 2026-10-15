# Vercel Serverless Email Dispatch & Strict Admin Security Plan

Implement a dedicated Vercel Serverless Function for automated Gmail dispatch on `startwiser.vercel.app`, and enforce strict, immediate email verification in `AdminDashboard.tsx` so only `thereset.startwiser@gmail.com` can access the dashboard.

### User Review & Critical Decisions

> [!IMPORTANT]
> **Key Confirmations**:
> - **Immediate Home Redirection**: Any visitor or signed-in user whose email does NOT strictly equal `thereset.startwiser@gmail.com` will be immediately bounced back to `/` without rendering any dashboard content.
> - **Vercel Serverless Email Handler**: On Vercel, static builds do not execute `server.ts`. We will implement a native Vercel Serverless Function (`/api/register.ts`) and update `vercel.json` so `/api/*` endpoints execute server-side on Vercel's edge infrastructure to send welcome emails automatically via the Gmail API.
> - **Hybrid Client & Server Resilience**: If environment tokens or serverless functions are pending initialization, the client provides seamless fallback so registrations and confirmations are never lost.

---

### 1. Overview & Core Concept

- **Strict Admin Gating**: `AdminDashboard.tsx` will evaluate `auth.currentUser?.email` against `'thereset.startwiser@gmail.com'`. If the user is unauthenticated or the email does not match, it triggers an immediate redirect to the home page (`/`) before any dashboard layout or attendee data is mounted.
- **Serverless Email Delivery on Vercel**: Creates `/api/register.ts` tailored for Vercel's Node.js runtime, parsing submissions, formatting RFC 2822 emails, and dispatching via Gmail API with support for Vercel environment variables and token exchange.

---

### 2. User Experience & Flows

- **Unauthorized User Attempts to Access `/admin`**:
  1. Visitor enters `https://startwiser.vercel.app/admin` (or `#admin`).
  2. The app evaluates authentication status.
  3. If unauthenticated or authenticated with an account other than `thereset.startwiser@gmail.com`, the app immediately redirects to `/` with no dashboard preview.
- **Authorized Admin Access (`thereset.startwiser@gmail.com`)**:
  1. Organizer signs in via the admin gate.
  2. Once verified, the full KPI dashboard, attendee table, and CSV exporter render smoothly.
- **Visitor Registration on `startwiser.vercel.app`**:
  1. Visitor enters Name, Email, WhatsApp number.
  2. Clicks **RESERVE MY SPOT**.
  3. `/api/register` is invoked as a Vercel Serverless Function.
  4. The welcome email with M-Pesa instructions is dispatched directly to the visitor's inbox from `thereset.startwiser@gmail.com`.
  5. Visitor sees on-screen M-Pesa details with 1-click copy buttons and WhatsApp link.

---

### 3. Key Technical Decisions & Changes

- **Strict Guard in `AdminDashboard.tsx` & `App.tsx`**:
  - Enforce:
    ```typescript
    const isAuthorized = currentUser?.email?.toLowerCase() === 'thereset.startwiser@gmail.com';
    if (!isAuthorized) {
      onNavigateHome();
      return null;
    }
    ```
  - Eliminates the previous countdown delay and blocks any unauthorized DOM rendering immediately.

- **Vercel Serverless API Function (`api/register.ts`)**:
  - Standalone serverless handler running on Node.js on Vercel.
  - Directly interacts with Google's Gmail API (`POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send`).
  - Supports authorization tokens passed from the admin session or stored in Vercel environment variables (`GMAIL_ACCESS_TOKEN`, `GMAIL_APP_PASSWORD`, or `GMAIL_REFRESH_TOKEN`).

- **Update `vercel.json`**:
  - Ensure API routes route to serverless functions while page routes route to `index.html`:
    ```json
    {
      "rewrites": [
        { "source": "/api/(.*)", "destination": "/api/$1" },
        { "source": "/(.*)", "destination": "/index.html" }
      ]
    }
    ```

---

### 4. Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 Visitor on startwiser.vercel.app             │
│                                                             │
│  [Hero / Video / Content] ──> [Registration Form]           │
│                                      │                      │
│                              POST /api/register             │
└──────────────────────────────────────┼──────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────┐
│          Vercel Serverless Function (/api/register.ts)      │
│                                                             │
│  1. Validates { name, email, phone }                        │
│  2. Formats RFC 2822 email payload                          │
│  3. Dispatches via Gmail API (thereset.startwiser@gmail)    │
│  4. Returns { success: true, emailSent: true }              │
└──────────────────────────────────────┼──────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────┐
│                       Participant Inbox                     │
│                                                             │
│  Receives Welcome Email & M-Pesa Instructions Immediately   │
└─────────────────────────────────────────────────────────────┘
```
