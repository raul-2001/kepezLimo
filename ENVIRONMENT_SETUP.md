# 🔧 Environment Variables Setup

## Required Environment Variables

Your backend now requires these environment variables to be configured. Please set them in your Supabase dashboard under **Settings > Edge Functions > Secrets**.

### 1. ADMIN_NOTIFICATION_EMAILS ⚠️ **CRITICAL**
**Format:** Comma-separated list of admin email addresses (no spaces around commas)

**Example:**
```
admin@kepez-limo.com,rlqv2001@gmail.com
```

**What it does:**
- Controls who can access the admin dashboard
- Users must be logged in AND have their email in this list
- Without this, NO ONE can access admin features

---

### 2. COMPANY_EMAIL
**Format:** Single email address (your verified sender email)

**Example:**
```
noreply@kepez-limo.com
```

**What it does:**
- Used as the "From" address in all automated emails
- Must be verified in Resend
- Shows in customer email headers

---

### 3. COMPANY_NAME
**Format:** Your business name (plain text)

**Example:**
```
KEPEZ Chauffeur Service
```

**What it does:**
- Appears in email headers and signatures
- Used in booking confirmations
- Customer-facing branding

---

### 4. COMPANY_PHONE
**Format:** Phone number with formatting (optional)

**Example:**
```
(202) 555-0174
```

**What it does:**
- Appears in booking confirmation emails
- Shows in email footers
- Customer contact information
- **Note:** Optional - has a default fallback value if not set

---

## 🚨 Current Issue

**Error:** "Failed to fetch bookings"

**Cause:** `ADMIN_NOTIFICATION_EMAILS` environment variable is not set

**Solution:** Set the environment variable with your admin emails as shown above

---

## ✅ How to Set Environment Variables

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **Edge Functions**
3. Click on **Secrets** or **Environment Variables**
4. Add each of the 3 variables above
5. Save and redeploy your edge functions

---

## 🧪 Testing

After setting the variables:

1. **Restart the edge function** (may happen automatically)
2. **Check server logs** for this startup message:
   ```
   🔐 Admin emails configured: 2 admin(s)
   ```
3. **Try logging into admin dashboard** with an email in the list
4. **Check console** - you should see access granted messages

---

## 🔍 Debugging

If admin dashboard still doesn't work:

1. **Check server logs** - Look for:
   - `🔐 Admin emails configured: X admin(s)` (should not be 0)
   - `🔒 Access denied for email: [your-email]`
   
2. **Verify email match** - The email you're logged in with must EXACTLY match one in the list
   
3. **Check access token** - Make sure you're actually logged in (check localStorage for `accessToken`)

---

## 📝 Notes

- These are **configuration values**, not cryptographic secrets
- The real security comes from the authentication system
- Admin emails are just a "guest list" - you still need valid credentials to access
