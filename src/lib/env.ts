import { projectId as _projectId, publicAnonKey as _publicAnonKey } from '../../utils/supabase/info';

export const env = {
  supabase: {
    projectId: import.meta.env.VITE_SUPABASE_PROJECT_ID || _projectId,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || _publicAnonKey,
    functionName: import.meta.env.VITE_SUPABASE_FUNCTION_NAME || 'make-server-7d8b8d5c',
  },
  googleMaps: {
    apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  },
};

export const supabaseUrl = `https://${env.supabase.projectId}.supabase.co`;
export const apiEndpoint = `${supabaseUrl}/functions/v1/${env.supabase.functionName}`;
