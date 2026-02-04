import { createBrowserClient } from '@supabase/ssr'

export interface Database {
  public: {
    Tables: {
      families: {
        Row: {
          id: string
          name: string
          slug: string
          description_ar: string | null
          description_en: string | null
          origin_city: string | null
          origin_country: string | null
          logo_url: string | null
          root_person_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description_ar?: string | null
          description_en?: string | null
          origin_city?: string | null
          origin_country?: string | null
          logo_url?: string | null
          root_person_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description_ar?: string | null
          description_en?: string | null
          origin_city?: string | null
          origin_country?: string | null
          logo_url?: string | null
          root_person_id?: string | null
          updated_at?: string
        }
      }
      app_users: {
        Row: {
          id: string
          family_id: string
          role: 'super_admin' | 'admin' | 'user'
          full_name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          family_id: string
          role: 'super_admin' | 'admin' | 'user'
          full_name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          role?: 'super_admin' | 'admin' | 'user'
          full_name?: string
          updated_at?: string
        }
      }
      persons: {
        Row: {
          id: string
          family_id: string
          full_name: string
          gender: 'male' | 'female'
          birth_date: string | null
          death_date: string | null
          bio_ar: string | null
          bio_en: string | null
          occupation: string | null
          phone: string | null
          is_core_family: boolean
          photo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          full_name: string
          gender: 'male' | 'female'
          birth_date?: string | null
          death_date?: string | null
          bio_ar?: string | null
          bio_en?: string | null
          occupation?: string | null
          phone?: string | null
          is_core_family?: boolean
          photo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          full_name?: string
          gender?: 'male' | 'female'
          birth_date?: string | null
          death_date?: string | null
          bio_ar?: string | null
          bio_en?: string | null
          occupation?: string | null
          phone?: string | null
          is_core_family?: boolean
          photo_url?: string | null
          updated_at?: string
        }
      }
      family_units: {
        Row: {
          id: string
          family_id: string
          partner1_id: string
          partner2_id: string | null
          marriage_date: string | null
          notes_ar: string | null
          notes_en: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          partner1_id: string
          partner2_id?: string | null
          marriage_date?: string | null
          notes_ar?: string | null
          notes_en?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          partner1_id?: string
          partner2_id?: string | null
          marriage_date?: string | null
          notes_ar?: string | null
          notes_en?: string | null
          updated_at?: string
        }
      }
      family_children: {
        Row: {
          id: string
          family_id: string
          family_unit_id: string
          child_id: string
          relationship_type: 'biological' | 'adopted' | 'step'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          family_unit_id: string
          child_id: string
          relationship_type: 'biological' | 'adopted' | 'step'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          family_unit_id?: string
          child_id?: string
          relationship_type?: 'biological' | 'adopted' | 'step'
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export const createClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )