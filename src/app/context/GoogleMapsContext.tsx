import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface GoogleMapsContextType {
  isLoaded: boolean;
  loadError: Error | null;
}

const GoogleMapsContext = createContext<GoogleMapsContextType>({
  isLoaded: false,
  loadError: null,
});

export function useGoogleMaps() {
  return useContext(GoogleMapsContext);
}

interface GoogleMapsProviderProps {
  children: ReactNode;
}

export function GoogleMapsProvider({ children }: GoogleMapsProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);

  useEffect(() => {
    const loadGoogleMaps = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

      if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
        // Google Maps API key not configured - autocomplete will be disabled
        // Address fields will work as regular text inputs
        // To enable autocomplete: Get an API key from https://console.cloud.google.com/
        setLoadError(new Error('API key not configured'));
        return;
      }

      // Check if Google Maps is already loaded
      if (window.google && window.google.maps && window.google.maps.places) {
        console.log('✅ Google Maps already loaded');
        setIsLoaded(true);
        return;
      }

      try {
        // Load the Google Maps script dynamically
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;

        script.onload = () => {
          // Wait a bit for the places library to fully initialize
          const checkPlaces = setInterval(() => {
            if (window.google && window.google.maps && window.google.maps.places) {
              clearInterval(checkPlaces);
              setIsLoaded(true);
              console.log('✅ Google Maps loaded successfully');
            }
          }, 100);

          // Timeout after 5 seconds
          setTimeout(() => {
            clearInterval(checkPlaces);
            if (!isLoaded) {
              const error = new Error('Google Maps Places library failed to initialize');
              setLoadError(error);
              console.error('❌ Error loading Google Maps Places:', error);
            }
          }, 5000);
        };

        script.onerror = () => {
          const error = new Error('Failed to load Google Maps script');
          setLoadError(error);
          console.error('❌ Error loading Google Maps:', error);
        };

        document.head.appendChild(script);
      } catch (error) {
        setLoadError(error as Error);
        console.error('❌ Error loading Google Maps:', error);
      }
    };

    loadGoogleMaps();
  }, []);

  return (
    <GoogleMapsContext.Provider value={{ isLoaded, loadError }}>
      {children}
    </GoogleMapsContext.Provider>
  );
}