
import { supabase } from './supabaseClient';
import { User, Application } from '../types';

/**
 * Service to handle interaction with Supabase and External Government Webhooks
 * Includes Offline Caching Logic using localStorage
 */

const CACHE_KEYS = {
  USER: 'sudan_passport_user',
  APPS: 'sudan_passport_apps',
  TIMESTAMP: 'sudan_passport_cache_time'
};

// Helper: Check connectivity
const isOnline = () => navigator.onLine;

// 1. Authenticate or Register User with Strict Uniqueness Checks
export const authenticateUser = async (nin: string, phone: string): Promise<User | null> => {
  try {
    // A. Check if user exists (Login)
    const { data: existingUser, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('nin', nin)
      .single();

    if (existingUser) {
      // Security Check: Verify phone matches NIN owner
      if (existingUser.phone !== phone) {
        alert("تنبيه أمني: هذا الرقم الوطني مسجل برقم هاتف مختلف. يرجى مراجعة الدعم الفني.");
        return null;
      }
      
      const user: User = {
        id: existingUser.id,
        name: existingUser.full_name || 'مواطن سوداني',
        nin: existingUser.nin,
        phone: existingUser.phone,
        passportNumber: existingUser.passport_number,
        isDarkMode: existingUser.is_dark_mode || false // Fetch preference
      };
      
      // Update Cache
      localStorage.setItem(CACHE_KEYS.USER, JSON.stringify(user));
      return user;
    }

    // B. Register New User (Strict Check)
    // Supabase constraints (UNIQUE) will fail if NIN exists but wasn't found (race condition)
    // or if Phone is used differently.
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert([
        { 
          nin, 
          phone, 
          full_name: 'مواطن جديد', 
          passport_number: null,
          is_dark_mode: false
        }
      ])
      .select()
      .single();

    if (createError) {
      if (createError.code === '23505') { // Postgres Unique Violation
        alert("خطأ: هذا الرقم الوطني أو رقم الهاتف مسجل بالفعل في النظام.");
      } else {
        console.error("Registration Error:", createError);
        alert("حدث خطأ أثناء التسجيل. يرجى المحاولة لاحقاً.");
      }
      return null;
    }
    
    const user: User = {
      id: newUser.id,
      name: newUser.full_name,
      nin: newUser.nin,
      phone: newUser.phone,
      isDarkMode: false
    };

    localStorage.setItem(CACHE_KEYS.USER, JSON.stringify(user));
    return user;

  } catch (error) {
    console.error("Auth Exception:", error);
    // Fallback: Try to load from cache if offline
    if (!isOnline()) {
       const cached = localStorage.getItem(CACHE_KEYS.USER);
       if (cached) return JSON.parse(cached);
    }
    return null;
  }
};

// New: Update User Theme Preference
export const updateUserTheme = async (userId: string, isDark: boolean) => {
  // 1. Update Cache Immediately
  const cachedStr = localStorage.getItem(CACHE_KEYS.USER);
  if (cachedStr) {
    const user = JSON.parse(cachedStr);
    user.isDarkMode = isDark;
    localStorage.setItem(CACHE_KEYS.USER, JSON.stringify(user));
  }

  // 2. Update Supabase if online
  if (isOnline()) {
    try {
      const { error } = await supabase
        .from('users')
        .update({ is_dark_mode: isDark })
        .eq('id', userId);
      
      if (error) console.warn("Failed to sync theme preference:", error.message);
    } catch (err) {
      console.warn("Theme sync exception:", err);
    }
  }
};

// 2. Fetch User Applications with Offline Support
export const getUserApplications = async (userId: string): Promise<Application[]> => {
  // Try to return cached data immediately for speed
  const cachedApps = localStorage.getItem(CACHE_KEYS.APPS);
  
  if (!isOnline() && cachedApps) {
    return JSON.parse(cachedApps);
  }

  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const apps = data.map((app: any) => ({
      id: app.id,
      type: app.type,
      status: app.status,
      date: new Date(app.created_at).toISOString().split('T')[0],
      trackingId: app.tracking_id
    }));

    // Update Cache
    localStorage.setItem(CACHE_KEYS.APPS, JSON.stringify(apps));
    localStorage.setItem(CACHE_KEYS.TIMESTAMP, Date.now().toString());

    return apps;

  } catch (error) {
    console.error("Fetch Apps Error:", error);
    // If API fails, return cache even if online (graceful degradation)
    if (cachedApps) return JSON.parse(cachedApps);
    return [];
  }
};

// 3. Create New Application
export const createPassportApplication = async (userId: string, type: 'NEW' | 'RENEWAL', paymentDetails: any): Promise<Application | null> => {
  if (!isOnline()) {
    alert("عذراً، يجب توفر اتصال بالإنترنت لإرسال الطلب.");
    return null;
  }

  try {
    const trackingId = `SD-${Math.floor(Math.random() * 1000000)}`; // Increased range for uniqueness
    
    const { data, error } = await supabase
      .from('applications')
      .insert([
        {
          user_id: userId,
          type: type,
          status: 'PENDING',
          tracking_id: trackingId
        }
      ])
      .select()
      .single();

    if (error) throw error;

    await triggerGovernmentWebhook({
      tracking_id: trackingId,
      user_id: userId,
      request_type: type,
      payment_status: 'PAID',
      timestamp: new Date().toISOString()
    });

    const newApp: Application = {
      id: data.id,
      type: data.type,
      status: data.status,
      date: new Date(data.created_at).toISOString().split('T')[0],
      trackingId: data.tracking_id
    };

    // Update local cache manually
    const cachedApps = localStorage.getItem(CACHE_KEYS.APPS);
    const currentApps = cachedApps ? JSON.parse(cachedApps) : [];
    localStorage.setItem(CACHE_KEYS.APPS, JSON.stringify([newApp, ...currentApps]));

    return newApp;

  } catch (error) {
    console.error("Create App Error:", error);
    return null;
  }
};

const triggerGovernmentWebhook = async (payload: any) => {
  console.log("🚀 [WEBHOOK] Syncing with MOI Sudan...", payload);
  return true;
};
