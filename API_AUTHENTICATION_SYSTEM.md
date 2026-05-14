# 🔐 API Authentication System - KEPEZ Limo

## Overview

The KEPEZ Limo API uses a **dual-header authentication pattern** for secure admin endpoints. This system was configured and tested on January 1, 2026.

---

## 🎯 Authentication Pattern

### For Admin Endpoints (e.g., `/bookings`, `/bookings/:id/status`)

**Two headers are required:**

```http
Authorization: Bearer {ANON_KEY}
X-User-Token: Bearer {ACCESS_TOKEN}
```

**Why two headers?**
1. **Authorization (Anon Key)**: Required by Supabase Edge Functions to invoke the function
2. **X-User-Token (Access Token)**: Used for user authentication and admin authorization

### For Public Endpoints (e.g., `/bookings/:id`)

**Only one header is required:**

```http
Authorization: Bearer {ANON_KEY}
```

---

## 🔑 API Credentials

```
Base URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o
```

---

## 📋 Common Endpoints

### 1. Sign In (Get Access Token)

```http
POST /make-server-7d8b8d5c/auth/signin

Headers:
  Authorization: Bearer {ANON_KEY}
  Content-Type: application/json

Body:
{
  "email": "info@kepez-limo.com",
  "password": "your_password"
}

Response:
{
  "success": true,
  "accessToken": "eyJhbGci...",
  "userId": "...",
  "email": "info@kepez-limo.com",
  "isAdmin": true
}
```

### 2. Get All Bookings (Admin Only)

```http
GET /make-server-7d8b8d5c/bookings

Headers:
  Authorization: Bearer {ANON_KEY}
  X-User-Token: Bearer {ACCESS_TOKEN}

Response:
{
  "success": true,
  "count": 7,
  "bookings": [...]
}
```

### 3. Update Booking Status (Admin Only)

```http
PUT /make-server-7d8b8d5c/bookings/{BOOKING_ID}/status

Headers:
  Authorization: Bearer {ANON_KEY}
  X-User-Token: Bearer {ACCESS_TOKEN}
  Content-Type: application/json

Body:
{
  "status": "confirmed"
}
```

---

## 💻 Frontend Implementation

### React/TypeScript Example

```typescript
// Get access token from localStorage
const accessToken = localStorage.getItem('accessToken');

// Make authenticated API call
const response = await fetch(
  `https://${projectId}.supabase.co/functions/v1/make-server-7d8b8d5c/bookings`,
  {
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'X-User-Token': `Bearer ${accessToken}`,
    },
  }
);
```

### Files Updated

The following frontend files have been configured with the dual-header pattern:

1. **`/src/app/components/ViewBookingsButton.tsx`**
   - Debug tool for fetching bookings
   - Requires user to be signed in
   - Shows authentication error if no token

2. **`/src/app/components/AdminSetupChecker.tsx`**
   - Admin setup diagnostic tool
   - Uses conditional header (optional X-User-Token)
   - Provides detailed error messages

3. **`/src/app/services/bookingService.ts`**
   - `getAllBookings()` - Fetches all bookings (admin only)
   - `updateBookingStatus()` - Updates booking status (admin only)
   - Both functions use dual-header authentication

4. **`/src/app/components/BookingDetailModal.tsx`**
   - `handleSaveDetails()` - Updates booking details
   - `handleConfirmAndSendEmail()` - Confirms booking and sends email
   - `handleSendConfirmationEmail()` - Resends confirmation email
   - All admin endpoints use dual-header authentication

---

## 🖥️ Backend Implementation

### Server-Side Token Handling

**File:** `/supabase/functions/server/index.tsx`

```typescript
// Helper function to extract user token from headers
function getUserTokenFromHeaders(c: any): string | undefined {
  // First try X-User-Token header
  const xUserToken = c.req.header("X-User-Token");
  if (xUserToken) {
    return xUserToken.replace("Bearer ", "").trim();
  }
  
  // Fall back to Authorization header
  const authHeader = c.req.header("Authorization");
  if (authHeader) {
    const token = authHeader.split(" ")[1];
    // Only use if it's not the anon key
    if (token && token !== supabaseAnonKey) {
      return token;
    }
  }
  
  return undefined;
}

// Usage in admin endpoint
const userToken = getUserTokenFromHeaders(c);
const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
const authCheck = await checkAdminAuth(authHeader);
```

---

## 🧪 Testing

### Postman Testing

Full testing guide available in: **`/POSTMAN_API_TESTING_GUIDE.md`**

**Quick Test Flow:**
1. Sign in to get access token → `POST /auth/signin`
2. Copy `accessToken` from response
3. Test admin endpoint with both headers → `GET /bookings`

### Test Results (Verified Jan 1, 2026)

✅ **Sign-In Endpoint** - Returns valid JWT tokens  
✅ **Admin Authentication** - Dual-header approach working  
✅ **Get All Bookings** - Successfully fetched 7 bookings  
✅ **Admin Authorization** - Correctly validates info@kepez-limo.com  
✅ **Database Integration** - KV store retrieving data perfectly  

---

## 🔒 Admin Configuration

### Environment Variables

**Required Secrets (Supabase Edge Functions):**

```
ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com
```

**To add more admins:**
```
ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com,admin2@kepez-limo.com,admin3@kepez-limo.com
```

**Format:** Comma-separated, no spaces after commas

### How Admin Check Works

1. User signs in with email/password
2. Server validates credentials with Supabase Auth
3. Server checks if email is in `ADMIN_NOTIFICATION_EMAILS`
4. If yes, user object gets `role: "admin"`
5. Admin-only endpoints verify this role

---

## ⚠️ Common Issues & Solutions

### Issue: "401 Invalid JWT"

**Cause:** Using user's access token in Authorization header  
**Solution:** Use anon key in Authorization, user token in X-User-Token

### Issue: "No authorization header"

**Cause:** Missing Authorization header  
**Solution:** Always include `Authorization: Bearer {ANON_KEY}`

### Issue: "Not authenticated. Please sign in first"

**Cause:** No access token in localStorage  
**Solution:** User must sign in first to get access token

### Issue: "Unauthorized - email is not in admin list"

**Cause:** User's email not in ADMIN_NOTIFICATION_EMAILS  
**Solution:** Add email to environment variable in Supabase

---

## 📊 API Response Codes

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 200  | Success | Request completed successfully |
| 401  | Unauthorized | Invalid/expired token or no authentication |
| 403  | Forbidden | Valid user but not an admin |
| 404  | Not Found | Resource (booking) doesn't exist |
| 500  | Server Error | Backend processing error |

---

## 🎉 System Status

**Last Updated:** January 1, 2026  
**Status:** ✅ Fully Functional  
**Tested By:** Raul (info@kepez-limo.com)  

**Test Environment:** Postman  
**Production URL:** https://hntpmrmejwnhyyktxvas.supabase.co  
**Admin Email:** info@kepez-limo.com  

---

## 📚 Related Documentation

- **Postman Testing Guide:** `/POSTMAN_API_TESTING_GUIDE.md`
- **Admin Setup Guide:** `/ADMIN_SETUP_GUIDE.md`
- **Supabase Setup:** `/SUPABASE_SETUP_COMPLETE.md`
- **Company Config:** `/src/config/company.ts`

---

## 🔧 Maintenance Notes

### Token Expiration

- Access tokens expire after 1 hour
- Users must re-authenticate to get new token
- Frontend should handle 401 errors and redirect to sign-in

### Security Best Practices

✅ **Anon key** is safe to expose (public)  
❌ **Service role key** must NEVER be in frontend  
✅ **Access tokens** stored in localStorage (not sessionStorage)  
✅ **Admin emails** validated server-side only  

---

**System Configured and Tested:** January 1, 2026  
**Configuration By:** AI Assistant with user testing validation