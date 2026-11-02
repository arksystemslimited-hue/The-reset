# Registration Notifications & Official WhatsApp Channel Integration

Implementation plan to configure instant organizer email notifications whenever a participant registers for the 30-Day Reset, and integrate the official WhatsApp Channel link (`https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`) across all key user touchpoints.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following choices were clarified and confirmed during Phase 1:
> - **Organizer Alert Recipient**: Instant notification emails will be dispatched to **`thereset.startwiser@gmail.com`** whenever a user submits their 30-Day Reset registration.
> - **WhatsApp Channel Placement**: The official channel link (`https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`) will be prominently placed across:
>   1. The **post-registration confirmation screen** as an immediate next step.
>   2. The **automated registration confirmation email** sent to the registrant.
>   3. The **floating WhatsApp action widget** on all pages.
>   4. The **public website footer** in the community & contact sections.

---

### 1. Overview & Core Concept

- **What It Delivers**:
  1. **Real-time Organizer Visibility**: As soon as a user registers on the website, the server records the record and immediately dispatches an alert email to `thereset.startwiser@gmail.com` with the participant's full name, email address, phone/WhatsApp number, timestamp, and payment status.
  2. **Community Cohort Continuity**: The official WhatsApp Channel link is woven seamlessly into the member journey so every registered participant can immediately subscribe to receive daily prompts, gathering updates, and cohort announcements.

---

### 2. User Experience & Visual Design

#### A. Registration Confirmation Screen (`RegistrationForm.tsx`)
- After successful registration and M-Pesa payment instructions, a prominent **Official WhatsApp Channel Card** is rendered:
  - Header: *"Join The Reset WhatsApp Channel"*
  - Descriptor: *"Stay in motion. Receive daily morning reflection prompts, live gathering reminders, and cohort updates throughout your 30-day journey."*
  - Action Button: Burnt Clay & WhatsApp green badge button opening `https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B` in a new tab with standard `rel="noopener noreferrer"`.

#### B. Floating WhatsApp Widget (`FloatingWhatsApp.tsx`)
- Enhance the floating button so users can:
  - Quickly join the **Official WhatsApp Channel** for announcements.
  - Or tap to start a direct inquiry chat with the organizers (`+254 722 161 957`).

#### C. Website Footer (`Footer.tsx`)
- Add a prominent, verified link in the footer contact column:
  - Icon: WhatsApp green logo.
  - Label: *"The Reset WhatsApp Channel"* pointing to `https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`.

#### D. Email Templates (`api/send-email.ts`)
- **Participant Confirmation Email**: Enhanced with a branded call-to-action button: *"Join The Reset WhatsApp Channel"* with instructions on receiving daily prompts.
- **Organizer Notification Alert**: A clean, high-contrast HTML notification sent to `thereset.startwiser@gmail.com`:
  - Subject: `🔔 New 30-Day Reset Registration: [Name]`
  - Fields: Participant Name, Email, Phone, Timestamp, Registration ID, and direct links to view the admin registrations dashboard.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Dual Email Dispatch in Registration Endpoint**
  - *Chosen Approach*: When `/api/register` processes a registration, it triggers both:
    1. Transactional confirmation to the registrant.
    2. Organizer alert to `thereset.startwiser@gmail.com`.
  - *Why*: Ensures the organizer receives instantaneous notification in real time without needing to manually poll or refresh the admin dashboard.
- **Decision 2: Client-side Fallback Redundancy**
  - *Chosen Approach*: If client-side fallback dispatch is invoked in `RegistrationForm.tsx`, it also triggers the organizer notification endpoint to ensure zero lost alerts.
  - *Why*: Protects against transient network glitches between server mail transports.

---

### 4. Technical Architecture & System Flow

```
┌────────────────────────────────────────────────────────┐
│ User Submits RegistrationForm                          │
│ (Name, Email, WhatsApp Phone)                          │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ POST /api/register                                     │
│ 1. Persist to data/registrations.json & Firestore      │
│ 2. Send Participant Email (with WhatsApp Channel link) │
│ 3. Send Organizer Alert Email to thereset.startwiser   │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ UI Confirmation State Renders                          │
│ - Payment instructions (Paybill 542542)                │
│ - [NEW] "Join The Reset WhatsApp Channel" CTA Card    │
└────────────────────────────────────────────────────────┘
```

---

### 5. Execution Steps (Post-Approval)

1. **Email Template Updates (`api/send-email.ts`)**:
   - Add `organizer_registration_alert` template to render clean organizer notification emails.
   - Update `registration_confirmation` template to include the WhatsApp Channel link and button.
2. **Server Registration Logic (`server.ts`)**:
   - Update `/api/register` to dispatch the organizer alert to `thereset.startwiser@gmail.com`.
3. **Registration Form UI (`src/components/RegistrationForm.tsx`)**:
   - Add the WhatsApp Channel invite card to the submission confirmation screen.
4. **Floating WhatsApp Widget (`src/components/FloatingWhatsApp.tsx`)**:
   - Update to feature the official WhatsApp Channel link with option for direct inquiries.
5. **Footer Links (`src/components/Footer.tsx`)**:
   - Add the official WhatsApp Channel link under the contact & community section.
6. **Verification**:
   - Run `lint_applet` and `compile_applet` to ensure full build success.
