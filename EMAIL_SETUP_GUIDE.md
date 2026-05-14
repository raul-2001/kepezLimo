# 📧 Email Booking System Setup Guide

Your limousine website now has an **email-only booking system** that sends all booking requests directly to your email inbox!

---

## ✅ What's Included

- **Quote Request Form** - Detailed customer information sent via email
- **Hero Booking Form** - Quick booking submissions sent to your inbox
- **No Database Required** - Everything works through email
- **Free Service** - EmailJS offers 200 free emails/month

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Create EmailJS Account

1. Go to **https://www.emailjs.com/**
2. Click **"Sign Up Free"**
3. Register with your email (no credit card needed)
4. Verify your email address

### Step 2: Connect Your Email Service

1. Log into EmailJS dashboard
2. Click **"Email Services"** in the left menu
3. Click **"Add New Service"**
4. Choose your email provider:
   - **Gmail** (Recommended for most users)
   - **Outlook/Hotmail**
   - **Yahoo**
   - **Custom SMTP** (for business emails)
5. Click **"Connect Account"** and follow the prompts
6. **Copy your Service ID** (looks like `service_abc123`)

### Step 3: Create Email Template

1. Click **"Email Templates"** in EmailJS dashboard
2. Click **"Create New Template"**
3. **Paste this template code:**

```
Subject: 🚗 New Booking Request from {{from_name}}

New booking request received!

═══════════════════════════════════
CUSTOMER INFORMATION
═══════════════════════════════════

Name: {{from_name}}
Email: {{from_email}}
Phone: {{phone}}

═══════════════════════════════════
TRIP DETAILS
═══════════════════════════════════

Service Type: {{service}}
Pickup Location: {{pickup_location}}
Drop-off Location: {{dropoff_location}}

Date: {{pickup_date}}
Time: {{pickup_time}}

Passengers: {{passengers}}
Vehicle Type: {{vehicle_type}}

Flight Number: {{flight_number}}

═══════════════════════════════════
SPECIAL REQUESTS
═══════════════════════════════════

{{special_requests}}

═══════════════════════════════════

Reply to this email to confirm the booking with {{from_name}}.
```

4. Set **"To Email"** to: `{{to_email}}`
5. Click **"Save"**
6. **Copy your Template ID** (looks like `template_xyz456`)

### Step 4: Get Your Public Key

1. Click your **profile picture** (top right)
2. Select **"Account"**
3. Go to **"API Keys"** tab
4. **Copy your Public Key** (looks like `user_789abc`)

### Step 5: Update Your Website Code

1. Open `/src/app/services/emailService.ts`
2. Replace these values:

```typescript
const EMAILJS_SERVICE_ID = 'service_abc123'; // Your Service ID from Step 2
const EMAILJS_TEMPLATE_ID = 'template_xyz456'; // Your Template ID from Step 3
const EMAILJS_PUBLIC_KEY = 'user_789abc'; // Your Public Key from Step 4
```

3. Replace `YOUR_BUSINESS_EMAIL@example.com` with your actual email

**That's it! Your booking system is ready! 🎉**

---

## 📬 How It Works

### When a Customer Books:

1. Customer fills out the booking form
2. Form data is sent through EmailJS
3. **You receive an email** with all booking details
4. You reply to confirm the booking
5. Customer gets your confirmation

### What You Receive:

```
Subject: 🚗 New Booking Request from John Smith

═══════════════════════════════════
CUSTOMER INFORMATION
═══════════════════════════════════

Name: John Smith
Email: john@example.com
Phone: (202) 555-0174

═══════════════════════════════════
TRIP DETAILS
═══════════════════════════════════

Service Type: Airport Transfer
Pickup Location: Reagan National Airport
Drop-off Location: Marriott Downtown DC

Date: 2024-01-15
Time: 14:30

Passengers: 2
Vehicle Type: Executive Sedan

Flight Number: AA1234

═══════════════════════════════════
SPECIAL REQUESTS
═══════════════════════════════════

Need child seat for 5-year-old
```

---

## 🧪 Testing Your Setup

1. Fill out a booking form on your website
2. Submit the form
3. Check your email inbox (may take 1-2 minutes)
4. If you don't receive it, check your spam folder

### Troubleshooting:

❌ **Not receiving emails?**
- Check spam/junk folder
- Verify Service ID, Template ID, and Public Key are correct
- Ensure your email service is connected in EmailJS dashboard
- Check EmailJS dashboard for error logs

❌ **Form not submitting?**
- Open browser console (F12) to check for errors
- Verify all three IDs are entered correctly in `emailService.ts`

---

## 💰 Pricing (EmailJS Free Tier)

✅ **200 emails/month** - FREE  
✅ **No credit card required**  
✅ **No expiration**

This is enough for:
- ~6-7 bookings per day
- ~50 bookings per week
- Most small-medium limo businesses

**Need more?** Upgrade to EmailJS Plus ($15/month) for unlimited emails.

---

## 🎯 Next Steps

### Optional Enhancements:

1. **Auto-Reply to Customers**
   - Create a second template that sends confirmation to customers
   - Add to the `sendBookingEmail` function

2. **Google Calendar Integration**
   - Use Zapier to automatically create calendar events from emails

3. **WhatsApp Notifications**
   - Forward EmailJS emails to WhatsApp via Twilio

4. **SMS Alerts**
   - Set up email-to-SMS forwarding with your carrier

---

## 🔒 Important Notes

### Privacy & Data:

⚠️ **For Development/Testing Only**: This setup is great for prototyping and small businesses. For high-volume production use with sensitive customer data:
- Deploy to your own hosting (not Figma Make)
- Implement proper data encryption
- Add GDPR compliance features
- Consider dedicated booking software

### Email Deliverability:

✅ **Best Practices:**
- Use a business email (not Gmail/Yahoo if possible)
- Set up SPF and DKIM records
- Respond to test emails to improve sender reputation

---

## 📞 Support

**EmailJS Issues:**
- Visit: https://www.emailjs.com/docs/
- Support: support@emailjs.com

**Website Issues:**
- Check browser console for errors
- Review `/src/app/services/emailService.ts` configuration

---

## ✨ You're All Set!

Your limousine booking website is now live with email notifications. Customers can submit booking requests 24/7, and you'll receive all details directly in your inbox!

**Happy booking! 🚗💨**
