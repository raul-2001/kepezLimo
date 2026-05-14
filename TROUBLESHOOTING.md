# Troubleshooting Guide

## ✅ Fixed: "@googlemaps/js-api-loader Loader class deprecated" Error

### Error Message
```
[@googlemaps/js-api-loader]: The Loader class is no longer available in this version.
Please use the new functional API: setOptions() and importLibrary().
```

### Solution
Removed the `@googlemaps/js-api-loader` dependency and switched to loading Google Maps script directly. This approach is more reliable and compatible.

**Key Changes**:
1. ✅ Removed `@googlemaps/js-api-loader` dependency
2. ✅ Updated `/src/app/context/GoogleMapsContext.tsx` to load script directly
3. ✅ Deleted `/src/app/utils/googleMapsLoader.ts` (no longer needed)
4. ✅ Simplified App.tsx imports

**Benefits**:
- More reliable loading
- No version compatibility issues
- Smaller bundle size
- Direct Google Maps integration

---

## ✅ Fixed: "Google Maps Places API library must be loaded" Error

### Error Message
```
💡 use-places-autocomplete: Google Maps Places API library must be loaded.
See: https://github.com/wellyshen/use-places-autocomplete#load-the-library
```

### Solution
Created `GoogleMapsContext` to properly manage Google Maps loading state. The autocomplete components now wait for the library to load before initializing.

**Key Changes**:
1. ✅ Created `/src/app/context/GoogleMapsContext.tsx` - Manages loading state
2. ✅ Updated `/src/app/App.tsx` - Wraps app with GoogleMapsProvider
3. ✅ Updated `/src/app/components/AddressAutocomplete.tsx` - Waits for library to load
4. ✅ Added `initOnMount: false` to prevent premature initialization
5. ✅ Input fields show "Loading..." until Google Maps is ready

**What happens now**:
1. App loads → GoogleMapsProvider starts loading Google Maps
2. Address fields show "Loading..." placeholder
3. Once loaded → Fields become active with autocomplete
4. If loading fails → Fields remain as regular text inputs

---

## ✅ Fixed: CSS Loading Error

### Error Message
```
TypeError: error loading dynamically imported module: 
https://app-*.makeproxy-c.figma.site/src/styles/index.css?t=*
```

### Solution
Created the missing `/src/styles/fonts.css` file. All CSS imports now load correctly.

---

## Common Issues & Solutions

### 1. Google Maps Autocomplete Not Working

**Symptom**: No address suggestions appear when typing

**Solutions**:
1. ✅ Check API key is set in `/src/app/utils/googleMapsLoader.ts`
2. ✅ Verify Maps JavaScript API and Places API are enabled in Google Cloud Console
3. ✅ Check browser console for API errors
4. ✅ Ensure billing is enabled on your Google Cloud account

**Quick Test**:
```javascript
// Open browser console and run:
console.log(window.google); // Should show Google object, not undefined
```

---

### 2. TypeScript Errors

**Symptom**: Red squiggly lines in VS Code

**Solutions**:
1. Install dependencies: `npm install`
2. Restart TypeScript server: Press `Cmd+Shift+P` → "TypeScript: Restart TS Server"
3. Check package versions match `package.json`

---

### 3. Build Errors

**Symptom**: `npm run build` fails

**Common Fixes**:
1. Clear node_modules: `rm -rf node_modules package-lock.json && npm install`
2. Check Vite config at `/vite.config.ts`
3. Verify all imports use correct paths

---

### 4. Autocomplete Dropdown Not Visible

**Symptom**: Addresses load but dropdown is hidden

**Solutions**:
1. Check z-index in `/src/app/components/AddressAutocomplete.tsx` (should be `z-50`)
2. Verify parent containers don't have `overflow: hidden`
3. Check for CSS conflicts with `position: absolute`

**Quick Fix**:
```tsx
// In AddressAutocomplete.tsx, increase z-index:
<ul className="absolute z-[9999] w-full ...">
```

---

### 5. API Key Exposed in Browser

**Symptom**: API key visible in browser DevTools

**Solution**: This is **normal** for client-side JavaScript. Protect your key using:

1. **API Restrictions** (most important):
   - Google Cloud Console → Credentials
   - Edit API key
   - Set HTTP referrer restrictions (e.g., `*.yourdomain.com/*`)

2. **API Limitations**:
   - Restrict to only: Maps JavaScript API, Places API

3. **Usage Quotas**:
   - Set up billing alerts
   - Monitor usage daily

**Note**: Never use server API keys on the client!

---

### 6. Autocomplete Shows Wrong Location

**Symptom**: Suggestions are for wrong country/region

**Solution**: Add location bias in `/src/app/components/AddressAutocomplete.tsx`:

```typescript
const {
  ready,
  value: inputValue,
  suggestions: { status, data },
  setValue,
  clearSuggestions,
} = usePlacesAutocomplete({
  requestOptions: {
    // Restrict to USA
    componentRestrictions: { country: 'us' },
    
    // Or bias to Washington DC area
    location: { lat: 38.9072, lng: -77.0369 },
    radius: 50000, // 50km
  },
  debounce: 300,
});
```

---

### 7. Slow Autocomplete Response

**Symptom**: Suggestions take too long to appear

**Solutions**:
1. ✅ Increase debounce (currently 300ms):
   ```typescript
   debounce: 500, // Wait 500ms before API call
   ```

2. ✅ Check internet connection
3. ✅ Verify Google Maps API status: [status.cloud.google.com](https://status.cloud.google.com)

---

### 8. Console Warnings About React Keys

**Symptom**: "Each child in a list should have a unique key prop"

**Solution**: Already fixed! Each suggestion uses `place_id` as key:
```typescript
<li key={place_id} ...>
```

---

### 9. Form Doesn't Submit

**Symptom**: Clicking "Book a Ride" does nothing

**Possible Causes**:
1. Missing form fields
2. Validation failed

**Check**:
- Open browser console (F12)
- Look for alert messages
- Verify all required fields are filled

---

### 10. Mobile Issues

**Symptom**: Autocomplete doesn't work on mobile

**Solutions**:
1. Test on actual device (not just responsive mode)
2. Check touch events work
3. Verify dropdown is scrollable on small screens

**Quick Test**:
```css
/* Add to AddressAutocomplete.tsx if needed */
<ul className="... touch-manipulation overscroll-contain">
```

---

## Development Tips

### Hot Reload Not Working
```bash
# Restart dev server
npm run dev
```

### Clear Browser Cache
```
Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Check Console for Errors
```
Press F12 → Console tab
```

### Test Autocomplete Without API Key
The component gracefully disables if Google Maps fails to load. Users can still type addresses manually.

---

## Need More Help?

### Check These Files
1. `/AUTOCOMPLETE_SETUP.md` - Google Maps setup guide
2. `/BUTTON_DIFFERENCES.md` - Button functionality reference
3. Browser Console (F12) - Real-time errors

### Useful Commands
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Check package versions
npm list use-places-autocomplete
npm list @googlemaps/js-api-loader
```

---

**Last Updated**: December 24, 2024
**Status**: All systems operational ✅