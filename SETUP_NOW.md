# 🚨 **IMMEDIATE ACTION REQUIRED** - Set Environment Variables

## ❌ Current Error
```
Error Loading Bookings
Failed to fetch bookings
```

## 🎯 Root Cause
Your Supabase Edge Function **cannot start** because 3 critical environment variables are missing:
- `ADMIN_NOTIFICATION_EMAILS`
- `COMPANY_EMAIL`
- `COMPANY_NAME`

---

## ✅ **SOLUTION** - Follow These Steps Exactly

### **Step 1: Go to Supabase Dashboard**
1. Open https://supabase.com/dashboard
2. Select your project
3. Navigate to: **Settings** → **Edge Functions** → **Secrets**

---

### **Step 2: Add These 4 Secrets**

Click **"Add new secret"** for each one:

| Secret Name | Your Value |
|------------|------------|
| `ADMIN_NOTIFICATION_EMAILS` | Your admin emails (comma-separated, NO spaces) |
| `COMPANY_EMAIL` | Your verified sender email (from Resend) |
| `COMPANY_NAME` | Your company name |
| `COMPANY_PHONE` | Your business phone number |

---

### **Step 3: Example Values (Replace with YOUR data)**

```bash
ADMIN_NOTIFICATION_EMAILS = admin@kepez-limo.com,rlqv2001@gmail.com
COMPANY_EMAIL = noreply@kepez-limo.com
COMPANY_NAME = KEPEZ Chauffeur Service
COMPANY_PHONE = (202) 555-0174
```

---

### **Step 4: Save & Deploy**
After adding all 4 secrets, your Edge Function will automatically restart.

---

### **Step 5: Verify It Works**
1. Refresh your admin dashboard
2. The "Failed to fetch bookings" error should be **GONE**
3. You should see your bookings (or an empty list if no bookings yet)

---

## ⚠️ **IMPORTANT NOTES**

### **ADMIN_NOTIFICATION_EMAILS Format**
- ✅ Correct: `admin@domain.com,manager@domain.com`
- ❌ Wrong: `admin@domain.com, manager@domain.com` (has space)
- ❌ Wrong: `["admin@domain.com","manager@domain.com"]` (not an array)

### **COMPANY_EMAIL Must Be Verified**
- This email **must be verified in Resend** (your email service)
- If not verified, booking emails will FAIL to send
- Check your Resend dashboard: https://resend.com/emails

### **COMPANY_PHONE is Optional**
- If you don't set it, the system uses a placeholder: `(555) 555-0100`
- But you **should** set it to your real phone number

---

## 🔧 **Alternative: Use Supabase CLI**

If you prefer the command line:

```bash
# Log in to Supabase
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_ID

# Set the secrets
supabase secrets set ADMIN_NOTIFICATION_EMAILS="admin@kepez-limo.com,rlqv2001@gmail.com"
supabase secrets set COMPANY_EMAIL="noreply@kepez-limo.com"
supabase secrets set COMPANY_NAME="KEPEZ Chauffeur Service"
supabase secrets set COMPANY_PHONE="(202) 555-0174"
```

---

## ✅ **How to Know It's Fixed**

### **Backend Console Logs (Supabase Edge Functions Logs)**
You should see:
```
🔐 Admin emails configured: 2 admin(s)
📧 Company email: noreply@kepez-limo.com
🏢 Company name: KEPEZ Chauffeur Service
✅ Server started successfully
```

### **Frontend**
- Admin dashboard loads bookings
- No "Failed to fetch bookings" error
- Booking form works and sends emails

---

## 🆘 **Still Not Working?**

### **Check 1: Verify Secrets Are Set**
```bash
supabase secrets list
```

You should see all 4 secrets listed.

### **Check 2: Check Edge Function Logs**
In Supabase Dashboard:
- Go to **Edge Functions** → **Logs**
- Look for startup errors
- If you see `Missing required environment variable`, one of your secrets didn't save

### **Check 3: Restart Edge Function Manually**
Sometimes you need to force a restart:
1. Go to **Edge Functions** in Supabase
2. Find your function
3. Click **"Deploy"** → **"Redeploy"**

---

## 📝 **Quick Checklist**

- [ ] Set `ADMIN_NOTIFICATION_EMAILS` in Supabase
- [ ] Set `COMPANY_EMAIL` in Supabase (must be verified in Resend)
- [ ] Set `COMPANY_NAME` in Supabase
- [ ] Set `COMPANY_PHONE` in Supabase (optional but recommended)
- [ ] Verified email is confirmed in Resend dashboard
- [ ] Edge Function restarted (automatic after saving secrets)
- [ ] Admin dashboard now loads without errors
- [ ] Test booking to confirm emails are sent

---

## 🎉 **After Setup**

Once all secrets are set:
1. **Admin dashboard will work** - You'll see all bookings
2. **Email notifications work** - Customers get confirmation emails
3. **Admin emails work** - You get notified of new bookings
4. **Your application is fully operational** 🚀

---

**Need help? The error means the variables aren't set. Just follow Step 1-5 above!**
