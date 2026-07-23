import type { User, Session } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  display_name: string | null;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
}
