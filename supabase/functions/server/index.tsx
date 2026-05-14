import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

// ==========================================
// SUPABASE CLIENT
// ==========================================

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get(
  "SUPABASE_SERVICE_ROLE_KEY",
)!;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey,
);
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ==========================================
// EMAIL CONFIGURATION
// ==========================================

// 🔧 EMAIL NOTIFICATIONS - Always enabled
const NOTIFICATIONS_ENABLED = true;

// Resend Email API Configuration
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const RESEND_API_URL = "https://api.resend.com/emails";

// Company contact details (from environment variables - REQUIRED)
const COMPANY_EMAIL_RAW = Deno.env.get("COMPANY_EMAIL");
const COMPANY_NAME = Deno.env.get("COMPANY_NAME");
const COMPANY_PHONE = Deno.env.get("COMPANY_PHONE") || "(555) 555-0100"; // Optional with fallback

// 🔧 AUTO-FIX: If COMPANY_EMAIL uses Gmail or other unverified domain, replace with verified domain
let COMPANY_EMAIL = COMPANY_EMAIL_RAW;
if (COMPANY_EMAIL && (
  COMPANY_EMAIL.includes('@gmail.com') || 
  COMPANY_EMAIL.includes('@yahoo.com') || 
  COMPANY_EMAIL.includes('@hotmail.com') ||
  COMPANY_EMAIL.includes('@outlook.com')
)) {
  COMPANY_EMAIL = "noreply@kepez-limo.com";
}

// Validate required environment variables
if (!COMPANY_EMAIL) {
  throw new Error("Missing required environment variable: COMPANY_EMAIL");
}
if (!COMPANY_NAME) {
  throw new Error("Missing required environment variable: COMPANY_NAME");
}

// Log if using default phone number
if (!Deno.env.get("COMPANY_PHONE")) {
}

// ==========================================
// ADMIN CONFIGURATION
// ==========================================

// 🔐 ADMIN EMAILS - Read from environment variable
// Format: Comma-separated list of admin emails (no spaces after commas)
// Example: "admin@company.com,manager@company.com,owner@company.com"
const ADMIN_EMAILS_STRING = Deno.env.get("ADMIN_NOTIFICATION_EMAILS") || "";
const ADMIN_EMAILS = ADMIN_EMAILS_STRING
  .split(",")
  .map((email) => email.trim())
  .filter((email) => email.length > 0);

// Log admin configuration on startup (for debugging)

// Helper function to check if an email is an admin
function isAdminEmail(email: string): boolean {
  if (ADMIN_EMAILS.length === 0) {
    return false;
  }
  return ADMIN_EMAILS.some(
    (adminEmail) =>
      adminEmail.toLowerCase() === email.toLowerCase(),
  );
}

// Helper function to check if user is admin based on access token
async function checkAdminAuth(
  authHeader: string | undefined,
): Promise<{
  isAdmin: boolean;
  userId?: string;
  error?: string;
}> {
  if (!authHeader) {
    return { isAdmin: false, error: "No authorization header" };
  }

  const accessToken = authHeader.split(" ")[1];
  if (!accessToken) {
    return { isAdmin: false, error: "No access token" };
  }

  try {
    
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(accessToken);

    if (error || !user) {
      return { 
        isAdmin: false, 
        error: error?.message || "Invalid or expired token",
        invalidToken: true 
      };
    }


    const isAdmin =
      user.user_metadata?.role === "admin" ||
      isAdminEmail(user.email || "");

    if (!isAdmin) {
    } else {
    }

    return {
      isAdmin,
      userId: user.id,
      error: isAdmin
        ? undefined
        : `Unauthorized - ${user.email} is not in the admin list. Configured admins: ${ADMIN_EMAILS.length}`,
    };
  } catch (error) {
    return { 
      isAdmin: false, 
      error: `Authentication failed: ${error.message}`,
      invalidToken: true 
    };
  }
}

// Helper function to extract user token from headers
// Supports both Authorization header and X-User-Token header
function getUserTokenFromHeaders(c: any): string | undefined {
  // First try X-User-Token header (for cases where Authorization has anon key)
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

// ==========================================
// EMAIL NOTIFICATION FUNCTION
// ==========================================

async function sendBookingEmail(
  booking: any,
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !NOTIFICATIONS_ENABLED) {
      "⚠️ RESEND_API_KEY not configured or notifications disabled - skipping email",
    );
    return {
      success: false,
      error:
        "Email API key not configured or notifications disabled",
    };
  }

  try {
    // Build stops HTML if they exist
    let stopsHTML = "";
    if (booking.stops && booking.stops.length > 0) {
      stopsHTML = booking.stops
        .map(
          (stop: string, index: number) => `
        <div class="detail-row">
          <span class="detail-label">Stop ${index + 1}:</span> ${stop}
        </div>
      `,
        )
        .join("");
    }

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F4C3A; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .booking-details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #0F4C3A; }
            .route-header { color: #0F4C3A; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
            .status-badge { background-color: #FFA500; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; font-size: 14px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .highlight-box { background-color: #FFF3CD; border-left: 4px solid #FFA500; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 ${COMPANY_NAME}</h1>
              <p>Quote Request Received</p>
            </div>
            
            <div class="content">
              <p>Dear ${booking.firstName} ${booking.lastName},</p>
              
              <p>Thank you for choosing ${COMPANY_NAME}! We have received your quote request and our team is reviewing it now.</p>
              
              <div class="highlight-box">
                <strong>⏱️ What's Next?</strong><br>
                Our team will review your request and send you a detailed quote with pricing within <strong>15-20 minutes</strong> during business hours (9 AM - 8 PM EST). Once you approve the quote, we'll send you a booking confirmation.
              </div>

              <div class="highlight-box" style="background-color: #E8F5E9; border-left: 4px solid #4CAF50;">
                <strong>💳 Payment Authorization</strong><br>
                We've securely authorized your payment method with Stripe. <strong>No charge will be made until you review and approve the final quote.</strong> Your card will only be charged after quote approval and before your scheduled service.
              </div>

              <div class="booking-details">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                  <h2 style="color: #0F4C3A; margin: 0;">Your Request Details</h2>
                  <span class="status-badge">PENDING REVIEW</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Request ID:</span> ${booking.id}
                </div>
                
                <p class="route-header">📍 Your Route:</p>
                <div class="detail-row">
                  <span class="detail-label">Pickup:</span> ${booking.pickupLocation}
                </div>
                ${stopsHTML}
                <div class="detail-row">
                  <span class="detail-label">Drop-off:</span> ${booking.dropoffLocation}
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Date & Time:</span> ${booking.pickupDate} ${booking.pickupTime}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Vehicle Type:</span> ${booking.vehicleType}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Service Type:</span> ${booking.service}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Passengers:</span> ${booking.passengers}
                </div>
                ${
                  booking.specialRequests &&
                  booking.specialRequests !== "None"
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Special Requests:</span> ${booking.specialRequests}
                </div>
                `
                    : ""
                }
              </div>

              <p><strong>Need to make changes?</strong> Just reply to this email or call us at ${COMPANY_PHONE}.</p>

              <p>We look forward to providing you with exceptional service!</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The ${COMPANY_NAME} Team</strong></p>
            </div>
            
            <div class="footer">
              <p>${COMPANY_NAME} | Premium Chauffeur Service</p>
              <p>DMV Area | ${COMPANY_PHONE} | ${COMPANY_EMAIL}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
        to: [booking.email],
        subject: `Quote Request Received - ${COMPANY_NAME} (ID: ${booking.id})`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || "Failed to send email",
      };
    }

    const result = await response.json();
      "✅ Quote request email sent successfully:",
      result,
    );
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Helper function to generate 6-digit verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send cancellation email when booking is deleted
async function sendCancellationEmail(
  booking: any,
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !NOTIFICATIONS_ENABLED) {
      "⚠️ RESEND_API_KEY not configured or notifications disabled - skipping cancellation email",
    );
    return {
      success: false,
      error: "Email API key not configured or notifications disabled",
    };
  }

  try {
    // Build stops HTML if they exist
    let stopsHTML = "";
    if (booking.stops && booking.stops.length > 0) {
      stopsHTML = booking.stops
        .map(
          (stop: string, index: number) => `
        <div class="detail-row">
          <span class="detail-label">Stop ${index + 1}:</span> ${stop}
        </div>
      `,
        )
        .join("");
    }

    const customerName = booking.firstName 
      ? `${booking.firstName} ${booking.lastName || ''}`.trim()
      : booking.userName || 'Valued Customer';

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #DC2626; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .booking-details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #0F4C3A; }
            .route-header { color: #0F4C3A; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
            .status-badge { background-color: #DC2626; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; font-size: 14px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .alert-box { background-color: #FEE2E2; border-left: 4px solid #DC2626; padding: 15px; margin: 20px 0; }
            .info-box { background-color: #DBEAFE; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 ${COMPANY_NAME}</h1>
              <p>Booking Cancellation Notice</p>
            </div>
            
            <div class="content">
              <p>Dear ${customerName},</p>
              
              <div class="alert-box">
                <strong>⚠️ Your Booking Has Been Cancelled</strong><br>
                This is to inform you that your booking with ${COMPANY_NAME} has been cancelled by our administrative team.
              </div>

              <div class="booking-details">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                  <h2 style="color: #0F4C3A; margin: 0;">Cancelled Booking Details</h2>
                  <span class="status-badge">CANCELLED</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Booking ID:</span> ${booking.id}
                </div>
                
                <p class="route-header">📍 Route:</p>
                <div class="detail-row">
                  <span class="detail-label">Pickup:</span> ${booking.pickupLocation || booking.pickup}
                </div>
                ${stopsHTML}
                <div class="detail-row">
                  <span class="detail-label">Drop-off:</span> ${booking.dropoffLocation || booking.dropoff}
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Scheduled Date & Time:</span> ${booking.pickupDate} ${booking.pickupTime || ''}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Vehicle Type:</span> ${booking.vehicleType}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Service Type:</span> ${booking.service || booking.serviceType || 'N/A'}
                </div>
                ${booking.estimatedPrice ? `
                <div class="detail-row">
                  <span class="detail-label">Amount:</span> $${booking.estimatedPrice}
                </div>
                ` : ''}
              </div>

              <div class="info-box">
                <strong>💳 Refund Information</strong><br>
                If you made a payment, any charges will be refunded to your original payment method within 5-7 business days. If you have any questions about your refund status, please contact us.
              </div>

              <p><strong>Questions or concerns?</strong> Please don't hesitate to reach out:</p>
              <ul>
                <li>📧 Email: ${COMPANY_EMAIL}</li>
                <li>📞 Phone: ${COMPANY_PHONE}</li>
              </ul>

              <p>If you'd like to make a new reservation, we'd be happy to assist you. Simply visit our website or give us a call.</p>
              
              <p style="margin-top: 30px;">We apologize for any inconvenience this may cause.</p>
              <p>Best regards,<br><strong>The ${COMPANY_NAME} Team</strong></p>
            </div>
            
            <div class="footer">
              <p>${COMPANY_NAME} | Premium Chauffeur Service</p>
              <p>DMV Area | ${COMPANY_PHONE} | ${COMPANY_EMAIL}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const customerEmail = booking.email || booking.userEmail;
    
    if (!customerEmail) {
      return {
        success: false,
        error: "No customer email found",
      };
    }

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
        to: [customerEmail],
        subject: `Booking Cancellation - ${COMPANY_NAME} (ID: ${booking.id})`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || "Failed to send cancellation email",
      };
    }

    const result = await response.json();
      "✅ Cancellation email sent successfully:",
      result,
    );
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Send update notification email when booking details are changed
async function sendBookingUpdateEmail(
  booking: any,
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !NOTIFICATIONS_ENABLED) {
      "⚠️ RESEND_API_KEY not configured or notifications disabled - skipping update email",
    );
    return {
      success: false,
      error: "Email API key not configured or notifications disabled",
    };
  }

  try {
    // Build stops HTML if they exist
    let stopsHTML = "";
    if (booking.stops && booking.stops.length > 0) {
      stopsHTML = booking.stops
        .map(
          (stop: string, index: number) => `
        <div class="detail-row">
          <span class="detail-label">Stop ${index + 1}:</span> ${stop}
        </div>
      `,
        )
        .join("");
    }

    const customerName = booking.firstName 
      ? `${booking.firstName} ${booking.lastName || ''}`.trim()
      : booking.userName || 'Valued Customer';

    // Status badge color based on status
    let statusBadgeColor = '#FFA500'; // Default orange for pending
    if (booking.status === 'confirmed') statusBadgeColor = '#4CAF50'; // Green
    if (booking.status === 'cancelled') statusBadgeColor = '#DC2626'; // Red
    if (booking.status === 'completed') statusBadgeColor = '#3B82F6'; // Blue

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F4C3A; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .booking-details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #0F4C3A; }
            .route-header { color: #0F4C3A; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
            .status-badge { background-color: ${statusBadgeColor}; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; font-size: 14px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .info-box { background-color: #E3F2FD; border-left: 4px solid #2196F3; padding: 15px; margin: 20px 0; }
            .highlight-box { background-color: #FFF3CD; border-left: 4px solid #FFA500; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 ${COMPANY_NAME}</h1>
              <p>Booking Updated</p>
            </div>
            
            <div class="content">
              <p>Dear ${customerName},</p>
              
              <div class="info-box">
                <strong>📝 Your Booking Has Been Updated</strong><br>
                We wanted to let you know that your booking with ${COMPANY_NAME} has been updated. Please review the updated details below.
              </div>

              <div class="booking-details">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                  <h2 style="color: #0F4C3A; margin: 0;">Updated Booking Details</h2>
                  <span class="status-badge">${booking.status ? booking.status.toUpperCase() : 'PENDING'}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Booking ID:</span> ${booking.id}
                </div>
                
                <p class="route-header">📍 Route:</p>
                <div class="detail-row">
                  <span class="detail-label">Pickup:</span> ${booking.pickupLocation || booking.pickup}
                </div>
                ${stopsHTML}
                <div class="detail-row">
                  <span class="detail-label">Drop-off:</span> ${booking.dropoffLocation || booking.dropoff}
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Date & Time:</span> ${booking.pickupDate} ${booking.pickupTime || ''}
                </div>
                ${booking.returnDate ? `
                <div class="detail-row">
                  <span class="detail-label">Return Date & Time:</span> ${booking.returnDate} ${booking.returnTime || ''}
                </div>
                ` : ''}
                <div class="detail-row">
                  <span class="detail-label">Vehicle Type:</span> ${booking.vehicleType}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Service Type:</span> ${booking.service || booking.serviceType || 'N/A'}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Passengers:</span> ${booking.passengers || 1}
                </div>
                ${booking.flightNumber ? `
                <div class="detail-row">
                  <span class="detail-label">Flight Number:</span> ${booking.flightNumber}
                </div>
                ` : ''}
                ${booking.specialRequests && booking.specialRequests !== 'None' ? `
                <div class="detail-row">
                  <span class="detail-label">Special Requests:</span> ${booking.specialRequests}
                </div>
                ` : ''}
                ${booking.estimatedPrice ? `
                <div class="detail-row">
                  <span class="detail-label">Estimated Price:</span> $${booking.estimatedPrice}
                </div>
                ` : ''}
                <div class="detail-row">
                  <span class="detail-label">Last Updated:</span> ${new Date(booking.updatedAt || Date.now()).toLocaleString('en-US', { 
                    dateStyle: 'medium', 
                    timeStyle: 'short' 
                  })}
                </div>
              </div>

              <div class="highlight-box">
                <strong>💡 Important Note</strong><br>
                If you didn't request these changes or if any information looks incorrect, please contact us immediately.
              </div>

              <p><strong>Questions or need to make changes?</strong> We're here to help:</p>
              <ul>
                <li>📧 Email: ${COMPANY_EMAIL}</li>
                <li>📞 Phone: ${COMPANY_PHONE}</li>
              </ul>

              <p>We look forward to providing you with exceptional service!</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The ${COMPANY_NAME} Team</strong></p>
            </div>
            
            <div class="footer">
              <p>${COMPANY_NAME} | Premium Chauffeur Service</p>
              <p>DMV Area | ${COMPANY_PHONE} | ${COMPANY_EMAIL}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const customerEmail = booking.email || booking.userEmail;
    
    if (!customerEmail) {
      return {
        success: false,
        error: "No customer email found",
      };
    }

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
        to: [customerEmail],
        subject: `Booking Updated - ${COMPANY_NAME} (ID: ${booking.id})`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || "Failed to send update email",
      };
    }

    const result = await response.json();
      "✅ Update email sent successfully:",
      result,
    );
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Helper function to send verification code email
async function sendVerificationCodeEmail(
  email: string,
  name: string,
  code: string,
): Promise<{ success: boolean; error?: string }> {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  if (!resendApiKey) {
    return {
      success: false,
      error: "Email service not configured",
    };
  }

  try {
    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
          to: email,
          subject: `Verify Your Email - ${COMPANY_NAME}`,
          html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #0F4C3A; padding: 40px 20px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">${COMPANY_NAME}</h1>
              <p style="margin: 10px 0 0 0; color: #F9F7F4; font-size: 14px; opacity: 0.9;">Premium Transportation Service</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1a1a1a; font-size: 24px; font-weight: 600;">Verify Your Email</h2>
              <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                Hello ${name},
              </p>
              <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                Thank you for creating an account with ${COMPANY_NAME}. Please use the verification code below to complete your registration:
              </p>
              
              <!-- Verification Code -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 30px 0;">
                    <div style="background-color: #F9F7F4; border: 2px solid #0F4C3A; border-radius: 8px; padding: 20px 40px; display: inline-block;">
                      <p style="margin: 0; color: #666666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Verification Code</p>
                      <p style="margin: 10px 0 0 0; color: #0F4C3A; font-size: 36px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', monospace;">${code}</p>
                    </div>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 30px 0 20px 0; color: #666666; font-size: 14px; line-height: 1.5;">
                This code will expire in <strong>15 minutes</strong>.
              </p>
              
              <p style="margin: 0 0 10px 0; color: #666666; font-size: 14px; line-height: 1.5;">
                If you didn't create an account with ${COMPANY_NAME}, you can safely ignore this email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9f9f9; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px 0; color: #999999; font-size: 12px;">
                © ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.
              </p>
              <p style="margin: 0; color: #999999; font-size: 12px;">
                Premium Transportation in the DMV Area
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || "Failed to send email",
      };
    }

      "✅ Verification email sent successfully to:",
      email,
    );
    return { success: true };
  } catch (error) {
      "❌ Error sending verification email:",
      error,
    );
    return { success: false, error: "Failed to send email" };
  }
}

// Helper function to send password reset code email
async function sendPasswordResetCodeEmail(
  email: string,
  name: string,
  code: string,
): Promise<{ success: boolean; error?: string }> {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  if (!resendApiKey) {
    return {
      success: false,
      error: "Email service not configured",
    };
  }

  try {
    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
          to: email,
          subject: `Reset Your Password - ${COMPANY_NAME}`,
          html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #0F4C3A; padding: 40px 20px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">${COMPANY_NAME}</h1>
              <p style="margin: 10px 0 0 0; color: #F9F7F4; font-size: 14px; opacity: 0.9;">Premium Transportation Service</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1a1a1a; font-size: 24px; font-weight: 600;">Reset Your Password</h2>
              <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                Hello ${name},
              </p>
              <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                We received a request to reset your password. Please use the verification code below to proceed:
              </p>
              
              <!-- Verification Code -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 30px 0;">
                    <div style="background-color: #F9F7F4; border: 2px solid #0F4C3A; border-radius: 8px; padding: 20px 40px; display: inline-block;">
                      <p style="margin: 0; color: #666666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Reset Code</p>
                      <p style="margin: 10px 0 0 0; color: #0F4C3A; font-size: 36px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', monospace;">${code}</p>
                    </div>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 30px 0 20px 0; color: #666666; font-size: 14px; line-height: 1.5;">
                This code will expire in <strong>15 minutes</strong>.
              </p>
              
              <p style="margin: 0 0 10px 0; color: #666666; font-size: 14px; line-height: 1.5;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9f9f9; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px 0; color: #999999; font-size: 12px;">
                © ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.
              </p>
              <p style="margin: 0; color: #999999; font-size: 12px;">
                Premium Transportation in the DMV Area
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || "Failed to send email",
      };
    }

      "✅ Password reset email sent successfully to:",
      email,
    );
    return { success: true };
  } catch (error) {
      "❌ Error sending password reset email:",
      error,
    );
    return { success: false, error: "Failed to send email" };
  }
}

// Helper function to send booking confirmation email (when admin confirms)
async function sendReviewRequestEmail(
  booking: any,
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !NOTIFICATIONS_ENABLED) {
      "⚠️ RESEND_API_KEY not configured or notifications disabled - skipping email",
    );
    return {
      success: false,
      error: "Email API key not configured or notifications disabled",
    };
  }

  try {
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F4C3A; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .highlight-box { background-color: #FFF3CD; border-left: 4px solid #FFD700; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .stars { font-size: 32px; text-align: center; margin: 20px 0; }
            .cta-button { display: inline-block; background-color: #0F4C3A; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .info-box { background-color: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⭐ ${COMPANY_NAME}</h1>
              <p>How Was Your Ride?</p>
            </div>

            <div class="content">
              <p>Dear ${booking.firstName} ${booking.lastName},</p>

              <p>Thank you for choosing ${COMPANY_NAME} for your recent transportation needs!</p>

              <div class="highlight-box">
                <h2 style="color: #0F4C3A; margin-top: 0; text-align: center;">We'd Love Your Feedback! ⭐</h2>
                <p style="text-align: center; margin: 10px 0;">Your opinion matters to us. Please take a moment to rate your experience and help us improve our service.</p>
              </div>

              <div class="info-box">
                <h3 style="color: #0F4C3A; margin-top: 0;">📋 Your Recent Ride:</h3>
                <p><strong>Date:</strong> ${booking.pickupDate} at ${booking.pickupTime}</p>
                <p><strong>From:</strong> ${booking.pickupLocation}</p>
                <p><strong>To:</strong> ${booking.dropoffLocation}</p>
                <p><strong>Vehicle:</strong> ${booking.vehicleType}</p>
              </div>

              <div class="stars">⭐⭐⭐⭐⭐</div>

              <div style="text-align: center;">
                <p style="font-size: 18px; margin: 20px 0;"><strong>Ready to share your experience?</strong></p>
                <p style="margin: 20px 0;">To leave your review:</p>
                <ol style="text-align: left; display: inline-block; margin: 20px auto;">
                  <li>Visit our website and sign in with your account</li>
                  <li>Click on "My Bookings" in the navigation menu</li>
                  <li>Find this ride and click "Leave a Review"</li>
                  <li>Rate your experience and share your thoughts</li>
                </ol>
              </div>

              <div class="info-box">
                <h3 style="color: #0F4C3A; margin-top: 0;">Why Your Review Matters:</h3>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li><strong>Helps other customers</strong> make informed decisions</li>
                  <li><strong>Recognizes our exceptional drivers</strong> for their hard work</li>
                  <li><strong>Improves our service</strong> based on your valuable feedback</li>
                </ul>
              </div>

              <p style="margin-top: 30px;">Thank you for being a valued customer. We hope to serve you again soon!</p>

              <p style="margin-top: 30px;">Best regards,<br><strong>The ${COMPANY_NAME} Team</strong></p>
            </div>

            <div class="footer">
              <p>${COMPANY_NAME} | Premium Chauffeur Service</p>
              <p>Virginia | ${COMPANY_PHONE} | ${COMPANY_EMAIL}</p>
              <p style="margin-top: 10px; font-size: 11px;">
                Have questions? <a href="mailto:${COMPANY_EMAIL}" style="color: #0F4C3A; text-decoration: none;">Contact Us</a>
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
        to: booking.email || booking.userEmail,
        subject: `⭐ How was your ride with ${COMPANY_NAME}?`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        error: `Failed to send review request email: ${errorText}`,
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Unknown error sending review request email",
    };
  }
}

async function sendBookingConfirmationEmail(
  booking: any,
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !NOTIFICATIONS_ENABLED) {
      "⚠️ RESEND_API_KEY not configured or notifications disabled - skipping email",
    );
    return {
      success: false,
      error:
        "Email API key not configured or notifications disabled",
    };
  }

  try {
    // Build stops HTML if they exist
    let stopsHTML = "";
    if (booking.stops && booking.stops.length > 0) {
      stopsHTML = booking.stops
        .map(
          (stop: string, index: number) => `
        <div class="detail-row">
          <span class="detail-label">Stop ${index + 1}:</span> ${stop}
        </div>
      `,
        )
        .join("");
    }

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F4C3A; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .booking-details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #0F4C3A; }
            .route-header { color: #0F4C3A; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
            .status-badge { background-color: #28a745; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; font-size: 14px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .highlight-box { background-color: #D4EDDA; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0; }
            .info-box { background-color: #F9F7F4; border: 1px solid #0F4C3A; border-radius: 8px; padding: 20px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ ${COMPANY_NAME}</h1>
              <p>Your Booking is Confirmed!</p>
            </div>
            
            <div class="content">
              <p>Dear ${booking.firstName} ${booking.lastName},</p>
              
              <div class="highlight-box">
                <strong>🎉 Great News!</strong><br>
                Your booking has been confirmed! We're excited to provide you with exceptional chauffeur service.
              </div>

              <div class="booking-details">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                  <h2 style="color: #0F4C3A; margin: 0;">Confirmed Booking Details</h2>
                  <span class="status-badge">✓ CONFIRMED</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Booking ID:</span> ${booking.id}
                </div>
                
                <p class="route-header">📍 Your Route:</p>
                <div class="detail-row">
                  <span class="detail-label">Pickup:</span> ${booking.pickupLocation}
                </div>
                ${stopsHTML}
                <div class="detail-row">
                  <span class="detail-label">Drop-off:</span> ${booking.dropoffLocation}
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Date & Time:</span> ${booking.pickupDate} ${booking.pickupTime}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Vehicle Type:</span> ${booking.vehicleType}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Service Type:</span> ${booking.service}
                </div>
                <div class="detail-row">
                  <span class="detail-label">Passengers:</span> ${booking.passengers}
                </div>
                ${
                  booking.specialRequests &&
                  booking.specialRequests !== "None"
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Special Requests:</span> ${booking.specialRequests}
                </div>
                `
                    : ""
                }
              </div>

              <div class="info-box">
                <h3 style="color: #0F4C3A; margin-top: 0;">📋 Important Information</h3>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>Your chauffeur will arrive 10 minutes before the scheduled pickup time</li>
                  <li>You will receive a text message with your chauffeur's name and contact info 1 hour before pickup</li>
                  <li>Our vehicles are equipped with complimentary water and Wi-Fi</li>
                  <li>For any changes or questions, please call us at ${COMPANY_PHONE}</li>
                </ul>
              </div>

              <div class="info-box">
                <h3 style="color: #0F4C3A; margin-top: 0;">💳 Payment & Cancellation</h3>
                <p style="margin: 10px 0;"><strong>Payment:</strong> Payment details and invoice will be sent separately.</p>
                <p style="margin: 10px 0;"><strong>Cancellation Policy:</strong> Free cancellation up to 24 hours before pickup. Cancellations within 24 hours may incur a fee.</p>
              </div>

              <p><strong>Need to make changes?</strong> Please contact us as soon as possible at ${COMPANY_PHONE} or reply to this email.</p>

              <p>We look forward to serving you with the highest level of professionalism and comfort!</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>The ${COMPANY_NAME} Team</strong></p>
            </div>
            
            <div class="footer">
              <p>${COMPANY_NAME} | Premium Chauffeur Service</p>
              <p>DMV Area | ${COMPANY_PHONE} | ${COMPANY_EMAIL}</p>
              <p style="margin-top: 10px; font-size: 11px;">
                <a href="#" style="color: #666; text-decoration: none;">View Booking</a> | 
                <a href="#" style="color: #666; text-decoration: none;">Contact Us</a>
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} <${COMPANY_EMAIL}>`,
        to: [booking.email],
        subject: `✅ Booking Confirmed - ${COMPANY_NAME} (ID: ${booking.id})`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.message || "Failed to send email",
      };
    }

    const result = await response.json();
      "✅ Booking confirmation email sent successfully:",
      result,
    );
    return { success: true };
  } catch (error) {
      "❌ Error sending confirmation email:",
      error,
    );
    return { success: false, error: error.message };
  }
}

const app = new Hono();

// Custom logging middleware to avoid issues with Hono's logger in Deno Deploy
app.use("*", async (c, next) => {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  
  
  await next();
  
  const duration = Date.now() - start;
});

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "https://kepez-limo.com",
    allowHeaders: ["Content-Type", "Authorization", "X-User-Token"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Global error handler middleware
app.onError((err, c) => {
    message: err.message,
    stack: err.stack,
    path: c.req.path,
    method: c.req.method,
  });
  
  return c.json(
    {
      error: "Internal server error",
      message: err.message,
      path: c.req.path,
    },
    500
  );
});

// Health check endpoint - Returns detailed environment info for debugging
app.get("/make-server-7d8b8d5c/health", (c) => {
  const emailDomain = COMPANY_EMAIL ? COMPANY_EMAIL.split('@')[1] : 'not set';
  const wasAutoFixed = COMPANY_EMAIL_RAW !== COMPANY_EMAIL;
  
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: {
      hasCompanyEmail: !!COMPANY_EMAIL,
      companyEmail: COMPANY_EMAIL,
      companyEmailOriginal: COMPANY_EMAIL_RAW,
      emailDomain: emailDomain,
      wasAutoFixed: wasAutoFixed,
      autoFixMessage: wasAutoFixed ? `✅ Auto-fixed: ${COMPANY_EMAIL_RAW} → ${COMPANY_EMAIL}` : null,
      hasCompanyName: !!COMPANY_NAME,
      companyName: COMPANY_NAME,
      hasCompanyPhone: !!COMPANY_PHONE,
      hasResendApiKey: !!RESEND_API_KEY,
      adminEmailsCount: ADMIN_EMAILS.length,
      adminEmails: ADMIN_EMAILS,
    }
  });
});

// ==========================================
// BOOKING ENDPOINTS
// ==========================================

// Create a new booking
app.post("/make-server-7d8b8d5c/bookings", async (c) => {
  try {
    const body = await c.req.json();

    // Validate required fields
    const requiredFields = [
      "firstName",
      "email",
      "phone",
      "pickupLocation",
      "dropoffLocation",
      "pickupDate",
    ];
    const missingFields = requiredFields.filter(
      (field) => !body[field],
    );

    if (missingFields.length > 0) {
      return c.json(
        {
          error: `Missing required fields: ${missingFields.join(", ")}`,
        },
        400,
      );
    }

    // Generate unique booking ID
    const bookingId = `booking_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    // Create booking object
    const booking = {
      id: bookingId,
      firstName: body.firstName,
      lastName: body.lastName || "",
      email: body.email,
      phone: body.phone,
      pickupLocation: body.pickupLocation,
      dropoffLocation: body.dropoffLocation,
      stops: body.stops || [], // Array of intermediate stops
      pickupDate: body.pickupDate,
      pickupTime: body.pickupTime || "",
      returnDate: body.returnDate || "",
      returnTime: body.returnTime || "",
      passengers: body.passengers || "1",
      vehicleType: body.vehicleType || "Standard",
      service: body.service || "One-Way",
      flightNumber: body.flightNumber || "",
      specialRequests: body.specialRequests || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    // Save to KV store
    await kv.set(bookingId, booking);


    // Only send notifications if explicitly enabled
    if (NOTIFICATIONS_ENABLED) {
      // Send email notification (non-blocking - don't wait for it)
      sendBookingEmail(booking)
        .then((result) => {
        })
        .catch((err) => {
            "📧 Email notification failed (non-critical):",
            err,
          );
        });
    } else {
    }

    // Return success immediately (don't wait for notifications)
    return c.json(
      {
        success: true,
        bookingId,
        message: "Booking created successfully.",
      },
      201,
    );
  } catch (error) {
    return c.json(
      {
        error: "Failed to create booking",
        details: error.message,
      },
      500,
    );
  }
});

// Get all bookings (for admin dashboard)
app.get("/make-server-7d8b8d5c/bookings", async (c) => {
  try {
    
    // 🔐 ADMIN ONLY - Check authentication
    // Try both X-User-Token and Authorization headers
    const userToken = getUserTokenFromHeaders(c);
    const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
    
    const authCheck = await checkAdminAuth(authHeader);
    
      isAdmin: authCheck.isAdmin,
      userId: authCheck.userId,
      error: authCheck.error
    });
    
    if (!authCheck.isAdmin) {
        "⚠️ Unauthorized access attempt to admin endpoint:",
        authCheck.error
      );
      
      // Return 401 for invalid/expired tokens, 403 for valid tokens without admin privileges
      const statusCode = (authCheck as any).invalidToken ? 401 : 403;
      
      return c.json(
        {
          code: statusCode,
          message: authCheck.error || "Admin access required",
          error: authCheck.error || "Admin access required",
          details: `Please ensure ADMIN_NOTIFICATION_EMAILS environment variable is set and your email is included.`,
          configured_admins: ADMIN_EMAILS.length,
          admin_emails_preview: ADMIN_EMAILS.length > 0 ? `${ADMIN_EMAILS.length} configured` : 'None configured',
        },
        statusCode,
      );
    }

      `✅ Admin user ${authCheck.userId} accessing bookings`,
    );

    // Get all booking keys
    const bookingKeys = await kv.getByPrefix("booking_");

    // Sort by creation date (newest first)
    const sortedBookings = bookingKeys.sort((a, b) => {
      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });

    return c.json({
      success: true,
      count: sortedBookings.length,
      bookings: sortedBookings,
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to fetch bookings",
        details: error.message,
      },
      500,
    );
  }
});

// Get a specific booking by ID
app.get("/make-server-7d8b8d5c/bookings/:id", async (c) => {
  try {
    const bookingId = c.req.param("id");
    const booking = await kv.get(bookingId);

    if (!booking) {
      return c.json(
        {
          error: "Booking not found",
        },
        404,
      );
    }

    return c.json({
      success: true,
      booking,
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to fetch booking",
        details: error.message,
      },
      500,
    );
  }
});

// Update booking status
app.put(
  "/make-server-7d8b8d5c/bookings/:id/status",
  async (c) => {
    try {
      const bookingId = c.req.param("id");
      const { status } = await c.req.json();

      if (
        !status ||
        ![
          "pending",
          "confirmed",
          "completed",
          "cancelled",
        ].includes(status)
      ) {
        return c.json(
          {
            error:
              "Invalid status. Must be: pending, confirmed, completed, or cancelled",
          },
          400,
        );
      }

      const booking = await kv.get(bookingId);

      if (!booking) {
        return c.json(
          {
            error: "Booking not found",
          },
          404,
        );
      }

      // Store previous status to check for changes
      const previousStatus = booking.status;

      // Update booking status
      booking.status = status;
      booking.updatedAt = new Date().toISOString();

      await kv.set(bookingId, booking);

        `✅ Booking status updated: ${bookingId} -> ${status}`,
      );

      // Send confirmation email if status changed from pending to confirmed
      if (
        previousStatus === "pending" &&
        status === "confirmed" &&
        NOTIFICATIONS_ENABLED
      ) {
          `📧 Sending confirmation email for booking ${bookingId}...`,
        );
        sendBookingConfirmationEmail(booking)
          .then((result) => {
            if (result.success) {
                `✅ Confirmation email sent successfully for ${bookingId}`,
              );
            } else {
                `⚠️ Failed to send confirmation email: ${result.error}`,
              );
            }
          })
          .catch((err) => {
              `❌ Error sending confirmation email (non-critical):`,
              err,
            );
          });
      }

      // Send review request email if status changed to completed
      if (status === "completed" && NOTIFICATIONS_ENABLED) {
          `📧 Sending review request email for booking ${bookingId}...`,
        );
        sendReviewRequestEmail(booking)
          .then((result) => {
            if (result.success) {
                `✅ Review request email sent successfully for ${bookingId}`,
              );
            } else {
                `⚠️ Failed to send review request email: ${result.error}`,
              );
            }
          })
          .catch((err) => {
              `❌ Error sending review request email (non-critical):`,
              err,
            );
          });
      }

      return c.json({
        success: true,
        booking,
        message: `Booking status updated to ${status}`,
      });
    } catch (error) {
      return c.json(
        {
          error: "Failed to update booking status",
          details: error.message,
        },
        500,
      );
    }
  },
);

// Delete a booking
app.delete("/make-server-7d8b8d5c/bookings/:id", async (c) => {
  try {
    const bookingId = c.req.param("id");
    const booking = await kv.get(bookingId);

    if (!booking) {
      return c.json(
        {
          error: "Booking not found",
        },
        404,
      );
    }

    await kv.del(bookingId);


    return c.json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to delete booking",
        details: error.message,
      },
      500,
    );
  }
});

// Update booking details (admin only)
app.put("/make-server-7d8b8d5c/bookings/:id", async (c) => {
  try {
    // 🔐 ADMIN ONLY - Check authentication using dual-header pattern
    const userToken = getUserTokenFromHeaders(c);
    const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
    
    const authCheck = await checkAdminAuth(authHeader);
    
    if (!authCheck.isAdmin) {
        "⚠️ Unauthorized access attempt to update booking endpoint",
      );
      return c.json(
        {
          error: authCheck.error || "Admin access required",
        },
        403,
      );
    }

    const bookingId = c.req.param("id");
    const updates = await c.req.json();

    // Fetch existing booking
    const booking = await kv.get(bookingId);

    if (!booking) {
      return c.json(
        {
          error: "Booking not found",
        },
        404,
      );
    }

    // Allowed fields that can be updated
    const allowedFields = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "pickupLocation",
      "dropoffLocation",
      "stops",
      "pickupDate",
      "pickupTime",
      "returnDate",
      "returnTime",
      "passengers",
      "vehicleType",
      "service",
      "flightNumber",
      "specialRequests",
      "status",
    ];

    // Update only allowed fields
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        booking[field] = updates[field];
      }
    }

    // Add updated timestamp
    booking.updatedAt = new Date().toISOString();

    // Save updated booking
    await kv.set(bookingId, booking);

      `✅ Admin ${authCheck.userId} updated booking: ${bookingId}`,
    );

    // Send update notification email to customer (non-blocking)
    sendBookingUpdateEmail(booking)
      .then((result) => {
        if (result.success) {
        } else {
        }
      })
      .catch((err) => {
      });

    return c.json({
      success: true,
      booking,
      message: "Booking updated successfully. Update notification sent to customer.",
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to update booking",
        details: error.message,
      },
      500,
    );
  }
});

// Manually send confirmation email (admin only)
app.post(
  "/make-server-7d8b8d5c/bookings/:id/send-confirmation",
  async (c) => {
    try {
      // 🔐 ADMIN ONLY - Check authentication using dual-header pattern
      const userToken = getUserTokenFromHeaders(c);
      const authHeader = userToken ? `Bearer ${userToken}` : c.req.header("Authorization");
      
      const authCheck = await checkAdminAuth(authHeader);
      
      if (!authCheck.isAdmin) {
          "⚠️ Unauthorized access attempt to send confirmation email endpoint",
        );
        return c.json(
          {
            error: authCheck.error || "Admin access required",
          },
          403,
        );
      }

      const bookingId = c.req.param("id");

      // Fetch booking
      const booking = await kv.get(bookingId);

      if (!booking) {
        return c.json(
          {
            error: "Booking not found",
          },
          404,
        );
      }

        `📧 Admin ${authCheck.userId} manually sending confirmation email for booking ${bookingId}...`,
      );

      // Send confirmation email
      const emailResult = await sendBookingConfirmationEmail(
        booking,
      );

      if (!emailResult.success) {
          `❌ Failed to send confirmation email: ${emailResult.error}`,
        );
        return c.json(
          {
            error: "Failed to send confirmation email",
            details: emailResult.error,
          },
          500,
        );
      }

        `✅ Confirmation email sent successfully for booking ${bookingId}`,
      );

      return c.json({
        success: true,
        message: "Confirmation email sent successfully",
        bookingId,
      });
    } catch (error) {
        "❌ Error sending confirmation email:",
        error,
      );
      return c.json(
        {
          error: "Failed to send confirmation email",
          details: error.message,
        },
        500,
      );
    }
  },
);

// ==========================================
// AUTH ENDPOINTS
// ==========================================

// Sign up a new user
app.post("/make-server-7d8b8d5c/auth/signup", async (c) => {
  try {
    const { email, password, name, phone } = await c.req.json();

    if (!email || !password || !name) {
      return c.json(
        {
          error: "Email, password, and name are required",
        },
        400,
      );
    }

    if (password.length < 6) {
      return c.json(
        {
          error: "Password must be at least 6 characters long",
        },
        400,
      );
    }


    // Check if user already exists
    const {
      data: { users },
      error: listError,
    } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    );

    if (existingUser) {
        `⚠️ User already exists: ${email}, verified: ${existingUser.user_metadata?.customEmailVerified}`,
      );

      // Check if email is verified via our custom code system
      if (existingUser.user_metadata?.customEmailVerified) {
        return c.json(
          {
            error:
              "This email is already registered. Please sign in instead.",
            code: "EMAIL_ALREADY_VERIFIED",
          },
          400,
        );
      }

      // Email not verified yet - delete old user and allow re-registration
        "🔄 Deleting unverified user to allow fresh registration...",
      );

      // Delete old unverified user
      await supabaseAdmin.auth.admin.deleteUser(
        existingUser.id,
      );

      // Delete old KV data
      await kv.del(`user_${existingUser.id}`);
      await kv.del(`verification_code_${email.toLowerCase()}`);
    }


    // Use REGULAR client signup (not admin) - this properly stores the password!
    const signupClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
    );

    const { data: authData, error: authError } =
      await signupClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            phone: phone || "",
            role: isAdminEmail(email) ? "admin" : "user",
            customEmailVerified: false,
          },
          emailRedirectTo: undefined, // Disable email confirmation redirect
        },
      });

    if (authError || !authData.user) {
      return c.json(
        {
          error:
            authError?.message || "Failed to create account",
        },
        400,
      );
    }


    // Immediately confirm the email in Supabase to prevent their auto-email
    // But DON'T mark customEmailVerified yet - we'll do that after code verification
    await supabaseAdmin.auth.admin.updateUserById(
      authData.user.id,
      {
        email_confirm: true, // This confirms in Supabase but our custom flag is still false
      },
    );

      `✅ Email confirmed in Supabase (preventing auto-email)`,
    );

    // Create user profile in KV store
    const userId = authData.user.id;
    const role = isAdminEmail(email) ? "admin" : "user";
    const userProfile = {
      id: userId,
      email,
      name,
      phone: phone || "",
      role,
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user_${userId}`, userProfile);

      `✅ User profile created in KV store: ${userId}`,
    );

    // Generate 6-digit verification code
    const verificationCode = generateVerificationCode();
    const codeData = {
      code: verificationCode,
      email,
      userId,
      name,
      expiresAt: new Date(
        Date.now() + 15 * 60 * 1000,
      ).toISOString(), // 15 minutes
      attempts: 0,
      createdAt: new Date().toISOString(),
    };

    // Store verification code in KV
    await kv.set(
      `verification_code_${email.toLowerCase()}`,
      codeData,
    );
      `✅ Verification code generated for ${email}: ${verificationCode}`,
    );

    // Send verification code email asynchronously
    Promise.resolve().then(async () => {
      try {
        const emailResult = await sendVerificationCodeEmail(
          email,
          name,
          verificationCode,
        );
        if (emailResult.success) {
            "✅ Verification code email sent successfully to:",
            email,
          );
        } else {
            "⚠️ Verification code email failed:",
            emailResult.error,
          );
        }
      } catch (error) {
          "❌ Error in async verification email:",
          error,
        );
      }
    });

    // Return success immediately
    return c.json(
      {
        success: true,
        requiresVerification: true,
        message:
          "Account created! Please check your email for the verification code.",
        user: {
          id: userId,
          email,
          name,
          phone: phone || "",
          emailVerified: false,
        },
      },
      201,
    );
  } catch (error) {
    return c.json(
      {
        error: "Failed to sign up",
        details: error.message,
      },
      500,
    );
  }
});

// Quick admin setup - creates account and signs in immediately (for dev/testing)
app.post("/make-server-7d8b8d5c/auth/quick-admin-setup", async (c) => {
  try {
    const { email, password, name, phone } = await c.req.json();

    if (!email || !password || !name) {
      return c.json(
        {
          error: "Email, password, and name are required",
        },
        400,
      );
    }


    // Check if user already exists
    const {
      data: { users },
      error: listError,
    } = await supabaseAdmin.auth.admin.listUsers();
    
    const existingUser = users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    );

    if (existingUser) {
      
      // Try to sign them in instead
      const authClient = createClient(supabaseUrl, supabaseAnonKey);
      const { data, error } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return c.json(
          {
            error: "Account already exists but password is incorrect. Please use the correct password or reset it.",
            code: "ACCOUNT_EXISTS",
          },
          400,
        );
      }

      if (!data.session) {
        return c.json(
          {
            error: "Failed to create session",
          },
          500,
        );
      }

      // Get user profile
      const userId = data.user.id;
      let userProfile = await kv.get(`user_${userId}`);

      if (!userProfile) {
        const role = isAdminEmail(email) ? "admin" : "user";
        userProfile = {
          id: userId,
          email: data.user.email,
          name: data.user.user_metadata?.name || name,
          phone: data.user.user_metadata?.phone || phone || "",
          role,
          emailVerified: data.user.user_metadata?.customEmailVerified || false,
        };
        await kv.set(`user_${userId}`, userProfile);
      }

      return c.json({
        success: true,
        user: userProfile,
        accessToken: data.session.access_token,
        message: "Account already exists - signed in successfully",
      });
    }

    // Create new user with auto-verified email
    const role = isAdminEmail(email) ? "admin" : "user";

    const { data: userData, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          name,
          phone: phone || "",
          role,
          customEmailVerified: true, // Mark as verified
        },
      });

    if (createError || !userData.user) {
      return c.json(
        {
          error: createError?.message || "Failed to create user",
        },
        500,
      );
    }

    const userId = userData.user.id;

    // Store user profile in KV
    const userProfile = {
      id: userId,
      email,
      name,
      phone: phone || "",
      role,
      emailVerified: true,
    };
    await kv.set(`user_${userId}`, userProfile);

    // Now sign them in to get a session
    const authClient = createClient(supabaseUrl, supabaseAnonKey);
    const { data: signInData, error: signInError } =
      await authClient.auth.signInWithPassword({
        email,
        password,
      });

    if (signInError || !signInData.session) {
      return c.json(
        {
          error: "Account created but failed to sign in. Please try signing in manually.",
        },
        500,
      );
    }


    return c.json({
      success: true,
      user: userProfile,
      accessToken: signInData.session.access_token,
      message: "Account created and signed in successfully",
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to complete quick setup",
        details: error.message,
      },
      500,
    );
  }
});

// Sign in an existing user
app.post("/make-server-7d8b8d5c/auth/signin", async (c) => {
  try {
    
    let requestBody;
    try {
      requestBody = await c.req.json();
    } catch (parseError) {
      return c.json(
        {
          error: "Invalid request body - expected JSON",
          details: parseError.message,
        },
        400,
      );
    }
    
    const { email, password } = requestBody;

    if (!email || !password) {
      return c.json(
        {
          error: "Email and password are required",
        },
        400,
      );
    }


    // First, check if user exists and if email is verified
    const {
      data: { users },
      error: listError,
    } = await supabaseAdmin.auth.admin.listUsers();
    const user = users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    );

    if (!user) {
        `❌ Sign in failed: No user found with email ${email}`,
      );
      return c.json(
        {
          error:
            "No account found with this email. Please sign up first.",
          code: "USER_NOT_FOUND",
        },
        404,
      );
    }

      `✅ User found: ${user.id}, verified: ${user.user_metadata?.customEmailVerified}`,
    );

    if (!user.user_metadata?.customEmailVerified) {
        `❌ Sign in failed: Email not verified for ${email}`,
      );
      return c.json(
        {
          error:
            "Please verify your email first. Check your inbox for the verification code.",
          code: "EMAIL_NOT_VERIFIED",
          requiresVerification: true,
        },
        403,
      );
    }

    // Try to sign in using the REGULAR client (not admin) - this is the fix!

    // Create a fresh client instance for this sign-in
    const authClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
    );

    const { data, error } =
      await authClient.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      // Don't log as full error for expected auth failures (wrong password)
      // These are normal user errors, not system errors
      if (
        error.message?.includes("Invalid login credentials") ||
        error.message?.includes("credentials") ||
        error.code === "invalid_credentials"
      ) {
        return c.json(
          {
            error:
              'Incorrect password. Please try again or use "Forgot Password" to reset it.',
            code: "INVALID_PASSWORD",
          },
          401,
        );
      }

      // Log unexpected auth errors
        message: error.message,
        status: error.status,
        code: error.code || "unknown",
      });

      return c.json(
        {
          error:
            error.message ||
            "Failed to sign in. Please try again.",
          code: error.code || "SIGNIN_FAILED",
        },
        401,
      );
    }

    if (!data.session) {
        "❌ Sign in succeeded but no session returned",
      );
      return c.json(
        {
          error: "Failed to create session. Please try again.",
        },
        500,
      );
    }

    // Get user profile from KV store
    const userId = data.user.id;
    let userProfile = await kv.get(`user_${userId}`);

    if (!userProfile) {
        `⚠️ User profile not found in KV, creating from auth metadata...`,
      );
      // If profile doesn't exist, create it from auth metadata
      const role =
        data.user.user_metadata?.role ||
        (isAdminEmail(data.user.email || "")
          ? "admin"
          : "user");
      userProfile = {
        id: userId,
        email: data.user.email,
        name: data.user.user_metadata?.name || "",
        phone: data.user.user_metadata?.phone || "",
        role,
        emailVerified:
          data.user.user_metadata?.customEmailVerified || false,
      };
      await kv.set(`user_${userId}`, userProfile);
    } else if (!userProfile.role) {
      // If profile exists but doesn't have role (old profile), add it
      const role =
        data.user.user_metadata?.role ||
        (isAdminEmail(data.user.email || "")
          ? "admin"
          : "user");
      userProfile.role = role;
      await kv.set(`user_${userId}`, userProfile);
    }


    const response = {
      success: true,
      user: userProfile,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token, // Include refresh token for session management
      expiresAt: data.session.expires_at, // Include expiration time
    };
    
    return c.json(response);
  } catch (error) {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });
    
    const errorResponse = {
      error: "Failed to sign in",
      details: error.message,
    };
    
    return c.json(errorResponse, 500);
  }
});

// Sign out
app.post("/make-server-7d8b8d5c/auth/signout", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      // No token provided, but that's okay - just return success
        "⚠️ Sign out called without token - returning success",
      );
      return c.json({
        success: true,
        message: "Signed out successfully",
      });
    }

    // Try to get the user from the token to verify it's valid
    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(accessToken);

    if (userError || !user) {
      // Token is invalid or expired, but that's fine - user is already signed out
        "ℹ️ Sign out with invalid/expired token (this is normal - user was already signed out)",
      );
      return c.json({
        success: true,
        message: "Signed out successfully",
      });
    }

    // Token is valid - log the sign out

    // Note: We don't need to revoke the token on the server side
    // The client will remove it from localStorage
    // Supabase tokens are JWTs and will expire naturally

    return c.json({
      success: true,
      message: "Signed out successfully",
    });
  } catch (error) {
    // Even on error, return success - the client-side will clear the token
    return c.json({
      success: true,
      message: "Signed out successfully",
    });
  }
});

// Get current session
app.get("/make-server-7d8b8d5c/auth/session", async (c) => {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      return c.json(
        {
          error: "No active session",
        },
        401,
      );
    }

    // Get user profile
    const userId = session.user.id;
    const userProfile = await kv.get(`user_${userId}`);

    return c.json({
      success: true,
      user: userProfile || {
        id: userId,
        email: session.user.email,
        name: session.user.user_metadata?.name || "",
        phone: session.user.user_metadata?.phone || "",
      },
      accessToken: session.access_token,
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to get session",
        details: error.message,
      },
      500,
    );
  }
});

// Get user profile
app.get("/make-server-7d8b8d5c/auth/profile", async (c) => {
  try {
    const accessToken = c.req
      .header("Authorization")
      ?.split(" ")[1];

    if (!accessToken) {
      return c.json(
        {
          error: "No access token provided",
        },
        401,
      );
    }

    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(accessToken);

    if (error || !user) {
      return c.json(
        {
          error: "Unauthorized",
        },
        401,
      );
    }

    // Get user profile from KV store
    const userProfile = await kv.get(`user_${user.id}`);

    return c.json({
      success: true,
      user: userProfile || {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || "",
        phone: user.user_metadata?.phone || "",
      },
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to get profile",
        details: error.message,
      },
      500,
    );
  }
});

// Resend verification email
app.post(
  "/make-server-7d8b8d5c/auth/resend-verification",
  async (c) => {
    try {
      const { email } = await c.req.json();

      if (!email) {
        return c.json(
          {
            error: "Email is required",
          },
          400,
        );
      }

      // Get user by email
      const {
        data: { users },
        error: userError,
      } = await supabaseAdmin.auth.admin.listUsers();

      if (userError) {
        return c.json(
          {
            error: "Failed to find user",
          },
          400,
        );
      }

      const user = users?.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase(),
      );

      if (!user) {
        return c.json(
          {
            error: "User not found",
          },
          404,
        );
      }

      // Check if already verified
      if (user.user_metadata?.customEmailVerified) {
        return c.json(
          {
            error: "Email is already verified",
          },
          400,
        );
      }

      // Check for rate limiting - get existing code data
      const existingCodeData = await kv.get(
        `verification_code_${email.toLowerCase()}`,
      );
      if (existingCodeData) {
        const timeSinceCreation =
          Date.now() -
          new Date(existingCodeData.createdAt).getTime();
        if (timeSinceCreation < 300000) {
          // 60 seconds cooldown
          const secondsLeft = Math.ceil(
            (300000 - timeSinceCreation) / 1000,
          );
          return c.json(
            {
              error: `Please wait ${secondsLeft} seconds before requesting a new code`,
            },
            429,
          );
        }
      }

      // Generate new verification code
      const verificationCode = generateVerificationCode();
      const codeData = {
        code: verificationCode,
        email: email.toLowerCase(),
        userId: user.id,
        name: user.user_metadata?.name || "User",
        expiresAt: new Date(
          Date.now() + 15 * 60 * 1000,
        ).toISOString(), // 15 minutes
        attempts: 0,
        createdAt: new Date().toISOString(),
      };

      // Store code in KV
      await kv.set(
        `verification_code_${email.toLowerCase()}`,
        codeData,
      );
        `✅ New verification code generated for ${email}: ${verificationCode}`,
      );

      // Send verification code email
      const emailResult = await sendVerificationCodeEmail(
        email,
        codeData.name,
        verificationCode,
      );

      if (!emailResult.success) {
        return c.json(
          {
            error:
              emailResult.error ||
              "Failed to send verification email",
          },
          500,
        );
      }

      return c.json({
        success: true,
        message:
          "Verification code sent! Please check your inbox.",
      });
    } catch (error) {
        "❌ Error resending verification code:",
        error,
      );
      return c.json(
        {
          error: "Failed to resend verification code",
          details: error.message,
        },
        500,
      );
    }
  },
);

// Verify email with code
app.post(
  "/make-server-7d8b8d5c/auth/verify-code",
  async (c) => {
    try {
      const { email, code } = await c.req.json();

      if (!email || !code) {
        return c.json(
          {
            error: "Email and code are required",
          },
          400,
        );
      }

      // Get verification code data
      const codeData = await kv.get(
        `verification_code_${email.toLowerCase()}`,
      );

      if (!codeData) {
        return c.json(
          {
            error:
              "No verification code found. Please request a new one.",
          },
          404,
        );
      }

      // Check if code has expired
      if (new Date() > new Date(codeData.expiresAt)) {
        await kv.del(
          `verification_code_${email.toLowerCase()}`,
        );
        return c.json(
          {
            error:
              "Verification code has expired. Please request a new one.",
          },
          400,
        );
      }

      // Check attempts (max 5)
      if (codeData.attempts >= 5) {
        await kv.del(
          `verification_code_${email.toLowerCase()}`,
        );
        return c.json(
          {
            error:
              "Too many failed attempts. Please request a new code.",
          },
          429,
        );
      }

      // Verify code
      if (codeData.code !== code.trim()) {
        // Increment attempts
        codeData.attempts += 1;
        await kv.set(
          `verification_code_${email.toLowerCase()}`,
          codeData,
        );

        const attemptsLeft = 5 - codeData.attempts;
        return c.json(
          {
            error: `Invalid code. ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} remaining.`,
          },
          400,
        );
      }

      // Code is valid! Confirm user's email in Supabase Auth
      const {
        data: { users },
        error: userError,
      } = await supabaseAdmin.auth.admin.listUsers();
      const user = users?.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase(),
      );

      if (!user) {
        return c.json(
          {
            error: "User not found",
          },
          404,
        );
      }

      // Update user to confirm email (already confirmed in Supabase, update metadata)
      const { error: updateError } =
        await supabaseAdmin.auth.admin.updateUserById(user.id, {
          user_metadata: {
            ...user.user_metadata,
            customEmailVerified: true,
          },
        });

      if (updateError) {
          "❌ Error updating user metadata:",
          updateError,
        );
        return c.json(
          {
            error: "Failed to verify email",
          },
          500,
        );
      }

      // Update user profile in KV store
      const userProfile = await kv.get(`user_${user.id}`);
      if (userProfile) {
        userProfile.emailVerified = true;
        userProfile.verifiedAt = new Date().toISOString();
        await kv.set(`user_${user.id}`, userProfile);
      }

      // Delete verification code (one-time use)
      await kv.del(`verification_code_${email.toLowerCase()}`);


      // Since we can't auto sign-in without password, just return success
      return c.json({
        success: true,
        message:
          "Email verified successfully! You can now sign in.",
        user: {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || "",
          phone: user.user_metadata?.phone || "",
          emailVerified: true,
        },
      });
    } catch (error) {
      return c.json(
        {
          error: "Failed to verify code",
          details: error.message,
        },
        500,
      );
    }
  },
);

// Request password reset (sends code via email)
app.post(
  "/make-server-7d8b8d5c/auth/forgot-password",
  async (c) => {
    try {
      const { email } = await c.req.json();

      if (!email) {
        return c.json(
          {
            error: "Email is required",
          },
          400,
        );
      }

      // Get user by email
      const {
        data: { users },
        error: userError,
      } = await supabaseAdmin.auth.admin.listUsers();

      if (userError) {
        return c.json(
          {
            error: "Failed to process request",
          },
          400,
        );
      }

      const user = users?.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase(),
      );

      // Don't reveal if user exists or not for security
      if (!user) {
        // Still return success to prevent email enumeration
        return c.json({
          success: true,
          message:
            "If an account exists with this email, a password reset code will be sent.",
        });
      }

      // Check for rate limiting - get existing reset code data
      const existingCodeData = await kv.get(
        `password_reset_${email.toLowerCase()}`,
      );
      if (existingCodeData) {
        const timeSinceCreation =
          Date.now() -
          new Date(existingCodeData.createdAt).getTime();
        if (timeSinceCreation < 300000) {
          // 60 seconds cooldown
          const secondsLeft = Math.ceil(
            (300000 - timeSinceCreation) / 1000,
          );
          return c.json(
            {
              error: `Please wait ${secondsLeft} seconds before requesting a new code`,
            },
            429,
          );
        }
      }

      // Generate password reset code
      const resetCode = generateVerificationCode();
      const codeData = {
        code: resetCode,
        email: email.toLowerCase(),
        userId: user.id,
        name: user.user_metadata?.name || "User",
        expiresAt: new Date(
          Date.now() + 15 * 60 * 1000,
        ).toISOString(), // 15 minutes
        attempts: 0,
        createdAt: new Date().toISOString(),
      };

      // Store code in KV
      await kv.set(
        `password_reset_${email.toLowerCase()}`,
        codeData,
      );
        `✅ Password reset code generated for ${email}: ${resetCode}`,
      );

      // Send password reset code email
      const emailResult = await sendPasswordResetCodeEmail(
        email,
        codeData.name,
        resetCode,
      );

      if (!emailResult.success) {
          "❌ Failed to send password reset email:",
          emailResult.error,
        );
        // Don't reveal failure to prevent email enumeration
      }

      return c.json({
        success: true,
        message:
          "If an account exists with this email, a password reset code will be sent.",
      });
    } catch (error) {
        "❌ Error requesting password reset:",
        error,
      );
      return c.json(
        {
          error: "Failed to process password reset request",
          details: error.message,
        },
        500,
      );
    }
  },
);

// Verify password reset code and set new password
app.post(
  "/make-server-7d8b8d5c/auth/reset-password",
  async (c) => {
    try {
      const { email, code, newPassword } = await c.req.json();

      if (!email || !code || !newPassword) {
        return c.json(
          {
            error: "Email, code, and new password are required",
          },
          400,
        );
      }

      if (newPassword.length < 6) {
        return c.json(
          {
            error:
              "Password must be at least 6 characters long",
          },
          400,
        );
      }

      // Get password reset code data
      const codeData = await kv.get(
        `password_reset_${email.toLowerCase()}`,
      );

      if (!codeData) {
        return c.json(
          {
            error:
              "No password reset code found. Please request a new one.",
          },
          404,
        );
      }

      // Check if code has expired
      if (new Date() > new Date(codeData.expiresAt)) {
        await kv.del(`password_reset_${email.toLowerCase()}`);
        return c.json(
          {
            error:
              "Reset code has expired. Please request a new one.",
          },
          400,
        );
      }

      // Check attempts (max 5)
      if (codeData.attempts >= 5) {
        await kv.del(`password_reset_${email.toLowerCase()}`);
        return c.json(
          {
            error:
              "Too many failed attempts. Please request a new code.",
          },
          429,
        );
      }

      // Verify code
      if (codeData.code !== code.trim()) {
        // Increment attempts
        codeData.attempts += 1;
        await kv.set(
          `password_reset_${email.toLowerCase()}`,
          codeData,
        );

        const attemptsLeft = 5 - codeData.attempts;
        return c.json(
          {
            error: `Invalid code. ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} remaining.`,
          },
          400,
        );
      }

      // Code is valid! Reset the password
      const {
        data: { users },
        error: userError,
      } = await supabaseAdmin.auth.admin.listUsers();
      const user = users?.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase(),
      );

      if (!user) {
        return c.json(
          {
            error: "User not found",
          },
          404,
        );
      }

      // Update user's password
      const { error: updateError } =
        await supabaseAdmin.auth.admin.updateUserById(user.id, {
          password: newPassword,
        });

      if (updateError) {
          "❌ Error updating password:",
          updateError,
        );
        return c.json(
          {
            error: "Failed to reset password",
          },
          500,
        );
      }

      // Delete reset code (one-time use)
      await kv.del(`password_reset_${email.toLowerCase()}`);

        `✅ Password reset successfully for user: ${user.id}`,
      );

      return c.json({
        success: true,
        message:
          "Password reset successfully! You can now sign in with your new password.",
      });
    } catch (error) {
      return c.json(
        {
          error: "Failed to reset password",
          details: error.message,
        },
        500,
      );
    }
  },
);

// ==========================================
// DEBUG & SETUP ENDPOINTS
// ==========================================

// Create default admin account (for initial setup)
app.post("/make-server-7d8b8d5c/debug/create-default-admin", async (c) => {
  try {
    
    // Get the first admin email from environment variable
    const defaultAdminEmail = ADMIN_EMAILS[0];
    
    if (!defaultAdminEmail) {
      return c.json({
        error: "No admin emails configured in ADMIN_NOTIFICATION_EMAILS environment variable",
        help: "Add an email to ADMIN_NOTIFICATION_EMAILS in Supabase Edge Functions → Secrets"
      }, 400);
    }


    // Check if user already exists
    const { data: { users }, error: userError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (userError) {
      return c.json({ error: "Failed to check existing users" }, 500);
    }

    const existingUser = users?.find(
      (u) => u.email?.toLowerCase() === defaultAdminEmail.toLowerCase()
    );

    if (existingUser) {
      return c.json({
        success: false,
        accountExists: true,
        message: "Admin account already exists but password is unknown",
        email: defaultAdminEmail,
        userId: existingUser.id,
        verified: existingUser.user_metadata?.customEmailVerified || false,
        help: "Please use the 'Quick Admin Setup' tool below to sign in with your existing account or reset your password."
      });
    }

    // Create default admin account with a random password
    const defaultPassword = `Admin${Math.random().toString(36).slice(2, 10)}!`;
    
    
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: defaultAdminEmail,
      password: defaultPassword,
      user_metadata: {
        name: "Admin",
        role: "admin",
        customEmailVerified: true, // Auto-verify
      },
      email_confirm: true, // Auto-confirm email
    });

    if (error) {
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV
    const userProfile = {
      id: data.user.id,
      email: defaultAdminEmail,
      name: "Admin",
      phone: "",
      role: "admin",
      emailVerified: true,
    };
    
    await kv.set(`user_${data.user.id}`, userProfile);


    // Auto-sign in the newly created admin to get an access token
    const authClient = createClient(supabaseUrl, supabaseAnonKey);
    const { data: signInData, error: signInError } = await authClient.auth.signInWithPassword({
      email: defaultAdminEmail,
      password: defaultPassword,
    });

    if (signInError || !signInData.session) {
      return c.json({
        success: true,
        message: "Default admin account created but auto-sign in failed",
        email: defaultAdminEmail,
        password: defaultPassword,
        userId: data.user.id,
        warning: "You'll need to sign in manually with the credentials above"
      });
    }

    return c.json({
      success: true,
      message: "Default admin account created and signed in successfully!",
      email: defaultAdminEmail,
      password: defaultPassword,
      userId: data.user.id,
      user: userProfile,
      accessToken: signInData.session.access_token,
      important: "SAVE THIS PASSWORD! Use it to sign in, then change it in your account settings.",
      autoSignedIn: true,
      nextSteps: [
        "✅ Account created and signed in automatically",
        "✅ Access token returned - you can use this to authenticate",
        `2. Change your password after first sign-in`
      ]
    });

  } catch (error) {
    return c.json({
      error: "Failed to create default admin account",
      details: error.message
    }, 500);
  }
});

// List all users (for debugging authentication issues)
app.get("/make-server-7d8b8d5c/debug/list-users", async (c) => {
  try {

    const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();

    if (error) {
      return c.json({ error: "Failed to fetch users" }, 500);
    }

    // Return simplified user info
    const userList = users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name || "No name",
      role: user.user_metadata?.role || (isAdminEmail(user.email || "") ? "admin" : "user"),
      verified: user.user_metadata?.customEmailVerified || false,
      createdAt: user.created_at,
      isAdmin: isAdminEmail(user.email || "")
    }));


    return c.json({
      success: true,
      count: userList.length,
      users: userList,
      adminEmails: ADMIN_EMAILS,
      note: "These are all accounts in the system"
    });

  } catch (error) {
    return c.json({
      error: "Failed to list users",
      details: error.message
    }, 500);
  }
});

// Debug endpoint to test token validity
app.get("/make-server-7d8b8d5c/debug/token", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    
    if (!authHeader) {
      return c.json({
        error: "No Authorization header provided",
        help: "Add header: Authorization: Bearer YOUR_ACCESS_TOKEN"
      }, 400);
    }

    const accessToken = authHeader.split(" ")[1];
    
    if (!accessToken) {
      return c.json({
        error: "No token found after 'Bearer'",
        header_received: authHeader
      }, 400);
    }

    // Try to decode the token
    try {
      const { data: { user }, error } = await supabaseAdmin.auth.getUser(accessToken);
      
      if (error) {
        return c.json({
          status: "invalid_token",
          error: error.message,
          token_preview: accessToken.substring(0, 50) + "...",
          help: "The token is invalid or expired. Please sign in again."
        }, 401);
      }

      if (!user) {
        return c.json({
          status: "no_user",
          error: "Token is valid but no user found",
          token_preview: accessToken.substring(0, 50) + "..."
        }, 401);
      }

      const isAdmin = user.user_metadata?.role === "admin" || isAdminEmail(user.email || "");

      return c.json({
        status: "valid_token",
        user: {
          id: user.id,
          email: user.email,
          role: user.user_metadata?.role,
          emailVerified: user.user_metadata?.customEmailVerified
        },
        isAdmin: isAdmin,
        adminEmails: ADMIN_EMAILS,
        isEmailInAdminList: isAdminEmail(user.email || ""),
        token_preview: accessToken.substring(0, 50) + "..."
      });

    } catch (decodeError) {
      return c.json({
        status: "decode_error",
        error: decodeError.message,
        token_preview: accessToken.substring(0, 50) + "..."
      }, 500);
    }

  } catch (error) {
    return c.json({
      error: "Unexpected error",
      details: error.message
    }, 500);
  }
});

// ==========================================
// STRIPE PAYMENT ROUTES
// ==========================================

// Get Stripe publishable key
app.get("/make-server-7d8b8d5c/stripe-config", async (c) => {
  try {
    const publishableKey = Deno.env.get("STRIPE_PUBLISHABLE_KEY");
    
    if (!publishableKey) {
      return c.json({ error: "Stripe not configured" }, 500);
    }
    
    return c.json({ publishableKey });
  } catch (error) {
    return c.json({ error: "Failed to fetch Stripe configuration" }, 500);
  }
});

// Create SetupIntent for saving payment method (no charge)
app.post("/make-server-7d8b8d5c/create-setup-intent", async (c) => {
  try {
    const { bookingId, customerEmail, customerName } = await c.req.json();
    
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    
    if (!stripeSecretKey) {
      return c.json({ error: "Stripe not configured" }, 500);
    }

    // Create or retrieve Stripe customer
    const customerResponse = await fetch("https://api.stripe.com/v1/customers", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        email: customerEmail,
        name: customerName,
        "metadata[bookingId]": bookingId
      }).toString()
    });

    const customer = await customerResponse.json();

    if (!customer.id) {
      return c.json({ error: "Failed to create customer" }, 500);
    }

    // Create SetupIntent
    const setupIntentResponse = await fetch("https://api.stripe.com/v1/setup_intents", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        customer: customer.id,
        "metadata[bookingId]": bookingId,
        "payment_method_types[]": "card"
      }).toString()
    });

    const setupIntent = await setupIntentResponse.json();

    if (!setupIntent.client_secret) {
      return c.json({ error: "Failed to create setup intent" }, 500);
    }

    const publishableKey = Deno.env.get("STRIPE_PUBLISHABLE_KEY");

    return c.json({ 
      clientSecret: setupIntent.client_secret,
      customerId: customer.id,
      publishableKey
    });
  } catch (error) {
    return c.json({ error: "Failed to create setup intent", details: error.message }, 500);
  }
});

// Save payment method to booking
app.post("/make-server-7d8b8d5c/save-payment-method", async (c) => {
  try {
    const { bookingId, paymentMethodId } = await c.req.json();

    if (!bookingId || !paymentMethodId) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Get existing booking (using same key format as creation - no prefix)
    const existingBooking = await kv.get(bookingId);
    
    if (!existingBooking) {
      return c.json({ error: "Booking not found" }, 404);
    }

    // Update booking with payment method
    const updatedBooking = {
      ...existingBooking,
      paymentMethodId,
      paymentStatus: "payment_method_saved",
      updatedAt: new Date().toISOString()
    };

    await kv.set(bookingId, updatedBooking);


    return c.json({ 
      success: true,
      message: "Payment method saved successfully"
    });
  } catch (error) {
    return c.json({ error: "Failed to save payment method", details: error.message }, 500);
  }
});

// Charge payment method (admin only)
app.post("/make-server-7d8b8d5c/charge-payment", async (c) => {
  try {
    // Verify admin access
    const accessToken = c.req.header('X-User-Token')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized - Admin access required" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      return c.json({ error: "Unauthorized - Invalid token" }, 401);
    }

    // Check if user is admin
    const userProfile = await kv.get(`user_profile_${user.id}`);
    if (!userProfile || userProfile.role !== 'admin') {
      return c.json({ error: "Unauthorized - Admin access required" }, 403);
    }

    const { bookingId, amount, description } = await c.req.json();

    if (!bookingId || !amount) {
      return c.json({ error: "Missing required fields: bookingId and amount" }, 400);
    }

    // Get booking
    const booking = await kv.get(bookingId);
    
    if (!booking) {
      return c.json({ error: "Booking not found" }, 404);
    }

    if (!booking.paymentMethodId) {
      return c.json({ error: "No payment method saved for this booking" }, 400);
    }

    // Get Stripe secret key
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    
    if (!stripeSecretKey) {
      return c.json({ error: "Stripe not configured" }, 500);
    }

    // Create payment intent with the saved payment method
    const paymentIntentResponse = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        amount: Math.round(amount * 100).toString(), // Convert to cents
        currency: "usd",
        payment_method: booking.paymentMethodId,
        confirm: "true",
        "description": description || `KEPEZ Limo - Booking ${bookingId}`,
        "metadata[bookingId]": bookingId,
        "metadata[customerEmail]": booking.email,
        "metadata[customerName]": booking.name,
        off_session: "true", // Allow charging saved card without customer present
      }).toString()
    });

    const paymentIntent = await paymentIntentResponse.json();

    if (!paymentIntentResponse.ok || paymentIntent.error) {
      
      // Handle specific error types
      let errorMessage = "Payment failed";
      if (paymentIntent.error?.code === 'card_declined') {
        errorMessage = "Card was declined. Please contact the customer for an alternative payment method.";
      } else if (paymentIntent.error?.code === 'insufficient_funds') {
        errorMessage = "Insufficient funds on card. Please contact the customer.";
      } else if (paymentIntent.error?.message) {
        errorMessage = paymentIntent.error.message;
      }
      
      return c.json({ 
        error: errorMessage,
        stripeError: paymentIntent.error 
      }, 400);
    }

    // Update booking with payment status
    const updatedBooking = {
      ...booking,
      paymentStatus: "paid",
      paymentIntentId: paymentIntent.id,
      amountPaid: amount,
      paidAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(bookingId, updatedBooking);


    return c.json({ 
      success: true,
      message: "Payment charged successfully",
      paymentIntentId: paymentIntent.id,
      amount: amount,
      status: paymentIntent.status
    });
  } catch (error) {
    return c.json({ error: "Failed to charge payment", details: error.message }, 500);
  }
});

// ==========================================
// CONTACT FORM ENDPOINT
// ==========================================

app.post("/make-server-7d8b8d5c/contact", async (c) => {
  try {
    const { name, email, phone, message } = await c.req.json();

    if (!name || !email || !message) {
      return c.json({ error: "Name, email, and message are required" }, 400);
    }


    // Send email notification to company email (info@kepez-limo.com)
    if (!RESEND_API_KEY) {
      return c.json({ error: "Email service not configured" }, 500);
    }

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F4C3A; color: white; padding: 30px; text-align: center; }
            .content { background-color: #f9f7f4; padding: 30px; }
            .contact-details { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #0F4C3A; }
            .message-box { background-color: #F9F7F4; border-left: 4px solid #0F4C3A; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📬 New Contact Form Submission</h1>
              <p>${COMPANY_NAME}</p>
            </div>
            
            <div class="content">
              <p><strong>You have received a new message from your website contact form.</strong></p>
              
              <div class="contact-details">
                <h2 style="color: #0F4C3A; margin-top: 0;">Contact Information</h2>
                
                <div class="detail-row">
                  <span class="detail-label">Name:</span> ${name}
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Email:</span> <a href="mailto:${email}">${email}</a>
                </div>
                
                ${phone ? `
                <div class="detail-row">
                  <span class="detail-label">Phone:</span> <a href="tel:${phone}">${phone}</a>
                </div>
                ` : ''}
                
                <div class="detail-row">
                  <span class="detail-label">Submitted:</span> ${new Date().toLocaleString('en-US', { 
                    timeZone: 'America/New_York',
                    dateStyle: 'full',
                    timeStyle: 'short'
                  })}
                </div>
              </div>

              <div class="message-box">
                <h3 style="color: #0F4C3A; margin-top: 0;">Message:</h3>
                <p style="white-space: pre-wrap; margin: 0;">${message}</p>
              </div>

              <p style="margin-top: 30px;"><strong>Reply directly to this email to respond to ${name}.</strong></p>
            </div>
            
            <div class="footer">
              <p>${COMPANY_NAME} | Website Contact Form</p>
              <p>This message was sent from your website contact form</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send to company email (info@kepez-limo.com)
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${COMPANY_NAME} Website <${COMPANY_EMAIL}>`,
        to: ["info@kepez-limo.com"], // Send to your info email
        reply_to: email, // Allow you to reply directly to the customer
        subject: `New Contact Form Message from ${name}`,
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return c.json({ 
        error: "Failed to send message", 
        details: errorData.message 
      }, 500);
    }

    const result = await response.json();

    return c.json({ 
      success: true, 
      message: "Your message has been sent successfully!" 
    });

  } catch (error) {
    return c.json({ 
      error: "Failed to process contact form", 
      details: error.message 
    }, 500);
  }
});

// ==========================================
// APP SETTINGS (ADMIN ONLY)
// ==========================================

// Get app settings (public endpoint - returns settings to all users)
app.get("/make-server-7d8b8d5c/settings", async (c) => {
  try {

    const settings = await kv.get("app_settings");

    if (!settings) {
      // Return default settings if none exist
      const defaultSettings = { paymentCollectionEnabled: false };
      return c.json({ settings: defaultSettings });
    }

    return c.json({ settings });
  } catch (error: any) {
    return c.json({
      error: "Failed to fetch app settings",
      message: error.message
    }, 500);
  }
});

// Update app settings (admin only)
app.post("/make-server-7d8b8d5c/settings", async (c) => {
  try {

    // Check admin authorization
    const userToken = c.req.header("X-User-Token");
    if (!userToken) {
      return c.json({ error: "Unauthorized - No user token" }, 401);
    }

    const adminCheck = await checkAdminAuth(userToken);
    if (!adminCheck.isAdmin) {
      return c.json({
        error: "Unauthorized",
        message: "Admin access required to update settings"
      }, 401);
    }

    const body = await c.req.json();
    const { settings } = body;

    if (!settings) {
      return c.json({ error: "Settings object is required" }, 400);
    }


    // Save settings to KV store
    await kv.set("app_settings", settings);


    return c.json({
      success: true,
      settings
    });
  } catch (error: any) {
    return c.json({
      error: "Failed to update app settings",
      message: error.message
    }, 500);
  }
});

// ==========================================
// KV DATABASE VIEWER (ADMIN ONLY)
// ==========================================

// Get all KV store entries (admin only)
app.get("/make-server-7d8b8d5c/kv/all", async (c) => {
  try {
    
    // Check admin authorization
    const authHeader = c.req.header("Authorization");
    
    const adminCheck = await checkAdminAuth(authHeader);
      isAdmin: adminCheck.isAdmin,
      userId: adminCheck.userId,
      error: adminCheck.error
    });
    
    if (!adminCheck.isAdmin) {
      return c.json({ 
        error: "Unauthorized", 
        message: adminCheck.error || "Admin access required",
        details: `Admin check failed: ${adminCheck.error}`
      }, 401);
    }
    
    
    // Fetch all entries with different common prefixes
    const prefixes = ['booking_', 'user_', 'verification_', 'password_reset_', ''];
    const allEntries: any[] = [];
    const seenKeys = new Set<string>();
    
    for (const prefix of prefixes) {
      try {
        const entries = await kv.getByPrefix(prefix);
        if (entries && Array.isArray(entries)) {
          for (const entry of entries) {
            if (entry && entry.key && !seenKeys.has(entry.key)) {
              seenKeys.add(entry.key);
              allEntries.push(entry);
            }
          }
        }
      } catch (prefixError) {
      }
    }
    
    
    return c.json({ 
      success: true,
      count: allEntries.length,
      entries: allEntries 
    });
  } catch (error) {
    return c.json({ 
      error: "Failed to fetch database", 
      details: error.message,
      stack: error.stack 
    }, 500);
  }
});

// ==========================================
// FLEET MANAGEMENT ENDPOINTS
// ==========================================

// Get all vehicles
app.get("/make-server-7d8b8d5c/fleet", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    // Get all fleet entries from KV store
    const fleetEntries = await kv.getByPrefix("fleet_");
    const vehicles = fleetEntries.map((entry: any) => entry);

    return c.json({ vehicles });
  } catch (error) {
    return c.json({ 
      error: "Failed to fetch fleet", 
      details: error.message 
    }, 500);
  }
});

// Save/Update vehicle
app.post("/make-server-7d8b8d5c/fleet", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const vehicleData = await c.req.json();
    
    if (!vehicleData.id || !vehicleData.name || !vehicleData.category) {
      return c.json({ error: "Missing required fields: id, name, category" }, 400);
    }

    // Save vehicle to KV store
    await kv.set(`fleet_${vehicleData.id}`, vehicleData);

    return c.json({ success: true, vehicle: vehicleData });
  } catch (error) {
    return c.json({ 
      error: "Failed to save vehicle", 
      details: error.message 
    }, 500);
  }
});

// Delete vehicle
app.delete("/make-server-7d8b8d5c/fleet/:id", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const id = c.req.param("id");
    
    // Delete vehicle from KV store
    await kv.del(`fleet_${id}`);

    return c.json({ success: true });
  } catch (error) {
    return c.json({ 
      error: "Failed to delete vehicle", 
      details: error.message 
    }, 500);
  }
});

// ==========================================
// CUSTOMER MANAGEMENT ENDPOINTS
// ==========================================

// Get all customers (registered users + guest bookings)
app.get("/make-server-7d8b8d5c/customers", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    // Get all registered users from Supabase Auth (requires SERVICE_ROLE_KEY)
    const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (authError) {
    }

    // Get all bookings to extract guest customers and booking stats
    const bookingsData = await kv.getByPrefix("booking_");
    const bookings = bookingsData.map((entry: any) => entry);

    // Map to track customers
    const customerMap = new Map<string, any>();

    // Add registered users
    if (authUsers?.users) {
      for (const user of authUsers.users) {
        // Get user profile data from KV store
        const profileData = await kv.get(`user_profile_${user.id}`);
        
        customerMap.set(user.email, {
          id: user.id,
          email: user.email,
          name: profileData?.name || user.user_metadata?.name || user.email.split('@')[0],
          phone: profileData?.phone || user.user_metadata?.phone || null,
          type: 'registered',
          createdAt: user.created_at,
          emailVerified: user.email_confirmed_at ? true : false,
          bookingCount: 0,
          totalSpent: 0,
          lastBooking: null,
        });
      }
    }

    // Process bookings to add guest customers and update stats
    for (const booking of bookings) {
      const email = booking.userEmail;
      
      if (!email) continue;

      if (customerMap.has(email)) {
        // Update existing customer stats
        const customer = customerMap.get(email);
        customer.bookingCount++;
        customer.totalSpent += booking.estimatedPrice || 0;
        
        // Update last booking date
        if (!customer.lastBooking || new Date(booking.pickupDate) > new Date(customer.lastBooking)) {
          customer.lastBooking = booking.pickupDate;
        }
      } else {
        // Add guest customer
        customerMap.set(email, {
          id: booking.userId || `guest_${email}`,
          email: email,
          name: booking.userName || 'Guest Customer',
          phone: booking.userPhone || null,
          type: 'guest',
          createdAt: booking.createdAt,
          emailVerified: false,
          bookingCount: 1,
          totalSpent: booking.estimatedPrice || 0,
          lastBooking: booking.pickupDate,
        });
      }
    }

    // Convert map to array
    const customers = Array.from(customerMap.values()).sort((a, b) => {
      // Sort by last booking date (most recent first), then by created date
      if (a.lastBooking && b.lastBooking) {
        return new Date(b.lastBooking).getTime() - new Date(a.lastBooking).getTime();
      }
      if (a.lastBooking) return -1;
      if (b.lastBooking) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return c.json({ customers });
  } catch (error) {
    return c.json({ 
      error: "Failed to fetch customers", 
      details: error.message 
    }, 500);
  }
});

// Create new customer (registered user)
app.post("/make-server-7d8b8d5c/customers", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const { name, email, phone, password } = await c.req.json();

    if (!name || !email || !password) {
      return c.json({ error: "Name, email, and password are required" }, 400);
    }

    // Create user in Supabase Auth
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: { name, phone },
    });

    if (createError) {
      return c.json({ error: createError.message || "Failed to create user" }, 400);
    }

    // Store profile data in KV store
    await kv.set(`user_profile_${newUser.user.id}`, {
      name,
      phone: phone || null,
      email,
      createdAt: new Date().toISOString(),
    });

    return c.json({ 
      success: true, 
      customer: {
        id: newUser.user.id,
        email,
        name,
        phone,
      }
    });
  } catch (error) {
    return c.json({ 
      error: "Failed to create customer", 
      details: error.message 
    }, 500);
  }
});

// Update customer information
app.put("/make-server-7d8b8d5c/customers/:id", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const customerId = c.req.param("id");
    const { name, phone } = await c.req.json();

    // Get existing profile
    const existingProfile = await kv.get(`user_profile_${customerId}`);

    // Update profile in KV store
    await kv.set(`user_profile_${customerId}`, {
      ...existingProfile,
      name: name || existingProfile?.name,
      phone: phone || existingProfile?.phone || null,
      updatedAt: new Date().toISOString(),
    });

    // Update user metadata in Supabase Auth
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      customerId,
      {
        user_metadata: { name, phone },
      }
    );

    if (updateError) {
      // Continue anyway since KV store was updated
    }

    return c.json({ success: true });
  } catch (error) {
    return c.json({ 
      error: "Failed to update customer", 
      details: error.message 
    }, 500);
  }
});

// Delete customer
app.delete("/make-server-7d8b8d5c/customers/:id", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const customerId = c.req.param("id");

    // Get user email before deletion (needed to find their bookings)
    const { data: userData, error: getUserError } = await supabaseAdmin.auth.admin.getUserById(customerId);
    const userEmail = userData?.user?.email;

    // Delete user from Supabase Auth (if registered user)
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(customerId);

    if (deleteError) {
      // Continue to delete profile data anyway
    }

    // Delete profile from KV store
    await kv.del(`user_profile_${customerId}`);

    // Anonymize bookings for record-keeping and compliance
    if (userEmail) {
      
      // Get all bookings
      const allBookings = await kv.getByPrefix("booking_");
      
      // Find and anonymize bookings matching this customer's email
      let anonymizedCount = 0;
      for (const booking of allBookings) {
        if (booking.email === userEmail) {
          // Anonymize the booking data while keeping the record for business purposes
          const anonymizedBooking = {
            ...booking,
            firstName: "[Deleted User]",
            lastName: "",
            email: `deleted_${Date.now()}_${anonymizedCount}@anonymized.local`,
            phone: "[Redacted]",
            userId: null,
            userName: "[Deleted User]",
            userEmail: `deleted_${Date.now()}_${anonymizedCount}@anonymized.local`,
            userPhone: null,
            deletedCustomer: true,
            deletedAt: new Date().toISOString(),
            originalEmail: null, // Remove original email for privacy
          };
          await kv.set(booking.id, anonymizedBooking);
          anonymizedCount++;
        }
      }
      
      return c.json({ 
        success: true, 
        message: `Customer deleted and ${anonymizedCount} booking(s) anonymized`,
        anonymizedBookings: anonymizedCount 
      });
    }

    return c.json({ success: true });
  } catch (error) {
    return c.json({ 
      error: "Failed to delete customer", 
      details: error.message 
    }, 500);
  }
});

// Delete booking
app.delete("/make-server-7d8b8d5c/bookings/:id", async (c) => {
  try {
    const userToken = getUserTokenFromHeaders(c);
    
    if (!userToken) {
      return c.json({ error: "No authentication token provided" }, 401);
    }
    
    const adminCheck = await checkAdminAuth(`Bearer ${userToken}`);

    if (!adminCheck.isAdmin) {
      return c.json({ error: adminCheck.error || "Unauthorized" }, 401);
    }

    const bookingId = c.req.param("id");

    // Get booking before deletion (needed for email and logging)
    const booking = await kv.get(bookingId);

    if (!booking) {
      return c.json({ error: "Booking not found" }, 404);
    }

    // Send cancellation email to customer (non-blocking)
    sendCancellationEmail(booking)
      .then((result) => {
        if (result.success) {
        } else {
        }
      })
      .catch((err) => {
      });

    // Delete booking from KV store
    await kv.del(bookingId);

    // Note: Customer stats will be recalculated when the customer list is loaded next time
    // Guest customers with no remaining bookings will automatically disappear from the customer list

    return c.json({ 
      success: true,
      message: `Booking deleted successfully. Cancellation email sent to customer.` 
    });
  } catch (error) {
    return c.json({ 
      error: "Failed to delete booking", 
      details: error.message 
    }, 500);
  }
});

// ==========================================
// REVIEWS ENDPOINTS
// ==========================================

// Get all approved reviews (public endpoint)
app.get("/make-server-7d8b8d5c/reviews", async (c) => {
  try {

    const reviewsData = await kv.getByPrefix("review_");
    const reviews = reviewsData
      .filter((entry: any) => entry.approved === true)
      .map((entry: any) => ({
        id: entry.id,
        bookingId: entry.bookingId,
        customerName: entry.customerName,
        customerEmail: entry.customerEmail,
        rating: entry.rating,
        comment: entry.comment,
        createdAt: entry.createdAt,
      }))
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());


    return c.json({ reviews });
  } catch (error: any) {
    return c.json({
      error: "Failed to fetch reviews",
      message: error.message
    }, 500);
  }
});

// Submit a new review
app.post("/make-server-7d8b8d5c/reviews", async (c) => {
  try {

    const body = await c.req.json();
    const { bookingId, customerName, customerEmail, rating, comment } = body;

    // Validate required fields
    if (!bookingId || !customerName || !customerEmail || !rating || !comment) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return c.json({ error: "Rating must be between 1 and 5" }, 400);
    }

    // Check if booking exists
    const booking = await kv.get(bookingId);
    if (!booking) {
      return c.json({ error: "Booking not found" }, 404);
    }

    // Check if review already exists for this booking
    const existingReviews = await kv.getByPrefix("review_");
    const existingReview = existingReviews.find((entry: any) => entry.bookingId === bookingId);
    if (existingReview) {
      return c.json({ error: "Review already submitted for this booking" }, 400);
    }

    // Create review
    const reviewId = `review_${crypto.randomUUID()}`;
    const review = {
      id: reviewId,
      bookingId,
      customerName,
      customerEmail,
      rating: parseInt(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      approved: true, // Auto-approve for now (can add admin approval later)
    };

    await kv.set(reviewId, review);


    return c.json({
      success: true,
      review,
    });
  } catch (error: any) {
    return c.json({
      error: "Failed to create review",
      message: error.message
    }, 500);
  }
});

// Get review for a specific booking
app.get("/make-server-7d8b8d5c/reviews/:bookingId", async (c) => {
  try {
    const bookingId = c.req.param("bookingId");

    const reviewsData = await kv.getByPrefix("review_");
    const review = reviewsData.find((entry: any) => entry.bookingId === bookingId);

    if (!review) {
      return c.json({ review: null });
    }

    return c.json({ review });
  } catch (error: any) {
    return c.json({
      error: "Failed to fetch review",
      message: error.message
    }, 500);
  }
});

Deno.serve(app.fetch);