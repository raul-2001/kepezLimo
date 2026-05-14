import { apiEndpoint, env } from '../../lib/env';

export interface AppSettings {
  paymentCollectionEnabled: boolean;
  vehicleTypes: {
    sedan: boolean;
    suv: boolean;
    van: boolean;
  };
}

const SETTINGS_KEY = 'app_settings';

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const response = await fetch(
      `${apiEndpoint}/settings`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${env.supabase.anonKey}`,
        },
      }
    );

    if (!response.ok) {
      console.error('Failed to fetch app settings');
      return {
        paymentCollectionEnabled: false,
        vehicleTypes: { sedan: false, suv: true, van: false }
      }; // Default: only SUV enabled
    }

    const data = await response.json();
    const settings = data.settings || {};

    // Ensure vehicleTypes exists with defaults
    return {
      paymentCollectionEnabled: settings.paymentCollectionEnabled || false,
      vehicleTypes: {
        sedan: settings.vehicleTypes?.sedan || false,
        suv: settings.vehicleTypes?.suv !== undefined ? settings.vehicleTypes.suv : true,
        van: settings.vehicleTypes?.van || false
      }
    };
  } catch (error) {
    console.error('Error fetching app settings:', error);
    return {
      paymentCollectionEnabled: false,
      vehicleTypes: { sedan: false, suv: true, van: false }
    };
  }
}

export async function updateAppSettings(settings: AppSettings): Promise<boolean> {
  try {
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      console.error('No access token found');
      return false;
    }

    const response = await fetch(
      `${apiEndpoint}/settings`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.supabase.anonKey}`,
          'X-User-Token': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ settings }),
      }
    );

    if (!response.ok) {
      console.error('Failed to update app settings');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating app settings:', error);
    return false;
  }
}
