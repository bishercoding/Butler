export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      absences: {
        Row: {
          booking_id: string
          choice: string | null
          chosen_at: string | null
          created_at: string
          from_date: string
          id: string
          replacement_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          choice?: string | null
          chosen_at?: string | null
          created_at?: string
          from_date: string
          id?: string
          replacement_id?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string
          choice?: string | null
          chosen_at?: string | null
          created_at?: string
          from_date?: string
          id?: string
          replacement_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "absences_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "absences_replacement_id_fkey"
            columns: ["replacement_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
        ]
      }
      addresses: {
        Row: {
          area: string
          block: string
          building: string
          created_at: string
          customer_id: string
          directions: string
          governorate: string
          id: string
          street: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area: string
          block: string
          building: string
          created_at?: string
          customer_id: string
          directions?: string
          governorate: string
          id?: string
          street: string
          updated_at?: string
        }
        Update: {
          area?: string
          block?: string
          building?: string
          created_at?: string
          customer_id?: string
          directions?: string
          governorate?: string
          id?: string
          street?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_dates: {
        Row: {
          butler_id: string
          created_at: string
          date: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          butler_id: string
          created_at?: string
          date: string
          reason?: string | null
        }
        Update: {
          butler_id?: string
          created_at?: string
          date?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blocked_dates_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_days: {
        Row: {
          booking_id: string
          butler_id: string
          date: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          butler_id: string
          date: string
          kind: string
        }
        Update: {
          booking_id?: string
          butler_id?: string
          date?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_days_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_days_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_tasks: {
        Row: {
          booking_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          task_id: string
        }
        Update: {
          booking_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_tasks_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_tasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          address: Json | null
          butler_id: string
          confirmed_at: string | null
          created_at: string
          customer_id: string
          free_cancel_hours: number
          hold_ends_at: string | null
          id: string
          notes: string
          number: string
          payment_status: string
          price_fils: number
          skipped_in_demo: boolean
          start_date: string
          start_time: string
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          butler_id: string
          confirmed_at?: string | null
          created_at?: string
          customer_id: string
          free_cancel_hours: number
          hold_ends_at?: string | null
          id?: string
          notes?: string
          number: string
          payment_status?: string
          price_fils: number
          skipped_in_demo?: boolean
          start_date: string
          start_time: string
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          address?: Json | null
          butler_id?: string
          confirmed_at?: string | null
          created_at?: string
          customer_id?: string
          free_cancel_hours?: number
          hold_ends_at?: string | null
          id?: string
          notes?: string
          number?: string
          payment_status?: string
          price_fils?: number
          skipped_in_demo?: boolean
          start_date?: string
          start_time?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      butler_tasks: {
        Row: {
          butler_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          butler_id: string
          task_id: string
        }
        Update: {
          butler_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "butler_tasks_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "butler_tasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      butlers: {
        Row: {
          active: boolean
          bio_ar: string
          bio_en: string
          company_phone: string | null
          created_at: string
          gender: string
          id: string
          languages: string[]
          name_ar: string
          name_en: string
          photo_path: string | null
          sort_order: number
          updated_at: string
          years_of_experience: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bio_ar: string
          bio_en: string
          company_phone?: string | null
          created_at?: string
          gender: string
          id: string
          languages: string[]
          name_ar: string
          name_en: string
          photo_path?: string | null
          sort_order?: number
          updated_at?: string
          years_of_experience: number
        }
        Update: {
          active?: boolean
          bio_ar?: string
          bio_en?: string
          company_phone?: string | null
          created_at?: string
          gender?: string
          id?: string
          languages?: string[]
          name_ar?: string
          name_en?: string
          photo_path?: string | null
          sort_order?: number
          updated_at?: string
          years_of_experience?: number
        }
        Relationships: []
      }
      cars: {
        Row: {
          butler_id: string | null
          created_at: string
          id: string
          insurance_ends_on: string | null
          plate_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          butler_id?: string | null
          created_at?: string
          id?: string
          insurance_ends_on?: string | null
          plate_number: string
          updated_at?: string
        }
        Update: {
          butler_id?: string | null
          created_at?: string
          id?: string
          insurance_ends_on?: string | null
          plate_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cars_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: true
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          id: string
          language: string
          name: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          language?: string
          name: string
          phone: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string
          name?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      id_checks: {
        Row: {
          back_path: string | null
          checked_at: string | null
          checked_by: string | null
          created_at: string
          customer_id: string
          front_path: string | null
          id: string
          reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          back_path?: string | null
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          customer_id: string
          front_path?: string | null
          id?: string
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          back_path?: string | null
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          customer_id?: string
          front_path?: string | null
          id?: string
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "id_checks_checked_by_fkey"
            columns: ["checked_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "id_checks_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      overtime: {
        Row: {
          booking_id: string
          created_at: string
          date: string
          hours: number
          price_fils: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          date: string
          hours: number
          price_fils: number
          updated_at?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          date?: string
          hours?: number
          price_fils?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "overtime_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          author_ar: string
          author_en: string
          booking_id: string | null
          butler_id: string
          comment_ar: string
          comment_en: string
          created_at: string
          hidden: boolean
          id: string
          stars: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_ar: string
          author_en: string
          booking_id?: string | null
          butler_id: string
          comment_ar?: string
          comment_en?: string
          created_at?: string
          hidden?: boolean
          id?: string
          stars: number
          updated_at?: string
        }
        Update: {
          author_ar?: string
          author_en?: string
          booking_id?: string | null
          butler_id?: string
          comment_ar?: string
          comment_en?: string
          created_at?: string
          hidden?: boolean
          id?: string
          stars?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_butler_id_fkey"
            columns: ["butler_id"]
            isOneToOne: false
            referencedRelation: "butlers"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          created_at: string
          day_price_fils: number
          demo_mode: boolean
          free_cancel_hours: number
          hold_minutes: number
          id: boolean
          max_days_ahead: number
          min_hours_before_start: number
          office_phone: string | null
          overtime_hour_fils: number
          prices_are_samples: boolean
          start_times: string[]
          updated_at: string
          week_price_fils: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_price_fils: number
          demo_mode?: boolean
          free_cancel_hours: number
          hold_minutes: number
          id?: boolean
          max_days_ahead: number
          min_hours_before_start: number
          office_phone?: string | null
          overtime_hour_fils: number
          prices_are_samples?: boolean
          start_times: string[]
          updated_at?: string
          week_price_fils: number
        }
        Update: {
          created_at?: string
          day_price_fils?: number
          demo_mode?: boolean
          free_cancel_hours?: number
          hold_minutes?: number
          id?: boolean
          max_days_ahead?: number
          min_hours_before_start?: number
          office_phone?: string | null
          overtime_hour_fils?: number
          prices_are_samples?: boolean
          start_times?: string[]
          updated_at?: string
          week_price_fils?: number
        }
        Relationships: []
      }
      staff: {
        Row: {
          created_at: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          created_at: string
          id: string
          name_ar: string
          name_en: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          name_ar: string
          name_en: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name_ar?: string
          name_en?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_review: {
        Args: { p_comment: string; p_id: string; p_stars: number }
        Returns: Json
      }
      busy_days: {
        Args: Record<PropertyKey, never>
        Returns: {
          butler_id: string
          date: string
          kind: string
        }[]
      }
      cancel_booking: { Args: { p_id: string }; Returns: Json }
      choose_after_absence: {
        Args: {
          p_butler: string
          p_choice: string
          p_id: string
          p_start: string
        }
        Returns: Json
      }
      confirm_booking: {
        Args: {
          p_address: Json
          p_id: string
          p_notes: string
          p_tasks: string[]
          p_time: string
        }
        Returns: Json
      }
      demo_decide_id: { Args: { p_status: string }; Returns: undefined }
      demo_finish_booking: { Args: { p_id: string }; Returns: Json }
      hold_dates: {
        Args: {
          p_butler: string
          p_start: string
          p_time: string
          p_type: string
        }
        Returns: Json
      }
      my_account: { Args: Record<PropertyKey, never>; Returns: Json }
      my_bookings: { Args: Record<PropertyKey, never>; Returns: Json }
      office_bookings: { Args: Record<PropertyKey, never>; Returns: Json }
      office_cancel_booking: { Args: { p_id: string }; Returns: Json }
      office_decide_id: {
        Args: { p_customer: string; p_reason: string; p_status: string }
        Returns: undefined
      }
      office_hide_review: {
        Args: { p_hidden: boolean; p_id: string }
        Returns: undefined
      }
      office_mark_absent: {
        Args: { p_from: string; p_id: string }
        Returns: Json
      }
      office_people: { Args: Record<PropertyKey, never>; Returns: Json }
      office_save_butler: { Args: { p: Json; p_id: string }; Returns: string }
      office_save_overtime: {
        Args: { p_date: string; p_hours: number; p_id: string }
        Returns: Json
      }
      office_save_settings: { Args: { p: Json }; Returns: undefined }
      office_set_day_off: {
        Args: {
          p_butler: string
          p_date: string
          p_off: boolean
          p_reason: string
        }
        Returns: Json
      }
      release_hold: { Args: Record<PropertyKey, never>; Returns: undefined }
      replacements: { Args: { p_id: string }; Returns: string[] }
      save_customer: {
        Args: { p_language: string; p_name: string; p_phone: string }
        Returns: undefined
      }
      send_sample_id: { Args: Record<PropertyKey, never>; Returns: undefined }
      use_assistant: { Args: { p_visitor: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
