# 🔧 Admin Dashboard Troubleshooting Guide

## Error: "Your session has expired. Please sign in again."

This error appears when trying to access the Admin Dashboard. Here's how to fix it.

---

## 🔍 Diagnosis

The error occurs because the Admin Dashboard requires:
1. ✅ A valid user session (you must be signed in)
2. ✅ Admin privileges (your email must be in `ADMIN_NOTIFICATION_EMAILS`)

---

## 🛠️ Solutions

### Solution 1: Sign In First (Most Common)

**Problem:** You're not signed in or your session expired.

**Fix:**
1. Click the **"Sign In"** button on the error page
2. Enter your credentials
3. After signing in, the dashboard will load automatically

---

### Solution 2: Check Admin Access

**Problem:** You're signed in, but don't have admin privileges.

**Check if you have admin access:**

1. Press **Ctrl+Shift+D** (or Cmd+Shift+D on Mac) to open Developer Tools
2. Click **"Server Health Check"** tab
3. Look for **"Admin Emails Configured"** section
4. It will show how many admin emails are configured

**If it shows 0 admins:**
- The `ADMIN_NOTIFICATION_EMAILS` environment variable is not set
- Follow the setup instructions in `/SET_ADMIN_EMAIL.md`

**If it shows admins but you don't have access:**
- Your email is not in the admin list
- You need to either:
  1. Add your email to `ADMIN_NOTIFICATION_EMAILS` in Supabase
  2. Create a new account with an admin email

---

### Solution 3: Set Admin Email in Supabase

**This is the PRIMARY fix if you haven't done it yet:**

#### Step-by-Step:

1. **Go to Supabase Dashboard**
   - URL: https://supabase.com/dashboard
   - Sign in and select your project

2. **Navigate to Edge Functions**
   - Click "Edge Functions" in left sidebar
   - Click "make-server-7d8b8d5c"
   - Click "Secrets" tab

3. **Set ADMIN_NOTIFICATION_EMAILS**
   - Find or create: `ADMIN_NOTIFICATION_EMAILS`
   - Set value: `info@kepez-limo.com`
   - Click "Save"

4. **Redeploy the Function**
   - Click "Deploy" button
   - Wait 30 seconds

5. **Create Admin Account**
   - Go to your website
   - Click "Sign In" → "Create Account"
   - Use email: `info@kepez-limo.com`
   - Complete verification
   - Now you have admin access!

---

## 📊 Understanding the Error

### What Happens Behind the Scenes

```
┌─────────────────────────────────────────┐
│  1. You visit Admin Dashboard           │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│  2. Browser sends request to server     │
│     with accessToken from localStorage  │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│  3. Server checks:                      │
│     - Is token valid?                   │
│     - Is token expired?                 │
│     - Does user email match admin list? │
└────────────────┬────────────────────────┘
                 │
       ┌─────────┴──────────┐
       │                    │
       ▼                    ▼
┌──────────────┐    ┌──────────────┐
│ ✅ Valid &   │    │ ❌ Invalid,  │
│    Admin     │    │    Expired,  │
│              │    │    or Not    │
│ → Returns    │    │    Admin     │
│   bookings   │    │              │
│              │    │ → Returns    │
│              │    │   401/403    │
│              │    │   error      │
└──────────────┘    └──────────────┘
```

### Error Codes Explained

| Code | Meaning | Solution |
|------|---------|----------|
| **401** | Token is invalid or expired | Sign in again |
| **403** | Valid token, but not admin | Add email to admin list |
| **500** | Server error | Check backend logs |

---

## 🔐 How Admin Access Works

The system uses **email-based admin access**:

### Backend Logic:
```typescript
// Server reads admin emails from environment variable
const ADMIN_EMAILS = Deno.env.get("ADMIN_NOTIFICATION_EMAILS")
  .split(",")
  .map(email => email.trim());

// When you try to access bookings:
function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.some(
    adminEmail => adminEmail.toLowerCase() === email.toLowerCase()
  );
}

// If your email matches, you get access
if (isAdminEmail(user.email)) {
  // ✅ Show bookings
} else {
  // ❌ Return 403 error
}
```

### This Means:
- ✅ Sign up with `info@kepez-limo.com` → Admin access
- ❌ Sign up with `customer@example.com` → No admin access
- ✅ Add your email to `ADMIN_NOTIFICATION_EMAILS` → Admin access

---

## 🧪 Testing Your Setup

### Test 1: Check If You're Signed In

1. Look at the top-right corner of the website
2. Do you see your name/email?
   - ✅ Yes → You're signed in, check admin access
   - ❌ No → Click "Sign In"

### Test 2: Check Admin Access

1. Press **Ctrl+Shift+D**
2. Click **"Auth Diagnostic"** tab
3. Look for **"Admin Access"** section
4. It will say:
   - ✅ "You have admin access" → Good!
   - ❌ "Not an admin" → Add email to admin list

### Test 3: Check Server Configuration

1. Press **Ctrl+Shift+D**
2. Click **"Server Health Check"** tab
3. Look for:
   - **Admin Emails Configured:** Should show 1 or more
   - **COMPANY_EMAIL:** Should show `info@kepez-limo.com`
4. If admin emails show 0:
   - `ADMIN_NOTIFICATION_EMAILS` is not set in Supabase
   - Follow setup instructions

---

## 📝 Common Scenarios

### Scenario 1: First Time Setup

**You see:** "Your session has expired"

**What happened:** You haven't created an admin account yet

**Solution:**
1. Set `ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com` in Supabase
2. Create account with `info@kepez-limo.com`
3. Verify email
4. Access Admin Dashboard

---

### Scenario 2: Wrong Email

**You see:** "Admin access required"

**What happened:** You signed up with a non-admin email

**Solution:**
1. **Option A:** Add your current email to `ADMIN_NOTIFICATION_EMAILS`
2. **Option B:** Create new account with `info@kepez-limo.com`

---

### Scenario 3: Token Expired

**You see:** "Your session has expired"

**What happened:** You were signed in, but the token expired (JWT tokens expire after 1 hour by default)

**Solution:**
1. Click "Sign In"
2. Enter your credentials
3. You'll be redirected to dashboard

---

### Scenario 4: Already Signed In But Still See Error

**You see:** Error even though you're signed in

**What happened:** Token might be corrupted in localStorage

**Solution:**
1. Press **Ctrl+Shift+D**
2. Click **"Auth Diagnostic"**
3. Click **"Clear Session & Sign Out"**
4. Sign in again

---

## 🆘 Advanced Troubleshooting

### Check Browser Console

1. Open browser DevTools (F12)
2. Click "Console" tab
3. Look for errors starting with:
   - `❌ Token expired or invalid (401)`
   - `❌ Not authorized as admin (403)`
   - `📊 Bookings API response:`

### Check Network Tab

1. Open browser DevTools (F12)
2. Click "Network" tab
3. Reload Admin Dashboard
4. Look for request to `/bookings`
5. Check:
   - **Status:** 200 (success), 401 (expired), 403 (not admin)
   - **Response:** Error message details
   - **Headers:** Authorization token present?

### Check localStorage

1. Open browser DevTools (F12)
2. Go to "Application" tab → "Local Storage"
3. Check if `accessToken` exists
4. If missing → You're not signed in
5. If present → Token might be expired

---

## 🎯 Quick Fixes

### Fix 1: Sign Out and Sign Back In

```
1. Click your name (top-right)
2. Click "Sign Out"
3. Click "Sign In"
4. Enter credentials
5. Try Admin Dashboard again
```

### Fix 2: Clear localStorage and Sign In

```
1. Press F12 (DevTools)
2. Go to Application → Local Storage
3. Right-click → Clear
4. Refresh page
5. Sign in again
```

### Fix 3: Use Quick Admin Setup

```
1. Press Ctrl+Shift+D
2. Click "Quick Admin Setup"
3. Click "Create Default Admin Account"
4. Enter password
5. Automatically signs you in as admin
```

---

## 📞 Still Having Issues?

### Use Built-in Diagnostic Tools

All accessible via **Ctrl+Shift+D**:

1. **Server Health Check**
   - Shows environment variables
   - Checks admin configuration
   - Verifies database connection

2. **Auth Diagnostic**
   - Shows current session
   - Checks token validity
   - Displays user role

3. **Account Diagnostic**
   - Checks if account exists
   - Verifies admin status
   - Tests sign-in

---

## ✅ Checklist

Before accessing Admin Dashboard, verify:

- [ ] `ADMIN_NOTIFICATION_EMAILS` set in Supabase
- [ ] Edge Function redeployed after setting secret
- [ ] Account created with admin email
- [ ] Email verified (6-digit code)
- [ ] Currently signed in (see name in top-right)
- [ ] No errors in browser console
- [ ] accessToken exists in localStorage

---

## 🎉 Success!

Once you complete the checklist, you should see:

✅ Admin Dashboard loads successfully
✅ Bookings list displayed (or "No Bookings Yet")
✅ Can view booking details
✅ Can manage bookings

---

**TL;DR:**
1. Set `ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com` in Supabase
2. Create account with `info@kepez-limo.com`
3. Verify email
4. Sign in
5. Access Admin Dashboard ✅
