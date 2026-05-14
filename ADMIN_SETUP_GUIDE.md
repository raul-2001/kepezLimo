# Admin Dashboard Setup Guide

## Current Issue
The admin dashboard shows "Failed to fetch bookings" because you're not logged in with an admin account.

## Quick Fix (Step-by-Step)

### Step 1: Verify Environment Variables Are Set
You should have already added these 4 secrets via the prompts:
- ✅ `ADMIN_NOTIFICATION_EMAILS` - **Example:** `admin@kepez-limo.com,owner@kepez-limo.com`
- ✅ `COMPANY_EMAIL` - **Example:** `info@kepez-limo.com`
- ✅ `COMPANY_NAME` - **Example:** `KEPEZ Chauffeur Service`
- ✅ `COMPANY_PHONE` - **Example:** `+1 (240) 555-1234`

**CRITICAL:** The `ADMIN_NOTIFICATION_EMAILS` value is a **comma-separated list** of email addresses (with NO spaces after commas). Any email in this list will be granted admin access.

### Step 2: Create an Admin Account

1. **If you don't have an account yet:**
   - Click **"Sign Up"** in the navigation bar
   - Use an email address that's in your `ADMIN_NOTIFICATION_EMAILS` list
     - For example, if you set `ADMIN_NOTIFICATION_EMAILS=admin@kepez-limo.com`, then sign up with `admin@kepez-limo.com`
   - Fill in your name, phone, and create a password
   - Click "Create Account"

2. **Verify your email:**
   - Check your email inbox for the verification code
   - Enter the 6-digit code on the verification screen
   - Click "Verify Email"

3. **Sign in:**
   - Click **"Sign In"** in the navigation
   - Enter your admin email and password
   - Click "Sign In"

### Step 3: Access the Admin Dashboard

After signing in:
- You should see a green **"Admin Dashboard"** button in the bottom-left corner
- Click it to open the admin dashboard
- You should now see all bookings!

## Troubleshooting

### "Admin Dashboard button doesn't appear after signing in"

**Cause:** Your email is not in the `ADMIN_NOTIFICATION_EMAILS` list, or the environment variable is not set correctly.

**Solution:**
1. Check the browser console (press F12) and look for this line when you sign in:
   ```
   ✅ Sign in successful: {...}
   ```
2. Look for the `role` field in the user object - it should be `"admin"`, not `"user"`
3. If role is `"user"`:
   - Your email is NOT in the admin list
   - Go to Supabase Dashboard → Edge Functions → Secrets
   - Double-check the `ADMIN_NOTIFICATION_EMAILS` value
   - Make sure your email is included (exactly as you entered it during sign up)
   - Sign out and sign in again

### "Failed to fetch bookings" error

**Cause:** Not authenticated or not an admin.

**Solution:**
1. Open the browser console (F12)
2. Look for these debug lines:
   ```
   🔍 Debug - accessToken: exists or missing
   🔍 Debug - user: {email: "...", role: "..."}
   ```
3. If accessToken is missing → You're not logged in → Sign in
4. If user role is "user" → You're not an admin → See solution above
5. If both exist but still getting error:
   - The backend can't verify your admin status
   - Check that `ADMIN_NOTIFICATION_EMAILS` is set in Supabase Edge Functions secrets
   - Restart the Edge Function (it should auto-restart, but you can redeploy if needed)

### "Email not verified" error

**Cause:** You haven't verified your email yet.

**Solution:**
1. Check your email inbox for the verification code
2. If you don't see it, click "Resend Code" on the verification screen
3. Enter the 6-digit code and verify

## Testing Your Setup

Here's a quick checklist:

- [ ] All 4 environment variables are set in Supabase Edge Functions
- [ ] `ADMIN_NOTIFICATION_EMAILS` contains your email (no typos)
- [ ] You've created an account with an email from the admin list
- [ ] You've verified your email
- [ ] You're signed in
- [ ] You see the green "Admin Dashboard" button in bottom-left
- [ ] Clicking it shows the dashboard with bookings

## Still Having Issues?

1. Open browser DevTools (F12)
2. Go to the Console tab
3. Clear the console
4. Click the Admin Dashboard button
5. Look for error messages starting with ❌
6. The error message will tell you exactly what's wrong

## Example Configuration

If you set up your environment variables like this:

```
ADMIN_NOTIFICATION_EMAILS=admin@kepez-limo.com,owner@kepez-limo.com
COMPANY_EMAIL=info@kepez-limo.com
COMPANY_NAME=KEPEZ Chauffeur Service
COMPANY_PHONE=+1 (240) 555-1234
```

Then you can sign up and sign in with either:
- `admin@kepez-limo.com` → Will have admin access ✓
- `owner@kepez-limo.com` → Will have admin access ✓
- `customer@gmail.com` → Will NOT have admin access ✗
