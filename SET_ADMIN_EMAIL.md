# 🔐 Set Your Admin Email: info@kepez-limo.com

## ⚡ Quick 5-Minute Setup Guide

This is the ONLY thing you need to do to get full admin access to your limousine service website.

---

## 📍 Step-by-Step Instructions

### 1️⃣ Open Supabase Dashboard

Go to: **https://supabase.com/dashboard**

- Sign in to your account
- Select your KEPEZ Limousine project

---

### 2️⃣ Navigate to Edge Functions

In the left sidebar:
1. Click **"Edge Functions"**
2. You'll see a list of functions
3. Click on **"make-server-7d8b8d5c"**

---

### 3️⃣ Open Secrets Tab

At the top of the page:
- Click the **"Secrets"** tab
- You'll see a list of environment variables

---

### 4️⃣ Set Admin Email

Look for the variable named: **`ADMIN_NOTIFICATION_EMAILS`**

**If it exists:**
1. Click the **"Edit"** button next to it
2. Change the value to: `info@kepez-limo.com`
3. Click **"Save"**

**If it doesn't exist:**
1. Click **"Add New Secret"**
2. Name: `ADMIN_NOTIFICATION_EMAILS`
3. Value: `info@kepez-limo.com`
4. Click **"Save"**

---

### 5️⃣ Redeploy the Function

After saving the secret:
1. Look for the **"Deploy"** button (usually top-right)
2. Click **"Deploy"**
3. Wait 30 seconds for the function to restart
4. ✅ Done!

---

### 6️⃣ Create Your Admin Account

Now go to your website:

1. Click **"Sign In"** button
2. Click **"Create Account"** tab
3. Fill in:
   ```
   Email:    info@kepez-limo.com
   Password: (choose a secure password - min 6 characters)
   Name:     Your Name
   Phone:    Your Phone Number
   ```
4. Click **"Create Account"**
5. Check your email inbox for a 6-digit verification code
6. Enter the code
7. ✅ You're now signed in as admin!

---

### 7️⃣ Verify Admin Access

After signing in, you should see:

✅ **Crown icon (👑)** next to your name in the top-right  
✅ **"Admin Dashboard"** button in the navigation menu  
✅ **"Fleet Management"** access  
✅ **Developer Tools** (press Ctrl+Shift+D)  

---

## 🎯 Visual Guide

```
┌─────────────────────────────────────────────────────┐
│         Supabase Dashboard                          │
│                                                     │
│  Left Sidebar:                                      │
│    [Database]                                       │
│    [Authentication]                                 │
│  → [Edge Functions]  ← Click here                  │
│    [Storage]                                        │
│    [Settings]                                       │
└─────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────┐
│         Edge Functions                              │
│                                                     │
│  Functions:                                         │
│  → make-server-7d8b8d5c  ← Click here             │
│                                                     │
└─────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────┐
│    make-server-7d8b8d5c Function                   │
│                                                     │
│  Tabs:                                              │
│    [Details]  [Logs]  [Secrets] ← Click here       │
│                       [Settings]                    │
└─────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────┐
│         Secrets (Environment Variables)             │
│                                                     │
│  ✅ SUPABASE_URL               [Edit]               │
│  ✅ SUPABASE_ANON_KEY          [Edit]               │
│  ✅ RESEND_API_KEY             [Edit]               │
│  ✅ COMPANY_EMAIL              [Edit]               │
│  ✅ COMPANY_NAME               [Edit]               │
│  ⚠️  ADMIN_NOTIFICATION_EMAILS [Edit] ← Set this!  │
│                                                     │
│  [+ Add New Secret]                                 │
└─────────────────────────────────────────────────────┘
```

---

## 💡 What This Variable Does

**`ADMIN_NOTIFICATION_EMAILS`** tells the system which email addresses should have admin privileges.

**Format:**
- Single admin: `info@kepez-limo.com`
- Multiple admins: `info@kepez-limo.com,manager@kepez-limo.com`

**Rules:**
- ✅ Use commas to separate emails
- ❌ NO spaces after commas
- ✅ Lowercase recommended
- ✅ Match exactly when signing up

---

## 🔍 Troubleshooting

### Can't Find Edge Functions?

**Check:**
- Make sure you're in the correct Supabase project
- Edge Functions should be in the left sidebar
- If you don't see it, your project might not have any functions yet

**Solution:**
- Contact support or check if the function was deployed

---

### Can't Find the Secret?

**If `ADMIN_NOTIFICATION_EMAILS` doesn't exist:**

1. Click **"Add New Secret"** button
2. Enter name exactly: `ADMIN_NOTIFICATION_EMAILS`
3. Enter value: `info@kepez-limo.com`
4. Click "Save"
5. Deploy the function

---

### Still Don't Have Admin Access After Sign Up?

**Run the diagnostic:**

1. Press **Ctrl+Shift+D** on your website
2. Click **"Account Diagnostic"** tab
3. Enter email: `info@kepez-limo.com`
4. Click **"Run Diagnostic"**
5. It will tell you exactly what's wrong

**Common issues:**
- ❌ Forgot to redeploy after setting the secret
- ❌ Typo in the email address
- ❌ Signed up with a different email
- ❌ Secret not saved properly

---

### Need to Check Current Settings?

**Use Server Health Check:**

1. Press **Ctrl+Shift+D** on your website
2. Click **"Server Health Check"** tab
3. Look for **"Admin Emails Configured"** section
4. It will show how many admin emails are set
5. If it shows 0, the secret isn't set or deployed

---

## 🎓 Understanding Admin vs Regular Users

### Regular User (Customer)
- Email: anything@example.com
- Can: Book rides, request quotes, view their bookings
- Cannot: See other users' bookings, manage fleet, access admin tools

### Admin User (You)
- Email: info@kepez-limo.com (or any email in ADMIN_NOTIFICATION_EMAILS)
- Can: Everything regular users can do PLUS:
  - View ALL bookings
  - Accept/reject quotes
  - Add/edit fleet vehicles
  - View all user accounts
  - Access admin dashboard
  - Use developer diagnostic tools

**The ONLY difference:** The email address used during sign-up.

---

## 🚀 After Setup

Once you have admin access, you can:

### Add Your Fleet
1. Go to **Admin Dashboard**
2. Click **"Fleet Management"**
3. Click **"Add Vehicle"**
4. Upload photos, set pricing, add details

### Manage Bookings
1. View all customer quote requests
2. Accept or reject quotes
3. Confirm bookings
4. Send confirmation emails automatically

### Monitor Business
1. See total bookings
2. Track revenue
3. View customer list
4. Monitor system health

---

## ✅ Final Checklist

Before you start:

- [ ] Opened Supabase Dashboard
- [ ] Found Edge Functions → make-server-7d8b8d5c
- [ ] Opened Secrets tab
- [ ] Set ADMIN_NOTIFICATION_EMAILS to info@kepez-limo.com
- [ ] Clicked Deploy
- [ ] Waited 30 seconds for deployment

After deployment:

- [ ] Went to your website
- [ ] Clicked "Sign In" → "Create Account"
- [ ] Used email: info@kepez-limo.com
- [ ] Received verification email
- [ ] Entered 6-digit code
- [ ] Signed in successfully
- [ ] See crown icon (👑) next to name
- [ ] Can access Admin Dashboard

---

## 📞 Quick Help

### If Email Not Arriving:
- Check spam/junk folder
- Wait 1-2 minutes
- Check Supabase Edge Function logs
- Verify RESEND_API_KEY is set

### If No Admin Access:
- Press Ctrl+Shift+D
- Use Account Diagnostic tool
- Check if email matches exactly
- Verify secret is deployed

### If Sign In Fails:
- Make sure account exists first
- Check email is verified
- Use "Forgot Password" if needed
- Run Account Diagnostic

---

## 🎉 That's It!

**Just these 7 steps:**

1. ✅ Open Supabase Dashboard
2. ✅ Go to Edge Functions → make-server-7d8b8d5c
3. ✅ Click Secrets tab
4. ✅ Set ADMIN_NOTIFICATION_EMAILS = info@kepez-limo.com
5. ✅ Click Deploy
6. ✅ Create account on website with info@kepez-limo.com
7. ✅ Verify email and enjoy admin access!

**Total time:** 5 minutes  
**Difficulty:** Easy  
**Result:** Full control of your limousine service website!

---

**Your admin email: info@kepez-limo.com**  
**Your domain: kepez-limo.com**  
**Your company: KEPEZ Limousine Service**

**Everything else is already configured and ready to go! 🚀**
