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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          organization_id: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          organization_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          end_date: string | null
          goal_amount: number | null
          id: string
          name: string
          organization_id: string
          start_date: string
          status: Database["public"]["Enums"]["campaign_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          currency: string
          description?: string | null
          end_date?: string | null
          goal_amount?: number | null
          id?: string
          name: string
          organization_id: string
          start_date: string
          status?: Database["public"]["Enums"]["campaign_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          end_date?: string | null
          goal_amount?: number | null
          id?: string
          name?: string
          organization_id?: string
          start_date?: string
          status?: Database["public"]["Enums"]["campaign_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          campaign_id: string
          contributor_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          notes: string | null
          organization_id: string
          pledged_amount: number
          status: Database["public"]["Enums"]["commitment_status"]
          updated_at: string
        }
        Insert: {
          campaign_id: string
          contributor_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          notes?: string | null
          organization_id: string
          pledged_amount: number
          status?: Database["public"]["Enums"]["commitment_status"]
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          contributor_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          notes?: string | null
          organization_id?: string
          pledged_amount?: number
          status?: Database["public"]["Enums"]["commitment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_progress"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "commitments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributor_summary"
            referencedColumns: ["contributor_id"]
          },
          {
            foreignKeyName: "commitments_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contributor_types: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_system: boolean
          name: string
          organization_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contributor_types_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contributors: {
        Row: {
          address: string | null
          contributor_type_id: string
          created_at: string
          created_by: string | null
          display_name: string
          email: string | null
          first_name: string | null
          id: string
          is_active: boolean
          is_anonymous: boolean
          last_name: string | null
          notes: string | null
          organization_id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          contributor_type_id: string
          created_at?: string
          created_by?: string | null
          display_name: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean
          is_anonymous?: boolean
          last_name?: string | null
          notes?: string | null
          organization_id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contributor_type_id?: string
          created_at?: string
          created_by?: string | null
          display_name?: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean
          is_anonymous?: boolean
          last_name?: string | null
          notes?: string | null
          organization_id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contributors_contributor_type_id_fkey"
            columns: ["contributor_type_id"]
            isOneToOne: false
            referencedRelation: "contributor_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contributors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_queue: {
        Row: {
          attempt_count: number
          channel: Database["public"]["Enums"]["notification_channel"]
          contributor_id: string | null
          created_at: string
          error_message: string | null
          id: string
          last_attempted_at: string | null
          organization_id: string
          recipient_phone: string
          related_transaction_id: string | null
          rendered_message: string
          scheduled_for: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          template_id: string | null
        }
        Insert: {
          attempt_count?: number
          channel: Database["public"]["Enums"]["notification_channel"]
          contributor_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          last_attempted_at?: string | null
          organization_id: string
          recipient_phone: string
          related_transaction_id?: string | null
          rendered_message: string
          scheduled_for?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          template_id?: string | null
        }
        Update: {
          attempt_count?: number
          channel?: Database["public"]["Enums"]["notification_channel"]
          contributor_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          last_attempted_at?: string | null
          organization_id?: string
          recipient_phone?: string
          related_transaction_id?: string | null
          rendered_message?: string
          scheduled_for?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_queue_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributor_summary"
            referencedColumns: ["contributor_id"]
          },
          {
            foreignKeyName: "notification_queue_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_queue_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_queue_related_transaction_id_fkey"
            columns: ["related_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_queue_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "notification_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_templates: {
        Row: {
          body: string
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          event_type: string | null
          id: string
          is_active: boolean
          name: string
          organization_id: string
          updated_at: string
        }
        Insert: {
          body: string
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          event_type?: string | null
          id?: string
          is_active?: boolean
          name: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          body?: string
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          event_type?: string | null
          id?: string
          is_active?: boolean
          name?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_settings: {
        Row: {
          created_at: string
          default_currency: string
          fiscal_year_start_month: number
          organization_id: string
          receipt_prefix: string
          receipt_sequence: number
          sms_provider: Json
          updated_at: string
          whatsapp_provider: Json
        }
        Insert: {
          created_at?: string
          default_currency?: string
          fiscal_year_start_month?: number
          organization_id: string
          receipt_prefix?: string
          receipt_sequence?: number
          sms_provider?: Json
          updated_at?: string
          whatsapp_provider?: Json
        }
        Update: {
          created_at?: string
          default_currency?: string
          fiscal_year_start_month?: number
          organization_id?: string
          receipt_prefix?: string
          receipt_sequence?: number
          sms_provider?: Json
          updated_at?: string
          whatsapp_provider?: Json
        }
        Relationships: [
          {
            foreignKeyName: "organization_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_users: {
        Row: {
          created_at: string
          first_name: string
          id: string
          invited_at: string
          invited_by: string | null
          is_active: boolean
          joined_at: string | null
          last_name: string
          organization_id: string
          role: Database["public"]["Enums"]["organization_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          first_name: string
          id?: string
          invited_at?: string
          invited_by?: string | null
          is_active?: boolean
          joined_at?: string | null
          last_name: string
          organization_id: string
          role?: Database["public"]["Enums"]["organization_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          first_name?: string
          id?: string
          invited_at?: string
          invited_by?: string | null
          is_active?: boolean
          joined_at?: string | null
          last_name?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["organization_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          branding: Json
          contact_email: string
          contact_phone: string | null
          created_at: string
          created_by: string | null
          currency: string
          id: string
          name: string
          slug: string
          status: Database["public"]["Enums"]["organization_status"]
          subscription_plan: string
          subscription_status: string
          timezone: string
          updated_at: string
        }
        Insert: {
          branding?: Json
          contact_email: string
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          name: string
          slug: string
          status?: Database["public"]["Enums"]["organization_status"]
          subscription_plan?: string
          subscription_status?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          branding?: Json
          contact_email?: string
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          name?: string
          slug?: string
          status?: Database["public"]["Enums"]["organization_status"]
          subscription_plan?: string
          subscription_status?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "platform_users"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          default_contributor_types: Json
          default_notification_templates: Json
          id: boolean
          updated_at: string
        }
        Insert: {
          default_contributor_types?: Json
          default_notification_templates?: Json
          id?: boolean
          updated_at?: string
        }
        Update: {
          default_contributor_types?: Json
          default_notification_templates?: Json
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      platform_users: {
        Row: {
          created_at: string
          first_name: string
          id: string
          is_active: boolean
          last_name: string
          role: Database["public"]["Enums"]["platform_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          first_name: string
          id: string
          is_active?: boolean
          last_name: string
          role?: Database["public"]["Enums"]["platform_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          first_name?: string
          id?: string
          is_active?: boolean
          last_name?: string
          role?: Database["public"]["Enums"]["platform_role"]
          updated_at?: string
        }
        Relationships: []
      }
      receipts: {
        Row: {
          created_at: string
          id: string
          issued_at: string
          organization_id: string
          receipt_number: string
          transaction_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          issued_at?: string
          organization_id: string
          receipt_number: string
          transaction_id: string
        }
        Update: {
          created_at?: string
          id?: string
          issued_at?: string
          organization_id?: string
          receipt_number?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receipts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          campaign_id: string
          commitment_id: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          contributor_id: string
          created_at: string
          currency: string
          id: string
          notes: string | null
          organization_id: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          recorded_by: string | null
          reference_transaction_id: string | null
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          transaction_date: string
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        Insert: {
          amount: number
          campaign_id: string
          commitment_id?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          contributor_id: string
          created_at?: string
          currency: string
          id?: string
          notes?: string | null
          organization_id: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          recorded_by?: string | null
          reference_transaction_id?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_date?: string
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Update: {
          amount?: number
          campaign_id?: string
          commitment_id?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          contributor_id?: string
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          organization_id?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          recorded_by?: string | null
          reference_transaction_id?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_date?: string
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_progress"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "transactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "commitment_progress"
            referencedColumns: ["commitment_id"]
          },
          {
            foreignKeyName: "transactions_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "commitments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributor_summary"
            referencedColumns: ["contributor_id"]
          },
          {
            foreignKeyName: "transactions_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_reference_transaction_id_fkey"
            columns: ["reference_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      campaign_progress: {
        Row: {
          campaign_id: string | null
          commitment_count: number | null
          confirmed_total: number | null
          contributor_count: number | null
          organization_id: string | null
          status: Database["public"]["Enums"]["campaign_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      commitment_progress: {
        Row: {
          campaign_id: string | null
          commitment_id: string | null
          confirmed_total: number | null
          contributor_id: string | null
          organization_id: string | null
          outstanding_balance: number | null
          pledged_amount: number | null
          status: Database["public"]["Enums"]["commitment_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "commitments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_progress"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "commitments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributor_summary"
            referencedColumns: ["contributor_id"]
          },
          {
            foreignKeyName: "commitments_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contributor_summary: {
        Row: {
          contributor_id: string | null
          organization_id: string | null
          total_confirmed: number | null
          total_outstanding: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contributors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      current_org_role: {
        Args: { p_org_id: string }
        Returns: Database["public"]["Enums"]["organization_role"]
      }
      current_platform_role: {
        Args: never
        Returns: Database["public"]["Enums"]["platform_role"]
      }
      generate_receipt_number: {
        Args: { p_organization_id: string }
        Returns: string
      }
      has_org_role: {
        Args: {
          p_org_id: string
          p_roles: Database["public"]["Enums"]["organization_role"][]
        }
        Returns: boolean
      }
      is_org_member: { Args: { p_org_id: string }; Returns: boolean }
      is_platform_user: { Args: never; Returns: boolean }
      log_audit_event: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_entity_id: string
          p_entity_type: string
          p_organization_id: string
        }
        Returns: string
      }
      render_notification_template: {
        Args: { p_body: string; p_values: Json }
        Returns: string
      }
    }
    Enums: {
      campaign_status: "draft" | "active" | "completed" | "cancelled"
      commitment_status: "active" | "completed" | "cancelled"
      notification_channel: "sms" | "whatsapp"
      notification_status: "pending" | "sent" | "failed" | "retrying"
      organization_role:
        | "administrator"
        | "finance_officer"
        | "data_entry_clerk"
        | "viewer"
      organization_status: "trial" | "active" | "suspended" | "cancelled"
      payment_method:
        | "cash"
        | "bank_transfer"
        | "card"
        | "mobile_money"
        | "cheque"
        | "other"
      platform_role: "platform_owner" | "platform_admin" | "platform_support"
      transaction_status: "pending" | "confirmed" | "rejected"
      transaction_type: "contribution" | "reversal" | "adjustment"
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
    Enums: {
      campaign_status: ["draft", "active", "completed", "cancelled"],
      commitment_status: ["active", "completed", "cancelled"],
      notification_channel: ["sms", "whatsapp"],
      notification_status: ["pending", "sent", "failed", "retrying"],
      organization_role: [
        "administrator",
        "finance_officer",
        "data_entry_clerk",
        "viewer",
      ],
      organization_status: ["trial", "active", "suspended", "cancelled"],
      payment_method: [
        "cash",
        "bank_transfer",
        "card",
        "mobile_money",
        "cheque",
        "other",
      ],
      platform_role: ["platform_owner", "platform_admin", "platform_support"],
      transaction_status: ["pending", "confirmed", "rejected"],
      transaction_type: ["contribution", "reversal", "adjustment"],
    },
  },
} as const
