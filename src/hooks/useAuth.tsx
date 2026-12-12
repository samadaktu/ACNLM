import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Profile, UserRole, isStaffRole } from '../types';
import { libraryStore } from '../lib/store/libraryStore';
import { supabase, isConfigured } from '../lib/supabase/client';
import { getAllowedEmailDomains, isAllowedCollegeEmail } from '../lib/utils';
import type { User as SupabaseAuthUser } from '@supabase/supabase-js';

interface AuthResult {
  success: boolean;
  error?: string;
  role?: UserRole;
  requiresEmailConfirmation?: boolean;
}

interface AuthContextType {
  user: Profile | null;
  role: UserRole | 'visitor';
  isAdmin: boolean;
  isLibrarian: boolean;
  isSuperAdmin: boolean;
  isStudent: boolean;
  isLoadingAuth: boolean;
  isSupabaseAuth: boolean;
  login: (email: string, password?: string) => Promise<AuthResult>;
  signup: (
    profileData: Omit<Profile, 'id' | 'role' | 'created_at' | 'updated_at'>,
    password?: string
  ) => Promise<AuthResult>;
  logout: () => Promise<void> | void;
  switchDemoUser: (userId: string) => void;
  availableDemoUsers: Profile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_ID_KEY = 'reading_room_active_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(() => {
    if (isConfigured) return null;
    const savedId = localStorage.getItem(CURRENT_USER_ID_KEY);
    if (savedId) {
      const found = libraryStore.getProfileById(savedId);
      if (found) return found;
    }
    const defaultStudent = libraryStore.getProfiles().find((p) => p.role === 'student');
    return defaultStudent || null;
  });

  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(isConfigured);

  const loadOrCreateSupabaseProfile = useCallback(async (authUser: SupabaseAuthUser): Promise<Profile | null> => {
    if (!supabase) return null;

    const { data: existing, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (existing && !error) {
      return existing as Profile;
    }

    // Fallback: create profile row if trigger hasn't created it yet
    const meta = authUser.user_metadata || {};
    const fallbackProfile = {
      id: authUser.id,
      full_name: meta.full_name || authUser.email?.split('@')[0] || 'Student',
      mobile: meta.mobile || '',
      email: authUser.email || '',
      course_branch: meta.course_branch || 'Computer Science & Engineering',
      year_semester: meta.year_semester || 'Year 1, Sem 1',
      roll_number: meta.roll_number || null,
      role: 'student' as const,
    };

    const { data: inserted, error: insertErr } = await supabase
      .from('profiles')
      .upsert(fallbackProfile, { onConflict: 'id' })
      .select('*')
      .single();

    if (inserted && !insertErr) {
      return inserted as Profile;
    }

    // In-memory fallback so session remains usable even before SQL tables are seeded
    return {
      ...fallbackProfile,
      roll_number: fallbackProfile.roll_number || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }, []);

  useEffect(() => {
    if (!isConfigured || !supabase) {
      const handleChange = () => {
        if (user) {
          const refreshed = libraryStore.getProfileById(user.id);
          if (refreshed) setUser(refreshed);
        }
      };
      libraryStore.addEventListener('change', handleChange);
      return () => libraryStore.removeEventListener('change', handleChange);
    }

    let mounted = true;

    const bootstrapSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase!.auth.getSession();

        if (!mounted) return;
        if (session?.user) {
          const profile = await loadOrCreateSupabaseProfile(session.user);
          if (mounted) {
            setUser(profile);
            await libraryStore.syncWithSupabase(profile);
          }
        } else {
          setUser(null);
          await libraryStore.syncWithSupabase(null);
        }
      } finally {
        if (mounted) setIsLoadingAuth(false);
      }
    };

    void bootstrapSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = await loadOrCreateSupabaseProfile(session.user);
        if (mounted) {
          setUser(profile);
          void libraryStore.syncWithSupabase(profile);
        }
      } else {
        setUser(null);
        void libraryStore.syncWithSupabase(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadOrCreateSupabaseProfile]);

  const login = async (email: string, password?: string): Promise<AuthResult> => {
    if (isConfigured && supabase) {
      if (!password) {
        return { success: false, error: 'Please enter your password.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        return { success: false, error: error?.message || 'Invalid email or password.' };
      }

      const profile = await loadOrCreateSupabaseProfile(data.user);
      setUser(profile);
      await libraryStore.syncWithSupabase(profile);
      return { success: true, role: profile?.role || 'student' };
    }

    // Demo offline fallback
    const found = libraryStore.getProfiles().find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      return { success: false, error: 'No account found with this college email address.' };
    }
    setUser(found);
    localStorage.setItem(CURRENT_USER_ID_KEY, found.id);
    return { success: true, role: found.role };
  };

  const signup = async (
    profileData: Omit<Profile, 'id' | 'role' | 'created_at' | 'updated_at'>,
    password?: string
  ): Promise<AuthResult> => {
    if (!isAllowedCollegeEmail(profileData.email)) {
      const allowed = getAllowedEmailDomains().map((d) => `@${d}`).join(' or ');
      return {
        success: false,
        error: `Registration is restricted to ACN students only (${allowed}).`,
      };
    }

    if (isConfigured && supabase) {
      if (!password || password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long.' };
      }

      const { data, error } = await supabase.auth.signUp({
        email: profileData.email.trim(),
        password,
        options: {
          data: {
            full_name: profileData.full_name,
            mobile: profileData.mobile,
            course_branch: profileData.course_branch,
            year_semester: profileData.year_semester,
            roll_number: profileData.roll_number || '',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user && !data.session) {
        return {
          success: true,
          requiresEmailConfirmation: true,
        };
      }

      if (data.user && data.session) {
        const profile = await loadOrCreateSupabaseProfile(data.user);
        setUser(profile);
        await libraryStore.syncWithSupabase(profile);
      }

      return { success: true, role: 'student' };
    }

    // Demo offline fallback
    const existing = libraryStore
      .getProfiles()
      .find((p) => p.email.toLowerCase() === profileData.email.toLowerCase());
    if (existing) {
      return { success: false, error: 'An account is already registered with this email.' };
    }

    const newProfile: Profile = {
      ...profileData,
      id: crypto.randomUUID(),
      role: 'student',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    libraryStore.saveProfile(newProfile);
    setUser(newProfile);
    localStorage.setItem(CURRENT_USER_ID_KEY, newProfile.id);
    return { success: true, role: 'student' };
  };

  const logout = async () => {
    if (isConfigured && supabase) {
      await supabase.auth.signOut();
      setUser(null);
      await libraryStore.syncWithSupabase(null);
      return;
    }

    setUser(null);
    localStorage.removeItem(CURRENT_USER_ID_KEY);
  };

  const switchDemoUser = (userId: string) => {
    if (isConfigured) return;
    const found = libraryStore.getProfileById(userId);
    if (found) {
      setUser(found);
      localStorage.setItem(CURRENT_USER_ID_KEY, found.id);
    }
  };

  const role = user ? user.role : 'visitor';
  const isSuperAdmin = user?.role === 'super_admin';
  const isLibrarian = user?.role === 'librarian';
  const isAdmin = isStaffRole(user?.role);
  const isStudent = user?.role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isLibrarian,
        isSuperAdmin,
        isStudent,
        isLoadingAuth,
        isSupabaseAuth: isConfigured,
        login,
        signup,
        logout,
        switchDemoUser,
        availableDemoUsers: isConfigured ? [] : libraryStore.getProfiles(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
