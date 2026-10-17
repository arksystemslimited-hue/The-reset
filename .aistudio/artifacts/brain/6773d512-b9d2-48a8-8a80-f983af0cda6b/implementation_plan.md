# Production Domain Setup & Email Delivery Guide: startwiser.vercel.app

### Resolution & Setup Walkthrough

#### 1. Do emails depend on the Firebase domain setting?
**No.** Transactional registration emails are sent directly by Vercel serverless functions (`/api/send-email` and `/api/register`) using **Gmail SMTP** (`GMAIL_USER` and `GMAIL_APP_PASSWORD` in your Vercel Project Settings). They do not depend on Firebase domain whitelisting and will send to participants regardless of domain.

#### 2. Why do you need `startwiser.vercel.app` in Firebase?
In Firebase, adding `startwiser.vercel.app` to **Authorized domains** is required so that **Firebase Google Sign-In** (for the Admin Portal) works on your live URL without throwing `auth/unauthorized-domain`.

---

### Step-by-Step Instructions

#### Step 1: Add `startwiser.vercel.app` to Firebase Authorized Domains (For Admin Sign-In)
1. Open the [Firebase Console](https://console.firebase.google.com).
2. Select your Firebase project.
3. In the left navigation, click **Authentication** (under Build).
4. Click the **Settings** tab at the top.
5. In the submenu, click **Authorized domains**.
6. Click **Add domain**.
7. Enter `startwiser.vercel.app` (plain domain without `https://`).
8. Click **Add**.

#### Step 2: Ensure Vercel Environment Variables Are Configured (For Automatic Emails)
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard) > Select the `startwiser` project.
2. Go to **Settings** > **Environment Variables**.
3. Confirm that the following variables are present in **Production** and **Preview**:
   - `GMAIL_USER`: `thereset.startwiser@gmail.com`
   - `GMAIL_APP_PASSWORD`: Your 16-character Google App Password (spaces and quotes are automatically sanitized)
   - `ADMIN_PASSCODE`: `reset2026!`
   - `APP_URL`: `https://startwiser.vercel.app`
4. If you added or edited variables, trigger a **Redeploy** on Vercel so the serverless lambdas pick them up.

---

### In-App Enhancements Implemented

- **Production Domain & Setup Guide Modal (`ProductionDomainGuideModal.tsx`)**:
  - Added a dedicated button (**Domain & Setup Guide**) in the Admin Portal header and inside the Automated Dispatcher card.
  - Automatically detects the current host (`startwiser.vercel.app`).
  - Provides 1-click copy for `startwiser.vercel.app` and direct links to Firebase Console and Vercel Dashboard.
  - Includes a direct live test email sender that displays SMTP confirmation and port used (465 SSL or 587 STARTTLS).
