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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      counsellors: {
        Row: {
          active: boolean
          campus_id: number | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          active?: boolean
          campus_id?: number | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          campus_id?: number | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          amount: number | null
          assigned_campus_id: number | null
          assigned_campus_name: string | null
          assigned_city: string | null
          assigned_counsellor_id: string | null
          class_10_cgpa: string | null
          class_10_percentage: string | null
          class_10_year: string | null
          class_12_percentage: string | null
          class_12_stream: string | null
          class_12_year: string | null
          coupon_code: string | null
          created_at: string
          email: string | null
          full_name: string
          highest_qualification: string | null
          id: string
          last_registered_at: string | null
          lead_source_category: string | null
          paid_at: string | null
          parent_name: string | null
          parent_phone: string | null
          parent_relation: string | null
          payment_status: string | null
          phone: string
          preferred_city_1: string | null
          preferred_city_2: string | null
          program: string
          registration_attempts: number | null
          state: string
          sunstone_pushed_at: string | null
          sunstone_status: string | null
          sunstone_user_id: string | null
          updated_at: string
          user_city: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          year_of_qualification: string | null
        }
        Insert: {
          amount?: number | null
          assigned_campus_id?: number | null
          assigned_campus_name?: string | null
          assigned_city?: string | null
          assigned_counsellor_id?: string | null
          class_10_cgpa?: string | null
          class_10_percentage?: string | null
          class_10_year?: string | null
          class_12_percentage?: string | null
          class_12_stream?: string | null
          class_12_year?: string | null
          coupon_code?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          highest_qualification?: string | null
          id?: string
          last_registered_at?: string | null
          lead_source_category?: string | null
          paid_at?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          parent_relation?: string | null
          payment_status?: string | null
          phone: string
          preferred_city_1?: string | null
          preferred_city_2?: string | null
          program: string
          registration_attempts?: number | null
          state: string
          sunstone_pushed_at?: string | null
          sunstone_status?: string | null
          sunstone_user_id?: string | null
          updated_at?: string
          user_city?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          year_of_qualification?: string | null
        }
        Update: {
          amount?: number | null
          assigned_campus_id?: number | null
          assigned_campus_name?: string | null
          assigned_city?: string | null
          assigned_counsellor_id?: string | null
          class_10_cgpa?: string | null
          class_10_percentage?: string | null
          class_10_year?: string | null
          class_12_percentage?: string | null
          class_12_stream?: string | null
          class_12_year?: string | null
          coupon_code?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          highest_qualification?: string | null
          id?: string
          last_registered_at?: string | null
          lead_source_category?: string | null
          paid_at?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          parent_relation?: string | null
          payment_status?: string | null
          phone?: string
          preferred_city_1?: string | null
          preferred_city_2?: string | null
          program?: string
          registration_attempts?: number | null
          state?: string
          sunstone_pushed_at?: string | null
          sunstone_status?: string | null
          sunstone_user_id?: string | null
          updated_at?: string
          user_city?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          year_of_qualification?: string | null
        }
        Relationships: []
      }
      private_config: {
        Row: {
          key: string
          updated_at: string
          value: string | null
        }
        Insert: {
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
