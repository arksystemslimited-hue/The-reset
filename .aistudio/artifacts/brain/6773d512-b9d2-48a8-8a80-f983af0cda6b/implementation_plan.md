# Implementation Complete: Resilient Vercel Email Delivery & Manual M-Pesa Flow

### Root Cause Analysis of "Unexpected token 'A', 'A server e'... is not valid JSON" & "ERR_MODULE_NOT_FOUND"
- **Initial Error**: On Vercel serverless functions, when an unhandled exception or module loading error occurs, the Vercel Edge runtime returns an HTTP 500 plain-text error: `"A server error occurred: FUNCTION_INVOCATION_FAILED"`.
- **The Exact Crash in the Vercel Logs**:
  ```
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/var/task/api/_mail' imported from /var/task/api/send-email.js
    url: 'file:///var/task/api/_mail'
  ```
- **Why this occurred**: The project uses `"type": "module"` in `package.json` (Node.js ES Modules). In Node.js native ESM, relative imports without explicit file extensions (e.g. `from './_mail'`) are strictly rejected by the Node ESM loader with `ERR_MODULE_NOT_FOUND`. Furthermore, Vercel treats each `.ts` file in `/api` as a standalone serverless function and does not bundle un-routed private helper files starting with `_` unless explicitly configured.
- When `send-email.js` was invoked by Vercel, Node failed at the module import phase before any JavaScript execution could begin, returning Vercel's default text error.

---

### Changes Implemented

1. **Self-Contained Serverless Endpoints (`api/send-email.ts`, `api/register.ts`, `api/admin/*`)**:
   - Converted `api/send-email.ts` to be 100% self-contained with **zero relative file imports**. It only imports `nodemailer` directly from `node_modules`.
   - Embeds the full dual-port fallback SMTP engine (Port 465 SSL first, Port 587 STARTTLS fallback), `GMAIL_APP_PASSWORD` sanitization, and the welcome email template directly inside the file.
   - Removed all dependencies on `_mail.ts` across `api/send-email.ts`, `api/register.ts`, `api/admin/metrics.ts`, `api/admin/test-email.ts`, and `api/mpesa/_daraja.ts`.
   - Cleanly removed the redundant `api/_mail.ts` file.

2. **Global Try-Catch & Strict JSON Guarantee (`api/send-email.ts`)**:
   - Enclosed the entire handler execution in a top-level `try ... catch` block.
   - Implemented `sendJsonResponse(res, status, payload)` which strictly sets `Content-Type: application/json; charset=utf-8` and CORS headers across every response code path.
   - Any runtime error is caught and returned as `{ success: false, error: '...' }` JSON.

3. **Dual-Port Strategy & Execution Guard**:
   - **Credential Sanitization**: `GMAIL_APP_PASSWORD` automatically strips whitespace, line breaks, tabs, and enclosing quotation marks (`"`, `'`).
   - **Strategy 1 (Port 465 SSL)**: Connects to `smtp.gmail.com:465` with a 4,000ms connection timeout.
   - **Strategy 2 (Port 587 STARTTLS Fallback)**: If Port 465 times out or is blocked by cloud egress firewalls, it immediately falls back to Port 587 (`requireTLS: true`).
   - **8.5-Second Hard Timeout**: Wrapped in `Promise.race` to guarantee the handler resolves with a clean JSON error response before Vercel’s 10-second limit.

4. **Resilient Frontend Parsing (`src/components/AdminDashboard.tsx` & `src/components/RegistrationForm.tsx`)**:
   - `handleSendTest` reads raw response text before parsing JSON, preventing `res.json()` crashes and displaying clean error badges if non-JSON edge responses ever occur.
   - Safely guarded `metricsRes`, `regRes`, and `mpesaRes` calls with `.catch(() => null)`.

5. **Reverted Automated M-Pesa Prompt to Manual Paybill Flow (`src/components/RegistrationForm.tsx`)**:
   - Removed automated STK push prompt component from the post-registration view.
   - Restored manual Paybill instructions: Paybill **542542**, Account Number **02407742106150**, Amount **KSh 1,000**, with 1-click copy buttons and pre-filled WhatsApp link.
   - Added instant email delivery status badge with a 1-click **"Resend Confirmation Email"** action.

6. **Local Development Server Sync (`server.ts`)**:
   - Updated `server.ts` to import `sendTransactionalEmail`, `getMailConfig`, and `verifyPasscodeOrSecret` directly from `./api/send-email.ts`.
