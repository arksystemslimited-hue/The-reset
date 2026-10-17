# Vercel Hobby Plan Build Fix: Serverless Function Count Reduced to 6

### Cause of the Build Error
The screenshot showed Vercel's build error:
> *"No more than 12 Serverless Functions can be added to a Deployment on the Hobby plan. Create a team (Pro plan) to deploy more."*

The codebase previously had **13 separate serverless function files** in `/api`, exceeding the 12-function limit by 1:
1. `api/register.ts`
2. `api/send-email.ts`
3. `api/admin/metrics.ts`
4. `api/admin/registrations.ts`
5. `api/admin/verify-passcode.ts`
6. `api/admin/test-email.ts` (redundant)
7. `api/admin/export-csv.ts` (redundant - CSV export is done client-side)
8. `api/admin/mpesa-transactions.ts` (redundant - replaced by manual workflow)
9. `api/analytics/view.ts`
10. `api/mpesa/stkpush.ts` (reverted automated workflow)
11. `api/mpesa/query.ts` (reverted automated workflow)
12. `api/mpesa/confirm.ts` (reverted automated workflow)
13. `api/mpesa/callback.ts` (reverted automated workflow)

---

### Actions Taken

1. **Removed Redundant Endpoints**:
   - Removed `api/admin/test-email.ts` (the Admin Dashboard uses `/api/send-email` directly).
   - Removed `api/admin/export-csv.ts` (the participant CSV is generated client-side directly in the browser).
   - Removed `api/admin/mpesa-transactions.ts` and the `api/mpesa/` directory (`stkpush.ts`, `query.ts`, `confirm.ts`, `callback.ts`, `_daraja.ts`), in full alignment with the decision to stick with the clear manual Paybill workflow.
   - Removed the unused `src/components/MpesaPaymentPrompt.tsx` component.

2. **Replaced STK Push Admin UI with Manual Paybill Overview**:
   - Replaced the STK push testing section in `AdminDashboard.tsx` with a clean **M-Pesa Payment Details (Manual Paybill Workflow)** card showing Business Paybill `542542`, Account `02407742106150`, KSh 1,000, and the WhatsApp confirmation link.

3. **Current Serverless Functions Count: 6 (50% of the 12-function limit)**:
   - `/api/register.ts` — Participant registration & email dispatch
   - `/api/send-email.ts` — Dedicated transactional email dispatch & test engine
   - `/api/admin/metrics.ts` — Funnel analytics & revenue metrics
   - `/api/admin/registrations.ts` — Participant roster retrieval
   - `/api/admin/verify-passcode.ts` — Admin passcode authentication
   - `/api/analytics/view.ts` — Landing page view tracking

4. **Verification**:
   - `tsc --noEmit` passed with 0 errors.
   - `compile_applet` build succeeded.
   - Dev server running cleanly on port 3000.
