# 🚀 Quick Start: Get Emails in 5 Minutes

## Step 1: Create EmailJS Account (2 minutes)

1. Go to: **https://dashboard.emailjs.com/sign-up**
2. Sign up with your email
3. Verify your email address
4. Log into EmailJS dashboard

---

## Step 2: Add Email Service (1 minute)

1. Click **"Email Services"** in left sidebar
2. Click **"Add New Service"**
3. Choose **Gmail** (or your email provider)
4. Click **"Connect Account"**
5. Sign in with your email
6. ✅ **COPY YOUR SERVICE ID** - it looks like `service_abc123`

---

## Step 3: Create Email Template (1 minute)

1. Click **"Email Templates"** in left sidebar
2. Click **"Create New Template"**
3. Give it a name: "Limo Booking"
4. In **Subject Line**, enter:
   ```
   New Booking from {{from_name}}
   ```

5. In **Content**, paste this:
   ```
   New booking request received!

   Customer: {{from_name}}
   Email: {{from_email}}
   Phone: {{phone}}

   Pickup: {{pickup_location}}
   Dropoff: {{dropoff_location}}
   Date: {{pickup_date}} at {{pickup_time}}

   Service: {{service}}
   Passengers: {{passengers}}
   Vehicle: {{vehicle_type}}

   Special Requests: {{special_requests}}
   ```

6. Set **To Email** field to: `{{to_email}}`
7. Click **"Save"**
8. ✅ **COPY YOUR TEMPLATE ID** - it looks like `template_xyz456`

---

## Step 4: Get Public Key (30 seconds)

1. Click your **profile icon** (top right corner)
2. Select **"Account"**
3. Go to **"General"** tab
4. Find **"Public Key"** section
5. ✅ **COPY YOUR PUBLIC KEY** - it looks like `abc123XYZ`

---

## Step 5: Update Your Website (30 seconds)

**IMPORTANT:** Open the file `/src/app/services/emailService.ts` and replace:

```typescript
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID'; // ← Replace with your Service ID from Step 2
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // ← Replace with your Template ID from Step 3
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // ← Replace with your Public Key from Step 4
```

Also replace this line:
```typescript
to_email: 'YOUR_BUSINESS_EMAIL@example.com', // ← Your actual email address
```

**Example of what it should look like:**
```typescript
const EMAILJS_SERVICE_ID = 'service_h8k2j9l';
const EMAILJS_TEMPLATE_ID = 'template_x3m9p2q';
const EMAILJS_PUBLIC_KEY = 'abc123XYZ_public';

// ... later in the file:
to_email: 'mybusiness@gmail.com',
```

---

## Step 6: Test It! (30 seconds)

1. Go to your website
2. Click **"Get a Quote"** button
3. Fill out the form
4. Click **"Submit Quote Request"**
5. Check your email inbox! (Check spam folder too)

---

## 🆘 Troubleshooting

### Still not working?

**Check Browser Console:**
1. Press **F12** on your keyboard
2. Click **"Console"** tab
3. Fill out a form and submit
4. Look for any errors (red text)
5. Share the error message with me

**Common Issues:**

❌ **"EmailJS not configured" warning**
- You haven't replaced the placeholder IDs yet
- Go back to Step 5

❌ **"Failed to send email" error**
- Check that all 3 IDs are correct
- Make sure there are no extra spaces
- Verify your email service is connected in EmailJS dashboard

❌ **No email received**
- Check spam/junk folder
- Wait 2-3 minutes
- Verify `to_email` is set to your correct email address
- Check EmailJS dashboard for delivery logs

---

## 📞 Need Help?

Open your browser console (F12) and share:
1. Any error messages you see
2. A screenshot of your emailService.ts file (blur out your actual IDs)
3. Whether you completed all 5 steps above

I'll help you fix it! 🚀
