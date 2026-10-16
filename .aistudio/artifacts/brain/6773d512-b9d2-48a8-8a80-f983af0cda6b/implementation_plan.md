# Implementation Plan: Vercel Serverless Transactional Email API via Nodemailer

Implement a dedicated Vercel serverless function (`/api/send-email.ts`) and integrate it with `/api/register.ts` to dispatch transactional emails using `nodemailer`, authenticated with `GMAIL_USER` and `GMAIL_APP_PASSWORD` environment variables.

### User Review & Critical Decisions

> [!IMPORTANT]
> **Summary of Confirmed Choices**:
> - **Dual Accessibility**: Provide a dedicated `/api/send-email` endpoint while also integrating transactional delivery into `/api/register` for automatic post-registration delivery.
> - **Passcode Protection**: Protect the `/api/send-email` endpoint with passcode authentication (`x-admin-passcode` header or body token matching `ADMIN_PASSCODE`, defaulting to `reset2026!`) to prevent unauthorized relay abuse.
> - **Email Type**: Standardized registration confirmation containing complete M-Pesa payment instructions (Paybill 542542, Account 02407742106150, KSh 1,000) and WhatsApp verification link (+254 722 161 957), with support for custom transactional text and diagnostics.

---

### 1. Overview & Core Concept

- **What It Does**:
  - Provides a Vercel serverless function (`/api/send-email.ts`) that initializes a Nodemailer SMTP transporter using `GMAIL_USER` and `GMAIL_APP_PASSWORD`.
  - Sends high-deliverability transactional emails (HTML and plain text fallback) to registered participants.
  - Ensures clean error handling and actionable diagnostics when credentials are empty or invalid.
- **Why Nodemailer + Gmail App Password**:
  - 100% serverless compatible with Vercel edge/node runtimes.
  - No expiring OAuth tokens or manual refresh loops required.
  - Operates 24/7 in the background without needing the organizer to be logged in.

---

### 2. User Experience & Flows

- **Flow 1: New Participant Registration**
  1. Visitor fills out the registration form on `https://startwiser.vercel.app`.
  2. The frontend sends `POST /api/register`.
  3. The handler executes the transactional email dispatch to the visitor's email address using `nodemailer`.
  4. The participant receives an email with the experience start date (15 Nov 2026) and M-Pesa payment steps.
- **Flow 2: Admin or Programmatic Email Dispatch via `/api/send-email`**
  1. Authorized callers send a `POST /api/send-email` with JSON:
     ```json
     {
       "to": "participant@example.com",
       "name": "Jane Doe",
       "type": "registration_confirmation"
     }
     ```
  2. The endpoint verifies the admin passcode (from header or body).
  3. Validates that `GMAIL_USER` and `GMAIL_APP_PASSWORD` are present.
  4. Dispatches the email and responds with `{ success: true, messageId: "..." }`.
- **Flow 3: Diagnostic Test in Admin Dashboard**
  1. Organizer goes to `/admin` > **Email System Diagnostics**.
  2. Enters a recipient address and clicks **Send Test Email**.
  3. The UI immediately displays whether SMTP handshake and authentication succeeded or what specific configuration step is missing.

---

### 3. Key Decisions & Rationale

- **Passcode Authentication Strategy**:
  - *Chosen Approach*: Validate incoming requests against `process.env.ADMIN_PASSCODE` (or default `reset2026!`). Requests can provide the passcode via header `x-admin-passcode` or request body `passcode`.
  - *Why*: Allows secure invocation from scripts, automated webhooks, or admin tools without exposing the endpoint to open web spammers.
- **Nodemailer Transport Configuration**:
  - *Chosen Approach*: `host: 'smtp.gmail.com'`, `port: 465`, `secure: true`, with timeouts configured (10s greeting, 15s socket) and whitespace stripping for the 16-character app password.
  - *Why*: Port 465 SSL is the standard and most reliable protocol for Gmail SMTP on cloud serverless environments.

---

### 4. Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 Client / Frontend Request                   │
│                                                             │
│  [Visitor Register]               [Admin Dashboard / Test]  │
│         │                                   │               │
│         ▼                                   ▼               │
│  POST /api/register               POST /api/send-email      │
│  (automatic welcome)              (passcode protected)      │
└─────────┬───────────────────────────────────┬───────────────┘
          │                                   │
          ▼                                   ▼
┌─────────────────────────────────────────────────────────────┐
│              Vercel Serverless Function Runtime             │
│                                                             │
│                 Shared Helper: api/_mail.ts                 │
│         • Reads GMAIL_USER & GMAIL_APP_PASSWORD             │
│         • Builds responsive branded HTML & plain text       │
│         • Creates Nodemailer SMTP Transport (Port 465)      │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Google SMTP Service                     │
│                    smtp.gmail.com:465                       │
│                                                             │
│  Authenticated as: thereset.startwiser@gmail.com            │
│  Using: 16-character App Password                           │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Recipient's Inbox                        │
│                                                             │
│  • Confirmation of Spot for 15 Nov 2026                     │
│  • M-Pesa Paybill: 542542 | Account: 02407742106150        │
│  • WhatsApp Verification Link (+254 722 161 957)            │
└─────────────────────────────────────────────────────────────┘
```

---

### 5. Implementation Steps (Upon Approval)

1. **Create `/api/send-email.ts`**:
   - Accepts `POST` with `to`, `name`, `type`, optional `customSubject`, `customText`, and `customHtml`.
   - Checks passcode verification header/body.
   - Invokes shared Nodemailer mailer using `GMAIL_USER` and `GMAIL_APP_PASSWORD`.
   - Returns structured success or clear failure response.
2. **Refine `/api/_mail.ts`**:
   - Ensure resilient SMTP transport with connection pooling and timeouts.
   - Provide clean exported helper `sendTransactionalEmail({ to, name, type, ... })`.
3. **Verify `/api/register.ts`**:
   - Ensure registration calls the updated Nodemailer dispatcher so all registrations trigger the email.
4. **Connect Admin Dashboard Test Dispatcher**:
   - Ensure the "Send Test Email" tool in the admin panel calls `/api/send-email` (or test endpoint) with the passcode header.
5. **Run Linting & Compilation Verification**:
   - Verify TypeScript compilation and runtime dev server startup.
