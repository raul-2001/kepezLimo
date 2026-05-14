# 🔐 Admin Email Configuration Guide

## Your New Admin Email: info@kepez-limo.com

Your limousine company website is now configured to use your domain email **info@kepez-limo.com** as the admin email.

---

## ✅ What's Already Configured

### Frontend Configuration (`/src/config/company.ts`)
```typescript
email: "info@kepez-limo.com"
```
✅ Already set correctly

### Backend Email System
- ✅ All transactional emails (booking confirmations, verification codes, password resets) will be sent from: **info@kepez-limo.com**
- ✅ All customer emails will display your company email in the footer
- ✅ The system auto-detects @kepez-limo.com domain and uses it directly (no Gmail override)

---

## 🚨 REQUIRED: Set Admin Email in Supabase

You **MUST** update the `ADMIN_NOTIFICATION_EMAILS` environment variable in Supabase to grant yourself admin access.

### Steps:

1. **Go to Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard/project/YOUR_PROJECT_ID

2. **Open Edge Functions → Secrets**
   - Click on "Edge Functions" in the left sidebar
   - Click on "make-server-7d8b8d5c" function
   - Click on "Secrets" tab

3. **Update ADMIN_NOTIFICATION_EMAILS**
   - Find the secret named: `ADMIN_NOTIFICATION_EMAILS`
   - Click "Edit"
   - **New Value:** `info@kepez-limo.com`
   - Click "Save"

4. **Verify COMPANY_EMAIL** (while you're there)
   - Find the secret named: `COMPANY_EMAIL`
   - Make sure it's set to: `info@kepez-limo.com`
   - Click "Save" if you made changes

5. **Redeploy the Edge Function**
   - After updating secrets, click "Deploy" to restart the function
   - Wait for deployment to complete (~30 seconds)

---

## 🎯 What This Does

### Admin Access
- Any user who signs up with **info@kepez-limo.com** will automatically get **admin access**
- Admin users can:
  - View all bookings in the Admin Dashboard
  - Manage fleet vehicles
  - View all user accounts
  - Access system health checks
  - Use diagnostic tools

### Email Notifications
All system emails will be sent **FROM**: `KEPEZ Limousine Service <info@kepez-limo.com>`

This includes:
- ✉️ Email verification codes
- 🔑 Password reset codes
- 💼 Booking confirmations to customers
- 📋 Quote request confirmations

---

## 📧 Multiple Admin Emails (Optional)

If you want to add more admin emails (e.g., for other staff members), format them as a **comma-separated list** with **NO SPACES**:

### Example:
```
info@kepez-limo.com,manager@kepez-limo.com,owner@kepez-limo.com
```

⚠️ **IMPORTANT:** No spaces after commas!

✅ Correct: `info@kepez-limo.com,manager@kepez-limo.com`
❌ Wrong: `info@kepez-limo.com, manager@kepez-limo.com` (has space)

---

## 🧪 Testing Your Setup

### Option 1: Quick Setup Button
1. On the website, press **Ctrl+Shift+D** (or Cmd+Shift+D on Mac)
2. Click on **"Quick Admin Setup"** tab
3. Click **"Create Default Admin Account"**
4. This creates an admin account using the first email from `ADMIN_NOTIFICATION_EMAILS`

### Option 2: Manual Sign Up
1. Click "Sign In" on the website
2. Switch to "Create Account" tab
3. Enter:
   - Email: **info@kepez-limo.com**
   - Password: (choose a secure password)
   - Name: Your name
   - Phone: Your phone number
4. Click "Create Account"
5. Check your email for verification code
6. Enter the 6-digit code
7. You'll be signed in with **admin access**

### Option 3: Account Diagnostic Tool
1. Press **Ctrl+Shift+D** to open Developer Tools
2. Click **"Account Diagnostic"** tab
3. Enter email: **info@kepez-limo.com**
4. Click "Run Diagnostic"
5. It will tell you if the account exists and if it has admin access

---

## 🔍 Verifying Admin Access

After signing in, you should see:
- ✅ "Admin Dashboard" button in the navigation menu
- ✅ Crown icon (👑) next to your name in account dropdown
- ✅ Access to all admin features

If you don't see these, check:
1. Is `ADMIN_NOTIFICATION_EMAILS` set correctly in Supabase?
2. Did you redeploy the Edge Function after changing it?
3. Did you sign up with the exact email listed in `ADMIN_NOTIFICATION_EMAILS`?

---

## 📋 Quick Checklist

- [ ] Set `ADMIN_NOTIFICATION_EMAILS` to `info@kepez-limo.com` in Supabase
- [ ] Verify `COMPANY_EMAIL` is set to `info@kepez-limo.com` in Supabase
- [ ] Redeploy Edge Function after changes
- [ ] Create admin account using info@kepez-limo.com
- [ ] Verify email with code sent to inbox
- [ ] Confirm admin access (see crown icon and Admin Dashboard)

---

## 🆘 Troubleshooting

### "Not an Admin Account" Error
**Solution:** Make sure `ADMIN_NOTIFICATION_EMAILS` in Supabase Edge Functions contains your exact email address.

### Email Not Sending
**Possible causes:**
1. `RESEND_API_KEY` not set in Supabase
2. Domain **kepez-limo.com** not verified in Resend
3. Check Supabase Edge Function logs for email errors

### Can't Sign In
**Use the Account Diagnostic tool:**
1. Press Ctrl+Shift+D
2. Go to "Account Diagnostic" tab
3. Enter your email
4. It will tell you exactly what's wrong

---

## 🎉 Summary

Your website is **fully configured** to use your professional domain email **info@kepez-limo.com** for:
- 👤 Admin account access
- 📧 All transactional emails
- 💼 Customer communications

**Next Step:** Go to Supabase and set `ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com`, then create your admin account!
