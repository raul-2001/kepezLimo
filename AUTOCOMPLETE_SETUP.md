# Google Places Autocomplete Setup Guide

## ✅ Installation Complete

The following package has been installed:
- `use-places-autocomplete` - React hook for Google Places Autocomplete

**Note**: We no longer use `@googlemaps/js-api-loader` - the Google Maps script is loaded directly for better compatibility.

## 🔑 Get Your Google Maps API Key

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable billing (required for Google Maps Platform)

### Step 2: Enable APIs
1. Go to **APIs & Services** → **Library**
2. Search for and enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Geocoding API** (optional, for lat/lng conversion)

### Step 3: Create API Key
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **API Key**
3. Copy your API key
4. **IMPORTANT**: Click **Restrict Key** to add security:
   - Set **Application restrictions** (HTTP referrers for web)
   - Set **API restrictions** to only allow:
     - Maps JavaScript API
     - Places API
     - Geocoding API

### Step 4: Add API Key to Your Project
1. Open `/src/app/context/GoogleMapsContext.tsx`
2. Replace `'YOUR_GOOGLE_MAPS_API_KEY_HERE'` with your actual API key

```typescript
const apiKey = 'AIzaSyD...your-actual-key-here'; // ← Replace this
```

## 🚀 How It Works

### Components Updated
All address input fields now use autocomplete:

1. **Hero Section** (`/src/app/components/Hero.tsx`)
   - Pickup Location
   - Drop-off Location

2. **Fleet Section** (`/src/app/components/Fleet.tsx`)
   - Pickup Location (filter form)

3. **Quote Modal** (`/src/app/components/QuoteModal.tsx`)
   - Pickup Location
   - Drop-off Location

### User Experience
When users start typing in an address field:
1. Google Places API suggests real addresses
2. Suggestions appear in a dropdown
3. Clicking a suggestion auto-fills the field
4. The full address is saved to form state

### Features
- ✅ Real-time address suggestions
- ✅ Debounced API calls (300ms delay)
- ✅ Beautiful dropdown UI matching your brand
- ✅ Geocoding support (lat/lng extraction)
- ✅ Mobile-responsive

## 📂 Files Created/Modified

### New Files
- `/src/app/components/AddressAutocomplete.tsx` - Reusable autocomplete component
- `/src/app/utils/googleMapsLoader.ts` - Google Maps loader utility

### Modified Files
- `/src/app/App.tsx` - Loads Google Maps on mount
- `/src/app/components/Hero.tsx` - Uses AddressAutocomplete
- `/src/app/components/Fleet.tsx` - Uses AddressAutocomplete
- `/src/app/components/QuoteModal.tsx` - Uses AddressAutocomplete

## 🎨 Customization

### Change Autocomplete Region/Country
Edit `/src/app/components/AddressAutocomplete.tsx`:

```typescript
const {
  ready,
  value: inputValue,
  suggestions: { status, data },
  setValue,
  clearSuggestions,
} = usePlacesAutocomplete({
  requestOptions: {
    componentRestrictions: { country: 'us' }, // Restrict to USA
    // OR
    location: { lat: 38.9072, lng: -77.0369 }, // Washington DC
    radius: 50000, // 50km radius
  },
  debounce: 300,
});
```

### Styling
The autocomplete dropdown uses your brand colors:
- Hover: `#F9F7F4` (cream)
- Icons: `#0F4C3A` (dark teal)
- Border: `#E5E7EB` (gray-200)

## 💰 Pricing

### Google Maps Platform Costs
- **First $200/month**: FREE (Monthly credit)
- **After $200**:
  - Place Autocomplete - Per Request: $2.83 per 1000
  - Place Details: $17 per 1000 (if you need full details)
  - Geocoding: $5 per 1000 (if you use lat/lng)

**Typical Usage**:
- Small website (~1000 searches/month): FREE
- Medium traffic (~5000 searches/month): $15-20/month
- High traffic (~10,000 searches/month): $30-50/month

### Set Up Billing Alerts
1. Go to Google Cloud Console → **Billing**
2. Set up **Budget Alerts** at $50, $100, $150
3. You'll get email notifications before hitting limits

## 🔒 Security Best Practices

### ✅ DO
- Restrict API key to your domain
- Enable only required APIs
- Set up billing alerts
- Monitor usage in Google Cloud Console

### ❌ DON'T
- Commit API key to public GitHub repos
- Share API key in screenshots
- Leave API key unrestricted
- Use same key for dev/staging/production

### Production Deployment
For production, use environment variables:

```typescript
// .env file
VITE_GOOGLE_MAPS_API_KEY=your_production_key_here

// googleMapsLoader.ts
const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
```

## 🧪 Testing

### Without API Key
The component will gracefully disable if no API key:
- Input fields remain functional
- Users can still type addresses manually
- No autocomplete dropdown appears

### With API Key
1. Type "1600 Pennsylv" → Should suggest "1600 Pennsylvania Avenue"
2. Type "Reagan Airp" → Should suggest "Ronald Reagan Washington National Airport"
3. Select suggestion → Should auto-fill complete address

## 📞 Support

If you encounter issues:
1. Check browser console for API errors
2. Verify API key is active in Google Cloud Console
3. Ensure Places API is enabled
4. Check domain restrictions match your URL

---

**Created**: December 24, 2024
**Status**: Ready for API key integration