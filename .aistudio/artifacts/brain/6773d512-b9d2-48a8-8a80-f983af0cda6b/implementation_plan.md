# Resolution Plan: Firebase Unauthorized Domain & Vercel Automated Email Delivery

Fix the `Firebase: Error (auth/unauthorized-domain)` blocking admin login on `startwiser.vercel.app/admin` and enable reliable, 24/7 automated email dispatch on Vercel using a Gmail App Password.

### User Review & Critical Decisions

> [!IMPORTANT]
> **Summary of Confirmed Choices**:
> - **Dual Admin Authentication**: Support both a **Secure Admin Passcode** (immediate access bypassing domain restrictions on any domain) AND **Firebase Google Sign-In** (for when the domain is allowlisted in Firebase).
> - **Automated Email Delivery on Vercel**: Configure the Vercel serverless function (`/api/register.ts`) to send emails via Gmail SMTP using a 16-character **Google App Password** stored in Vercel environment variables. This operates 24/7 in the background with zero token expiration and zero browser session dependencies.

---

### 1. Overview & Core Concept

- **Root Cause of `auth/unauthorized-domain`**:
  Firebase Authentication restricts `signInWithPopup` to domains registered in the Firebase Console allowlist. Because `startwiser.vercel.app` was not yet in that list, Firebase actively refused the popup authentication.
- **Root Cause of Email Failure**:
  Because the organizer was locked out of `/admin`, no OAuth token was ever saved, and the Vercel serverless function was missing the required persistent credentials.
- **The Solution**:
  1. Add a **Secure Admin Passcode tab** to `AdminLoginGate` so the organizer can log in instantly without domain errors, while keeping Google Sign-in as an alternative.
  2. Configure `/api/register.ts` to dispatch emails via `nodemailer` using `GMAIL_APP_PASSWORD` and `GMAIL_USER` in Vercel environment variables.

---

### 2. User Experience & Flows

- **Accessing the Admin Portal on `startwiser.vercel.app/admin`**:
  1. Organizer navigates to `https://startwiser.vercel.app/admin`.
  2. The login screen displays two seamless tabs:
     - **Admin Passcode Tab (Instant)**: Enter the admin passcode to unlock the dashboard immediately with zero domain errors.
     - **Google Sign-In Tab**: Sign in with Google (with helpful instructions if the domain hasn't been added to Firebase yet).
  3. Once authenticated, the full Analytics Dashboard renders with real-time Views, Registrations, Conversion Rate, Attendee Roster, and CSV Exporter.
- **Visitor Registration & Automated Email**:
  1. Visitor submits their name, email, and WhatsApp number.
  2. The Vercel serverless function triggers SMTP dispatch via `thereset.startwiser@gmail.com` using the Google App Password.
  3. The welcome email and M-Pesa instructions land in the participant's inbox immediately.
  4. Visitor sees the confirmation screen with 1-click Paybill/Account copy buttons and direct WhatsApp support link.

---

### 3. Step-by-Step Vercel Environment Configuration

To activate 24/7 email delivery on Vercel:

1. **Generate a Google App Password** for `thereset.startwiser@gmail.com`:
   - Visit [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (ensure 2-Step Verification is active on the Google account).
   - Create an app password named **The Reset Vercel**.
   - Copy the 16-character code (e.g. `xxxx xxxx xxxx xxxx`).
2. **Add Environment Variables in Vercel**:
   - Go to your Vercel Dashboard > **Project Settings** > **Environment Variables**.
   - Add:
     - `GMAIL_USER`: `thereset.startwiser@gmail.com`
     - `GMAIL_APP_PASSWORD`: `[your-16-character-app-password]`
     - `ADMIN_PASSCODE`: `[your-chosen-secure-passcode]` (defaults to `reset2026!` if not set)

---

### 4. Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Visitor on Vercel                        │
│                                                             │
│  Submits registration ──> POST /api/register                │
└───────────────────────────────────┬─────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────┐
│               Vercel Serverless Function                     │
│                                                             │
│  Uses GMAIL_USER + GMAIL_APP_PASSWORD via nodemailer        │
│                                   │                         │
│                                   ▼                         │
│                    Gmail SMTP (Port 465 / 587)              │
│                                   │                         │
│                                   ▼                         │
│                      Participant Inbox                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│               Admin on startwiser.vercel.app/admin          │
│                                                             │
│  [Passcode Login] OR [Google Sign-In]                       │
│                         │                                   │
│                         ▼                                   │
│            Full Analytics & Roster Dashboard                │
└─────────────────────────────────────────────────────────────┘
```
