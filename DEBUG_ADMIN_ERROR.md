# Debugging Admin Dashboard "Failed to fetch bookings" Error

## What I've Done

I've enhanced the error logging and created powerful diagnostic tools to help you identify and fix the issue:

### 1. **Enhanced Error Messages**
- Added detailed console logging in `bookingService.ts`
- Shows HTTP status codes, response data, and network errors
- Better error messages that explain what went wrong

### 2. **Server Health Check Endpoint**
- Added `/health` endpoint to test if the Edge Function is running
- Shows all environment variable status
- **Exposes admin emails for debugging** (temporarily - you should remove this in production)

### 3. **Diagnostic Tools**
- **ServerHealthCheck** component - Tests if server is running and shows environment variables
- **AdminSetupChecker** - Complete diagnostic tool that checks:
  - LocalStorage (browser authentication state)
  - Auth Context (React authentication)
  - Backend connectivity and admin configuration

## How to Use the Diagnostic Tools

### Option 1: From Admin Dashboard (If you can access it)
1. Open the Admin Dashboard
2. You should see an error message
3. Click the blue **"Run Setup Diagnostics"** button
4. The tool will show you exactly what's wrong

### Option 2: Check Browser Console (Recommended First Step)
1. Open your browser Developer Tools (press F12)
2. Go to the Console tab
3. Look for messages starting with:
   - 🔍 Debug - Shows your login status
   - 📤 Fetching bookings - Shows the request being sent
   - 📥 Response status - Shows what the server returned
   - ❌ - Shows errors

### Option 3: Test Server Health Manually
Open this URL in your browser (replace `YOUR_PROJECT_ID` with your actual Supabase project ID):

```
https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-7d8b8d5c/health
```

This will show you:
- If the server is running
- Environment variable status
- Admin emails configured (if any)

## Common Issues and Solutions

### Issue 1: Server Not Running (404 or Network Error)
**Symptoms:**
- Console shows "Failed to fetch" or "404 Not Found"
- Health check URL returns 404

**Cause:**
- Supabase Edge Function failed to start
- Required environment variables (`COMPANY_EMAIL` or `COMPANY_NAME`) are missing

**Solution:**
1. Go to Supabase Dashboard → Edge Functions → Secrets
2. Make sure these are set:
   - `COMPANY_EMAIL` (REQUIRED)
   - `COMPANY_NAME` (REQUIRED)
   - `ADMIN_NOTIFICATION_EMAILS` (REQUIRED for admin access)
   - `COMPANY_PHONE` (optional)
3. After setting them, the Edge Function will auto-restart

### Issue 2: Admin Access Denied (403 Forbidden)
**Symptoms:**
- Console shows 403 status
- Error message includes "Admin access required" or "Unauthorized"
- Health check shows 0 admin emails

**Cause:**
- You're not logged in
- OR you're logged in but your email is not in `ADMIN_NOTIFICATION_EMAILS`
- OR `ADMIN_NOTIFICATION_EMAILS` is empty/not set

**Solution:**
1. Check the health endpoint - it shows which admin emails are configured
2. If count is 0:
   - Set `ADMIN_NOTIFICATION_EMAILS` in Supabase Edge Functions
   - Format: `email1@example.com,email2@example.com` (comma-separated, NO spaces)
3. If your email is not in the list:
   - Add it to `ADMIN_NOTIFICATION_EMAILS`
   - Sign out and sign in again
4. If you don't have an account:
   - Sign up with an email that's in the admin list
   - Verify your email
   - Sign in

### Issue 3: Logged In But Not Admin
**Symptoms:**
- You're logged in successfully
- But role shows "user" instead of "admin"
- Admin Dashboard button doesn't appear

**Cause:**
- Your email was not in `ADMIN_NOTIFICATION_EMAILS` when you signed up
- The backend assigns role='admin' only to emails in that list

**Solution:**
1. Add your email to `ADMIN_NOTIFICATION_EMAILS`
2. Sign out
3. Sign in again (the role is assigned during sign-in)
4. Your role should now be 'admin'

## Step-by-Step Debugging Process

1. **Check Server Status**
   ```
   Open: https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-7d8b8d5c/health
   ```
   - ✅ If you see JSON with `"status": "ok"` → Server is running, go to step 2
   - ❌ If you see 404 or error → Server is not running, check environment variables

2. **Check Environment Variables** (from health check response)
   - `hasCompanyEmail`: true ✅
   - `hasCompanyName`: true ✅
   - `adminEmailsCount`: > 0 ✅
   - If any are false/0, add them in Supabase Dashboard

3. **Check Your Login Status**
   - Open browser console
   - Look for "🔍 Debug" messages
   - If accessToken is missing → You're not logged in
   - If user is missing → You're not logged in

4. **Check Your Role**
   - In console, look at the user object
   - Should show `role: "admin"`
   - If it shows `role: "user"` → Your email is not in admin list

5. **Test Admin Access**
   - Click "Admin Dashboard" button
   - Look at the network request in DevTools
   - Check the response for detailed error message

## Quick Fix Checklist

- [ ] Server health check returns OK
- [ ] `COMPANY_EMAIL` is set in Supabase secrets
- [ ] `COMPANY_NAME` is set in Supabase secrets
- [ ] `ADMIN_NOTIFICATION_EMAILS` is set and contains at least one email
- [ ] You have an account with an email from the admin list
- [ ] Your email is verified
- [ ] You're signed in
- [ ] Your role is "admin" (check localStorage or console)
- [ ] Browser console shows "📥 Response status: 200" when fetching bookings

If all checkboxes are ✅ and it still doesn't work, share the exact error message from the console!
