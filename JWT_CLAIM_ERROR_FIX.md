# 🔧 JWT Claim Error Fix - January 1, 2026

## Problem

Getting **"invalid claim: missing sub claim"** error when trying to save booking details in the admin dashboard.

### Error Message:
```
Error saving booking: Error: invalid claim: missing sub claim
```

---

## Root Cause

Two backend endpoints were **NOT using the dual-header authentication pattern**:

1. `PUT /bookings/:id` - Update booking details
2. `POST /bookings/:id/send-confirmation` - Send confirmation email

These endpoints were reading the `Authorization` header directly, which contains the **anon key**, not the user's access token. When they tried to validate the anon key as a user JWT token, Supabase Auth failed because:

- The anon key is NOT a user JWT token
- It doesn't have a `sub` (subject) claim with a user ID
- It's meant for function invocation, not user authentication

---

## The Issue Explained

### What's a JWT "sub" claim?

JWT tokens have claims (data fields). The `sub` (subject) claim contains the user ID:

```json
{
  "sub": "user-id-here",
  "email": "info@kepez-limo.com",
  "role": "authenticated",
  ...
}
```

### What happened?

**Before Fix:**
```typescript
// ❌ WRONG - Reads Authorization header (contains anon key)
const authCheck = await checkAdminAuth(
  c.req.header("Authorization"),  // This is "Bearer {ANON_KEY}"
);
```

When `checkAdminAuth` tried to validate the anon key as a user token:
```
Supabase Auth: "This token has no 'sub' claim. It's not a user token!"
→ Error: invalid claim: missing sub claim
```

**After Fix:**
```typescript
// ✅ CORRECT - Uses dual-header pattern
const userToken = getUserTokenFromHeaders(c);  // Reads X-User-Token
const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");

const authCheck = await checkAdminAuth(authHeader);  // Now validates user token
```

Now `checkAdminAuth` receives the actual user token with the `sub` claim, and validation succeeds!

---

## Fix Applied

### 1. **Updated `PUT /bookings/:id` endpoint** ✅

**File:** `/supabase/functions/server/index.tsx` (Line ~1187)

**Before:**
```typescript
const authCheck = await checkAdminAuth(
  c.req.header("Authorization"),  // ❌ Anon key
);
```

**After:**
```typescript
const userToken = getUserTokenFromHeaders(c);  // ✅ Gets from X-User-Token
const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
const authCheck = await checkAdminAuth(authHeader);
```

---

### 2. **Updated `POST /bookings/:id/send-confirmation` endpoint** ✅

**File:** `/supabase/functions/server/index.tsx` (Line ~1278)

**Before:**
```typescript
const authCheck = await checkAdminAuth(
  c.req.header("Authorization"),  // ❌ Anon key
);
```

**After:**
```typescript
const userToken = getUserTokenFromHeaders(c);  // ✅ Gets from X-User-Token
const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
const authCheck = await checkAdminAuth(authHeader);
```

---

## How `getUserTokenFromHeaders` Works

This helper function implements the dual-header pattern:

```typescript
function getUserTokenFromHeaders(c: any): string | undefined {
  // 1. First try X-User-Token header (preferred)
  const xUserToken = c.req.header("X-User-Token");
  if (xUserToken) {
    return xUserToken.replace("Bearer ", "").trim();
  }
  
  // 2. Fall back to Authorization header
  const authHeader = c.req.header("Authorization");
  if (authHeader) {
    const token = authHeader.split(" ")[1];
    // Only use if it's NOT the anon key
    if (token && token !== supabaseAnonKey) {
      return token;
    }
  }
  
  return undefined;
}
```

**Priority:**
1. ✅ X-User-Token (user's access token) - PREFERRED
2. ✅ Authorization (only if it's not the anon key)
3. ❌ undefined (no valid user token found)

---

## What Now Works

### ✅ **Save Booking Details**
1. Open admin dashboard
2. Click on a booking
3. Edit price, chauffeur info, notes
4. Click "Save Details Only"
5. ✅ Should save successfully!

### ✅ **Send Confirmation Email**
1. Open admin dashboard
2. Click on a booking
3. Click "Confirm & Send Email"
4. ✅ Email should send successfully!

---

## All Admin Endpoints Now Using Dual Headers

### ✅ **Correctly Configured:**
1. `GET /bookings` - Get all bookings
2. `PUT /bookings/:id/status` - Update booking status
3. `PUT /bookings/:id` - **FIXED** Update booking details
4. `POST /bookings/:id/send-confirmation` - **FIXED** Send confirmation
5. `DELETE /bookings/:id` - Delete booking

All five admin endpoints now properly extract the user token from `X-User-Token` header!

---

## Testing the Fix

### 1. **Test Save Booking Details:**

```javascript
// Frontend sends:
headers: {
  'Authorization': `Bearer ${publicAnonKey}`,      // For function invocation
  'X-User-Token': `Bearer ${accessToken}`,        // For user auth
  'Content-Type': 'application/json',
}

// Backend receives and processes:
const userToken = getUserTokenFromHeaders(c);  // ✅ Extracts from X-User-Token
const authCheck = await checkAdminAuth(`Bearer ${userToken}`);  // ✅ Validates user token
// Result: Authentication succeeds! ✅
```

### 2. **Test Send Confirmation:**

Same flow as above - dual headers → extract user token → validate → success!

---

## Important Notes

### 🔑 **Two Types of Tokens:**

| Token Type | Purpose | Location |
|------------|---------|----------|
| **Anon Key** | Invoke Supabase Edge Function | `Authorization` header |
| **Access Token** | Authenticate user | `X-User-Token` header |

### ⚠️ **Never Mix Them Up:**

```typescript
// ❌ WRONG - Anon key can't authenticate users
await checkAdminAuth(`Bearer ${publicAnonKey}`);
// Error: invalid claim: missing sub claim

// ✅ CORRECT - Access token authenticates users
await checkAdminAuth(`Bearer ${accessToken}`);
// Success: User authenticated!
```

---

## Backend Redeploy Required

⚠️ **The fix requires backend redeploy to take effect** ⚠️

Until the backend is redeployed with these changes:
- The old code (reading Authorization header directly) will still run
- The error will persist

After redeploy:
- New code (using getUserTokenFromHeaders) will run
- Error will be fixed

---

## Verification Steps

After backend redeploys, test the fix:

1. **Sign in** as admin (info@kepez-limo.com)
2. **Open Admin Dashboard**
3. **Click any booking** to open details
4. **Edit the price** (e.g., change to $250)
5. **Click "Save Details Only"**
6. **Look for:**
   ```
   ✅ Booking details saved successfully!
   ```

If you see that message → **Fix is working!** 🎉

---

## Files Changed

### Backend:
1. ✅ `/supabase/functions/server/index.tsx`
   - Fixed `PUT /bookings/:id` endpoint
   - Fixed `POST /bookings/:id/send-confirmation` endpoint
   - Both now use `getUserTokenFromHeaders(c)` helper

### No Frontend Changes:
- Frontend was already sending dual headers correctly
- Only backend needed fixing

### Documentation:
1. ✅ `/JWT_CLAIM_ERROR_FIX.md` (this file)
2. ✅ Updated `/API_AUTHENTICATION_SYSTEM.md`

---

## Summary

**Problem:** Backend endpoints reading anon key instead of user token  
**Error:** "invalid claim: missing sub claim"  
**Cause:** Anon key has no `sub` claim (it's not a user token)  
**Solution:** Use `getUserTokenFromHeaders()` to extract user token from `X-User-Token` header  
**Status:** ✅ Fixed (requires backend redeploy)  

---

## Quick Reference: The Pattern

**Every admin endpoint should use this pattern:**

```typescript
// ✅ CORRECT PATTERN (use this!)
const userToken = getUserTokenFromHeaders(c);
const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
const authCheck = await checkAdminAuth(authHeader);

// ❌ WRONG PATTERN (don't use!)
const authCheck = await checkAdminAuth(c.req.header("Authorization"));
```

---

**Fixed:** January 1, 2026  
**By:** AI Assistant  
**Requires:** Backend redeploy to take effect  
**Verified:** Dual-header pattern now consistent across all admin endpoints
