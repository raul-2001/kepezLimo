# 🚀 Quick Start: Set Up Your Admin Account

## Your Admin Email: info@kepez-limo.com

Follow these 3 simple steps to get full admin access to your limousine service website.

---

## Step 1: Set Admin Email in Supabase (2 minutes)

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project

2. **Navigate to Edge Functions Secrets**
   - Click "Edge Functions" in left sidebar
   - Click on the "make-server-7d8b8d5c" function
   - Click "Secrets" tab at the top

3. **Set the Admin Email**
   - Look for: `ADMIN_NOTIFICATION_EMAILS`
   - Click "Edit" (or "Add" if it doesn't exist)
   - Enter: `info@kepez-limo.com`
   - Click "Save"

4. **Redeploy the Function**
   - Click the "Deploy" button
   - Wait 30 seconds for deployment to complete
   - ✅ Done!

---

## Step 2: Create Your Admin Account (3 minutes)

### Option A: Quick Setup (Easiest)

1. Go to your website
2. Press **Ctrl+Shift+D** (or **Cmd+Shift+D** on Mac)
3. Click **"Quick Admin Setup"** tab
4. Click **"Create Default Admin Account"** button
5. Enter a secure password
6. ✅ Done! You're signed in as admin

### Option B: Manual Sign Up

1. Go to your website
2. Click **"Sign In"** button
3. Click **"Create Account"** tab
4. Fill in the form:
   ```
   Email:    info@kepez-limo.com
   Password: (choose a secure password)
   Name:     (your name)
   Phone:    (your phone number)
   ```
5. Click **"Create Account"**
6. Check your email for a 6-digit verification code
7. Enter the code
8. ✅ Done! You're signed in as admin

---

## Step 3: Verify Admin Access (30 seconds)

After signing in, check that you have admin access:

### ✅ You Should See:

1. **Crown Icon (👑)** next to your name in the top-right menu
2. **"Admin Dashboard"** button in the navigation bar
3. **Fleet Management** access
4. **All Bookings** view

### 🔧 Open Developer Tools

Press **Ctrl+Shift+D** (or **Cmd+Shift+D** on Mac)

You should see:
- Server Health Check
- Auth Diagnostic
- Account Diagnostic
- Quick Admin Setup
- Quick Account Creator

---

## 🎉 You're All Set!

Your admin account is now active. You can:

### 📊 Manage Your Business
- View all customer bookings
- Confirm or reject quotes
- See booking analytics
- Manage customer accounts

### 🚗 Manage Your Fleet
- Add new vehicles
- Upload vehicle photos
- Set pricing
- Enable/disable vehicles
- Update vehicle details

### ⚙️ Configure Settings
- Update company information
- Manage admin users
- Monitor system health
- Run diagnostics

---

## 🔐 Security Tips

### Use a Strong Password
✅ At least 12 characters  
✅ Mix of letters, numbers, symbols  
✅ Don't reuse passwords from other sites  

### Keep Your Admin Email Secure
- Don't share your admin email credentials
- Use 2FA on your email account
- Regularly monitor login activity

### Add More Admins (Optional)
To give admin access to other team members:

1. Go to Supabase → Edge Functions → Secrets
2. Update `ADMIN_NOTIFICATION_EMAILS` to:
   ```
   info@kepez-limo.com,manager@kepez-limo.com,owner@kepez-limo.com
   ```
   (No spaces after commas!)
3. They can create accounts with their admin emails

---

## 🆘 Troubleshooting

### Can't See Admin Dashboard?

**Run the Account Diagnostic:**
1. Press **Ctrl+Shift+D**
2. Click **"Account Diagnostic"**
3. Enter your email: `info@kepez-limo.com`
4. Click **"Run Diagnostic"**
5. It will tell you exactly what's wrong

**Common Issues:**
- ❌ `ADMIN_NOTIFICATION_EMAILS` not set in Supabase
- ❌ Edge Function not redeployed after setting secret
- ❌ Signed up with different email than admin email
- ❌ Typo in the admin email

### Email Verification Code Not Arriving?

**Check:**
1. Spam/Junk folder
2. Supabase Edge Function logs for errors
3. `RESEND_API_KEY` is set in Supabase secrets
4. Domain **kepez-limo.com** is verified in Resend

**Quick Fix:**
1. Press **Ctrl+Shift+D**
2. Click **"Auth Diagnostic"**
3. It will show you the verification status
4. You can resend the code from there

### Forgot Your Password?

1. Click **"Sign In"**
2. Click **"Forgot Password?"**
3. Enter: `info@kepez-limo.com`
4. Check email for reset code
5. Enter the 6-digit code
6. Set new password

---

## 📞 Need Help?

Use the built-in diagnostic tools:

### Server Health Check (Ctrl+Shift+D)
- Shows all environment variables status
- Checks database connection
- Verifies email service
- Lists configured admins

### Account Diagnostic (Ctrl+Shift+D)
- Checks if account exists
- Verifies admin status
- Tests sign-in
- Shows user details

### Auth Diagnostic (Ctrl+Shift+D)
- Checks current session
- Validates access token
- Shows user role
- Displays account info

---

## ✅ Final Checklist

Before you start using the admin dashboard:

- [ ] Set `ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com` in Supabase
- [ ] Redeployed Edge Function after setting secret
- [ ] Created admin account with info@kepez-limo.com
- [ ] Verified email with 6-digit code
- [ ] Confirmed admin access (see crown icon)
- [ ] Can access Admin Dashboard
- [ ] Developer Tools work (Ctrl+Shift+D)

---

## 🚀 Next Steps

Now that you have admin access:

1. **Add Your Fleet**
   - Go to Admin Dashboard
   - Click "Fleet Management"
   - Add your actual vehicles
   - Upload real photos
   - Set pricing

2. **Customize Branding**
   - Update `/src/config/company.ts` if needed
   - Add your social media links
   - Update business hours
   - Add your address

3. **Test the Booking Flow**
   - Create a test quote request
   - Receive customer confirmation email
   - Accept the quote as admin
   - Send booking confirmation

4. **Monitor Bookings**
   - Check Admin Dashboard regularly
   - Respond to quote requests
   - Confirm bookings
   - Track revenue

---

**🎉 Congratulations! Your limousine service website is ready to accept bookings!**

**Admin Email:** info@kepez-limo.com  
**Website Domain:** kepez-limo.com  
**Admin Dashboard:** Press Ctrl+Shift+D to access tools
