# ⚡ Quick Admin Setup - 2 Minutes

## 🎯 Make Yourself an Admin (Super Simple)

### **Option 1: Use the Default Admin Email**

**Email:** `admin@kepez-limo.com`

1. Go to your website
2. Click "Book Now" or wherever the sign-in is
3. Sign up with: `admin@kepez-limo.com`
4. Create any password (min 6 characters)
5. Verify your email with the code sent
6. Sign in
7. ✅ **You'll see the 🛡️ Admin Dashboard button!**

---

### **Option 2: Add Your Own Email**

**Step 1:** Edit this file:
```
/supabase/functions/server/index.tsx
```

**Step 2:** Find line ~35 (search for "ADMIN_EMAILS"):
```typescript
const ADMIN_EMAILS = [
  'admin@kepez-limo.com',
  'YOUR_EMAIL@gmail.com',  // ← ADD YOUR EMAIL HERE
];
```

**Step 3:** Save the file

**Step 4:** Sign up on your website with that exact email

**Step 5:** ✅ Done! You're now an admin!

---

## 🔍 How to Tell If You're an Admin:

### **When you're signed in as admin:**
- ✅ See **🛡️ Admin Dashboard** button (bottom-left corner)
- ✅ Can click it to view all bookings
- ✅ Can manage customer reservations

### **When you're NOT admin:**
- ❌ No admin button visible
- ❌ Website works normally as a customer

---

## 📝 What You Can Do as Admin:

1. **View All Bookings**
   - Customer names, emails, phones
   - Pickup/drop-off locations
   - All intermediate stops
   - Special requests

2. **Manage Bookings**
   - Click "Edit" on any booking
   - Add price quote
   - Add chauffeur details
   - Add payment instructions
   - Confirm and send email to customer

3. **Track Status**
   - Pending (needs quote)
   - Confirmed (customer approved)
   - Completed (trip finished)
   - Cancelled (booking cancelled)

---

## 🚨 Security Reminder:

**The admin button is INVISIBLE to:**
- ❌ Visitors not logged in
- ❌ Users without admin emails
- ❌ Anyone trying to hack the endpoint

**Only visible to:**
- ✅ Users signed in with emails in `ADMIN_EMAILS` list

---

## ✅ Test It Right Now:

1. Open your website
2. Sign up with `admin@kepez-limo.com`
3. Verify email
4. Sign in
5. Look bottom-left for **🛡️ Admin Dashboard**
6. Click it!

That's it! 🎉
