# 📮 Postman API Testing Guide - KEPEZ Limo Service

## 🔑 API Credentials

### Base Configuration
```
Base URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1
Public Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o
```

---

## 🚨 IMPORTANT: Get Your Access Token First

Before you can fetch orders, you need to **sign in** to get an access token.

### Step 1: Sign In to Get Access Token

**Endpoint:** `POST /make-server-7d8b8d5c/auth/signin`

**Request:**
```
Method: POST
URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/auth/signin

Headers:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o
Content-Type: application/json

Body (raw JSON):
{
  "email": "info@kepez-limo.com",
  "password": "YOUR_PASSWORD_HERE"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Sign in successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "...",
  "userId": "abc123...",
  "email": "info@kepez-limo.com",
  "isAdmin": true
}
```

**⭐ Copy the `accessToken` from the response - you'll need it for admin endpoints!**

---

## 📋 Admin Endpoint: Fetch All Orders/Bookings

### Step 2: Get All Bookings (Admin Only)

**Endpoint:** `GET /make-server-7d8b8d5c/bookings`

**Request:**
```
Method: GET
URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/bookings

Headers:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o
X-User-Token: Bearer YOUR_ACCESS_TOKEN_FROM_STEP_1
```

**⚠️ IMPORTANT:** You need TWO headers:
- `Authorization`: The public anon key (to invoke the edge function)
- `X-User-Token`: Your user access token from sign-in (for authentication)

**Response (Success):**
```json
{
  "success": true,
  "count": 5,
  "bookings": [
    {
      "id": "booking_1735123456789",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "(555) 123-4567",
      "pickupLocation": "Washington, DC",
      "dropoffLocation": "Baltimore, MD",
      "pickupDate": "2025-01-15",
      "pickupTime": "10:00 AM",
      "vehicleType": "Mercedes S-Class",
      "service": "Point to Point",
      "passengers": 2,
      "stops": ["Stop 1", "Stop 2"],
      "specialRequests": "Child seat needed",
      "status": "pending",
      "createdAt": "2024-12-31T12:00:00.000Z",
      "updatedAt": "2024-12-31T12:00:00.000Z"
    }
    // ... more bookings
  ]
}
```

**Response (Error - No Token):**
```json
{
  "code": 401,
  "message": "No authorization header",
  "error": "No authorization header",
  "details": "Please ensure ADMIN_NOTIFICATION_EMAILS environment variable is set and your email is included.",
  "configured_admins": 1,
  "admin_emails_preview": "1 configured"
}
```

**Response (Error - Invalid Token):**
```json
{
  "code": 401,
  "message": "Invalid or expired token",
  "error": "Invalid or expired token",
  "details": "Please ensure ADMIN_NOTIFICATION_EMAILS environment variable is set and your email is included.",
  "configured_admins": 1,
  "admin_emails_preview": "1 configured"
}
```

**Response (Error - Not Admin):**
```json
{
  "code": 403,
  "message": "Unauthorized - user@example.com is not in the admin list. Configured admins: 1",
  "error": "Unauthorized - user@example.com is not in the admin list. Configured admins: 1",
  "details": "Please ensure ADMIN_NOTIFICATION_EMAILS environment variable is set and your email is included.",
  "configured_admins": 1,
  "admin_emails_preview": "1 configured"
}
```

---

## 📱 Complete Postman Setup Instructions

### Option A: Manual Setup

1. **Open Postman**
2. **Create New Request** → Name it "Get All Bookings"
3. **Set Method:** GET
4. **Set URL:** `https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/bookings`
5. **Add Header:**
   - Key: `Authorization`
   - Value: `Bearer YOUR_ACCESS_TOKEN` (from sign-in step)
6. **Click Send**

### Option B: Collection Setup (Recommended)

Create a Postman Collection with environment variables:

**1. Create Environment:**
- Name: `KEPEZ Limo - Production`
- Variables:
  - `base_url` = `https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1`
  - `anon_key` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o`
  - `access_token` = (leave empty, will be set after sign-in)

**2. Create Request #1: Sign In**
- Method: POST
- URL: `{{base_url}}/make-server-7d8b8d5c/auth/signin`
- Headers:
  - `Authorization`: `Bearer {{anon_key}}`
  - `Content-Type`: `application/json`
- Body (raw JSON):
```json
{
  "email": "info@kepez-limo.com",
  "password": "YOUR_PASSWORD"
}
```
- **Tests Tab** (auto-save token):
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("access_token", response.accessToken);
    console.log("✅ Access token saved:", response.accessToken);
}
```

**3. Create Request #2: Get All Bookings**
- Method: GET
- URL: `{{base_url}}/make-server-7d8b8d5c/bookings`
- Headers:
  - `Authorization`: `Bearer {{anon_key}}`
  - `X-User-Token`: `Bearer {{access_token}}`

**4. Workflow:**
1. Run "Sign In" request first
2. Access token is automatically saved
3. Run "Get All Bookings" request
4. Done! 🎉

---

## 🧪 Additional Admin Endpoints

### Get Specific Booking by ID

```
Method: GET
URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/bookings/{BOOKING_ID}
Headers:
  Authorization: Bearer {PUBLIC_ANON_KEY}
```

Note: This endpoint doesn't require admin authentication (public endpoint).

### Update Booking Status (Admin Only)

```
Method: PUT
URL: https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/bookings/{BOOKING_ID}/status
Headers:
  Authorization: Bearer {ANON_KEY}
  X-User-Token: Bearer {ACCESS_TOKEN}
  Content-Type: application/json
Body:
{
  "status": "confirmed"
}
```

Valid status values: `pending`, `confirmed`, `completed`, `cancelled`

---

## ⚠️ Common Issues & Solutions

### Issue 1: "No authorization header"
**Solution:** Make sure you added the Authorization header with "Bearer " prefix.

### Issue 2: "Invalid or expired token"
**Solution:** Sign in again to get a fresh access token. Tokens expire after some time.

### Issue 3: "Unauthorized - email is not in admin list"
**Solution:** 
1. Go to Supabase Dashboard
2. Navigate to: Edge Functions → Secrets
3. Ensure `ADMIN_NOTIFICATION_EMAILS` is set to: `info@kepez-limo.com`
4. Restart the Edge Function if needed

### Issue 4: 401 "Invalid JWT" error
**Solution:** 
1. Make sure you're using TWO headers for admin endpoints:
   - `Authorization: Bearer {ANON_KEY}` - The public anon key
   - `X-User-Token: Bearer {ACCESS_TOKEN}` - Your user token from sign-in
2. The anon key is required to invoke the edge function
3. The user token is required for authentication

### Issue 5: 401 error even with correct credentials
**Solution:** Clear your browser's localStorage and sign in again to get a fresh token.

---

## 🎯 Quick Test Flow

```
1. POST /signin → Get access token
2. Copy accessToken from response
3. GET /bookings with "Bearer {accessToken}"
4. View all bookings! ✅
```

---

## 📊 Sample cURL Commands

### Sign In:
```bash
curl -X POST https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/auth/signin \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o" \
  -H "Content-Type: application/json" \
  -d '{"email":"info@kepez-limo.com","password":"YOUR_PASSWORD"}'
```

### Get Bookings:
```bash
curl -X GET https://hntpmrmejwnhyyktxvas.supabase.co/functions/v1/make-server-7d8b8d5c/bookings \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhudHBtcm1landuaHl5a3R4dmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTA4NDQsImV4cCI6MjA4MjI2Njg0NH0.632Z5EbilqnZ0vAwZyuLEmC_jJxb6HEpR6ZCHzwFz_o" \
  -H "X-User-Token: Bearer YOUR_ACCESS_TOKEN_HERE"
```

---

## 📝 Notes

- **Access tokens expire** - you'll need to sign in again periodically
- **Public Anon Key** is for unauthenticated endpoints only
- **Access Token** is required for admin endpoints like `/bookings`
- Make sure `ADMIN_NOTIFICATION_EMAILS=info@kepez-limo.com` is set in Supabase Edge Functions → Secrets
- All dates/times are in ISO 8601 format
- Bookings are sorted by creation date (newest first)

---

## 🎉 Success!

You now have everything you need to test your API with Postman! Happy testing! 🚀