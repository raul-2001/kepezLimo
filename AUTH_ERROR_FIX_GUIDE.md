# 🔧 Authentication Error Fix Guide

## Quick Access

The **Quick Account Fix** tool is available in **3 ways**:

1. **🔧 Red button** in the bottom-left corner of the website
2. **Keyboard shortcut**: Press `Alt + A` anywhere
3. **From error messages**: When sign-in fails, the error will direct you to this tool

---

## How to Use

### Step 1: Enter Your Email
- Type the email you want to use/check
- Click **"🔍 Check if Account Exists"**

### Step 2: Follow the Appropriate Path

#### ✅ **If Account EXISTS** (Green message)

You'll see two options:

**Option A: Try Signing In**
1. Enter your password in the field
2. Click **"✅ Sign In Now"**
3. If successful, you'll be signed in automatically
4. If password is wrong, try Option B

**Option B: Forgot Password?**
1. Click **"📧 Send Password Reset Code"**
2. Check your email inbox (and spam folder)
3. If you see **"Please wait XX seconds"** error:
   - This means you already requested a code recently
   - Check your email for the previous code
   - Wait the specified time before requesting again
4. Use the reset code from your email

---

#### ❌ **If Account DOESN'T EXIST** (Yellow message)

You'll see a form to create a new account:

1. Fill in:
   - **Full Name** (required)
   - **Password** (required, min 6 characters)
   - **Phone** (optional)
2. Click **"✅ Create Account & Sign In"**
3. Account will be created with auto-verification
4. You'll be signed in automatically

**⚠️ Important for Admin Access:**
- Make sure your email is listed in the `ADMIN_NOTIFICATION_EMAILS` environment variable in Supabase
- Otherwise, you'll be a regular user, not an admin

---

## Error Solutions

### "Invalid login credentials"
**Cause:** Either account doesn't exist OR password is wrong

**Solution:** 
1. Use the Quick Account Fix tool
2. Check if account exists
3. Either sign in with correct password OR create new account

---

### "Please wait XX seconds before requesting a new code"
**Cause:** You requested a reset code too recently (rate limiting)

**Solution:**
1. Check your email inbox and spam folder for the previous reset code
2. If you can't find it, wait the specified time (usually 30-60 seconds)
3. Then request a new code

**Why this happens:**
- Prevents spam/abuse
- Codes are valid for several minutes
- No need to request multiple codes

---

## Admin Access Setup

To get admin access after creating an account:

1. **Go to Supabase Dashboard**
   - Navigate to: Edge Functions → Secrets

2. **Find `ADMIN_NOTIFICATION_EMAILS`**
   - Format: `email1@example.com,email2@example.com`
   - No spaces after commas
   - Example: `admin@kepez-limo.com,owner@example.com`

3. **Add your email to the list**
   - If it's the only email: `your-email@example.com`
   - If adding to existing list: `existing@example.com,your-email@example.com`

4. **Sign out and sign back in**
   - Admin access is checked on sign-in
   - You should now see the "Admin Dashboard" button

---

## Tips

✅ **Do:**
- Use the Quick Account Fix tool for all auth issues
- Check spam folder for verification/reset emails
- Wait for rate limit timers before requesting new codes
- Make sure your email is in ADMIN_NOTIFICATION_EMAILS for admin access

❌ **Don't:**
- Request multiple reset codes in quick succession
- Ignore rate limit warnings
- Forget to check spam folder for emails

---

## Still Having Issues?

If the tool doesn't work:

1. Check browser console for error messages (F12 → Console tab)
2. Verify Supabase Edge Functions are running
3. Confirm environment variables are set correctly:
   - `ADMIN_NOTIFICATION_EMAILS`
   - `COMPANY_EMAIL`
   - `COMPANY_NAME`
   - `RESEND_API_KEY`

---

## Summary

The Quick Account Fix tool provides a **one-stop solution** for all authentication issues:

- ✅ Check if account exists
- ✅ Sign in directly
- ✅ Reset forgotten password
- ✅ Create new account with auto-verification
- ✅ Handles rate limiting gracefully
- ✅ Clear error messages with next steps

**Access it anytime with the red 🔧 button or Alt+A!**
