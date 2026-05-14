# 🚨 QUICK FIX: "Failed to fetch bookings" Error

## The Problem
Your admin dashboard can't load because the `ADMIN_NOTIFICATION_EMAILS` environment variable isn't set yet.

## The Solution (3 Steps)

### Step 1: Set Environment Variables in Supabase

Go to your Supabase project dashboard and set these **4 environment variables**:

| Variable Name | Value to Set |
|--------------|--------------|
| `ADMIN_NOTIFICATION_EMAILS` | `admin@kepez-limo.com,rlqv2001@gmail.com` |
| `COMPANY_EMAIL` | `noreply@kepez-limo.com` |
| `COMPANY_NAME` | `KEPEZ Chauffeur Service` |
| `COMPANY_PHONE` | Your business phone number with formatting |

**Important:** 
- For `ADMIN_NOTIFICATION_EMAILS`: Use commas with NO SPACES
- ✅ Correct: `admin@kepez-limo.com,rlqv2001@gmail.com`
- ❌ Wrong: `admin@kepez-limo.com, rlqv2001@gmail.com` (space after comma)

### Step 2: Restart Edge Function (Automatic)

After saving the environment variables, Supabase should automatically redeploy your edge function. Wait 10-30 seconds.

### Step 3: Refresh Admin Dashboard

1. Go back to your admin dashboard
2. Click the **"Refresh"** button or reload the page
3. ✅ Bookings should now load!

---

## How to Set Environment Variables

### Option A: Supabase Dashboard (Recommended)
1. Open your Supabase project: https://supabase.com/dashboard
2. Click **Settings** (gear icon in sidebar)
3. Click **Edge Functions** in the left menu
4. Scroll to **"Secrets"** or **"Environment Variables"**
5. Click **"Add new secret"** for each variable
6. Enter the variable name and value from the table above
7. Click **"Save"** or **"Add"**

### Option B: Supabase CLI (Advanced)
```bash
supabase secrets set ADMIN_NOTIFICATION_EMAILS="admin@kepez-limo.com,rlqv2001@gmail.com"
supabase secrets set COMPANY_EMAIL="noreply@kepez-limo.com"
supabase secrets set COMPANY_NAME="KEPEZ Chauffeur Service"
supabase secrets set COMPANY_PHONE="YOUR_PHONE_NUMBER"
```

---

## ✅ Verification

After setting the variables, check the server logs in Supabase:

**You should see:**
```
🔐 Admin emails configured: 2 admin(s)
```

**If you see:**
```
⚠️ WARNING: No admin emails configured in ADMIN_NOTIFICATION_EMAILS!
```
Then the environment variable wasn't set correctly. Check for typos or extra spaces.

---

## 🔍 Still Not Working?

### Check 1: Are you logged in?
- Make sure you're logged in to the admin account
- Email must be either `admin@kepez-limo.com` or `rlqv2001@gmail.com`

### Check 2: Correct email match?
- The email you're logged in with must EXACTLY match one in the list
- Case-insensitive, so `Admin@kepez-limo.com` works too

### Check 3: Do you have an access token?
- Open browser DevTools (F12)
- Go to **Application** → **Local Storage**
- Look for `accessToken` - if it's missing, log out and log back in

---

## 📝 Why This Happened

We moved all sensitive/business-specific data from hardcoded values to environment variables for better security and flexibility. This is industry best practice, but it requires a one-time setup.

**Before (hardcoded):**
```typescript
const ADMIN_EMAILS = ["admin@kepez-limo.com", "rlqv2001@gmail.com"];
```

**After (environment variable):**
```typescript
const ADMIN_EMAILS = Deno.env.get("ADMIN_NOTIFICATION_EMAILS").split(",");
```

This means you can now add/remove admins without touching code!
