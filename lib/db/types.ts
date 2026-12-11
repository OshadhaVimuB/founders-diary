// This file was auto-generated. Do not edit.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      board_configs: {
        Row: {
          created_at: string
          entry_id: string
          id: string
          owner_id: string
          seats: string[] | null
          strictness: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          entry_id: string
          id?: string
          owner_id?: string
          seats?: string[] | null
          strictness?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          id?: string
          owner_id?: string
          seats?: string[] | null
          strictness?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_configs_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: true
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
      }
      board_reports: {
        Row: {
          chair_summary: string | null
          created_at: string
          dimension_scores: Json | null
          experiment: string | null
          id: string
          meeting_id: string | null
          overall_score: number | null
          owner_id: string
          recommendations: Json | null
          riskiest_assumption: string | null
          seat_scores: Json | null
          updated_at: string
          verdict: string | null
          version_id: string
        }
        Insert: {
          chair_summary?: string | null
          created_at?: string
          dimension_scores?: Json | null
          experiment?: string | null
          id?: string
          meeting_id?: string | null
          overall_score?: number | null
          owner_id?: string
          recommendations?: Json | null
          riskiest_assumption?: string | null
          seat_scores?: Json | null
          updated_at?: string
          verdict?: string | null
          version_id: string
        }
        Update: {
          chair_summary?: string | null
          created_at?: string
          dimension_scores?: Json | null
          experiment?: string | null
          id?: string
          meeting_id?: string | null
          overall_score?: number | null
          owner_id?: string
          recommendations?: Json | null
          riskiest_assumption?: string | null
          seat_scores?: Json | null
          updated_at?: string
          verdict?: string | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_reports_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "board_reports_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "proposal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string
          finding_id: string
          founder_argument: string
          id: string
          outcome: string | null
          owner_id: string
          seat_id: string | null
          seat_response: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          finding_id: string
          founder_argument: string
          id?: string
          outcome?: string | null
          owner_id?: string
          seat_id?: string | null
          seat_response?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          finding_id?: string
          founder_argument?: string
          id?: string
          outcome?: string | null
          owner_id?: string
          seat_id?: string | null
          seat_response?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenges_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          checked_in_version_id: string | null
          created_at: string
          entry_id: string
          id: string
          owner_id: string
          recommendation_id: string | null
          status: string
          text: string
          updated_at: string
        }
        Insert: {
          checked_in_version_id?: string | null
          created_at?: string
          entry_id: string
          id?: string
          owner_id?: string
          recommendation_id?: string | null
          status?: string
          text: string
          updated_at?: string
        }
        Update: {
          checked_in_version_id?: string | null
          created_at?: string
          entry_id?: string
          id?: string
          owner_id?: string
          recommendation_id?: string | null
          status?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
      }
      debate_messages: {
        Row: {
          author_type: string | null
          content: string
          created_at: string
          id: string
          kind: string | null
          meeting_id: string
          mentions: string[] | null
          owner_id: string
          reaction: string | null
          reply_to_id: string | null
          score_changes: Json | null
          seat_id: string | null
          seq: number
          topic: string | null
          turn: number | null
          updated_at: string
          version_id: string | null
        }
        Insert: {
          author_type?: string | null
          content: string
          created_at?: string
          id?: string
          kind?: string | null
          meeting_id: string
          mentions?: string[] | null
          owner_id?: string
          reaction?: string | null
          reply_to_id?: string | null
          score_changes?: Json | null
          seat_id?: string | null
          seq?: never
          topic?: string | null
          turn?: number | null
          updated_at?: string
          version_id?: string | null
        }
        Update: {
          author_type?: string | null
          content?: string
          created_at?: string
          id?: string
          kind?: string | null
          meeting_id?: string
          mentions?: string[] | null
          owner_id?: string
          reaction?: string | null
          reply_to_id?: string | null
          score_changes?: Json | null
          seat_id?: string | null
          seq?: never
          topic?: string | null
          turn?: number | null
          updated_at?: string
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "debate_messages_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      entries: {
        Row: {
          category: string | null
          context_form: Json | null
          created_at: string
          current_version_id: string | null
          id: string
          owner_id: string
          stage: string | null
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          context_form?: Json | null
          created_at?: string
          current_version_id?: string | null
          id?: string
          owner_id?: string
          stage?: string | null
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          context_form?: Json | null
          created_at?: string
          current_version_id?: string | null
          id?: string
          owner_id?: string
          stage?: string | null
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      findings: {
        Row: {
          confidence: string | null
          created_at: string
          evidence: Json | null
          id: string
          owner_id: string
          rating: string | null
          report_id: string
          seat_id: string | null
          text: string
          type: string | null
          updated_at: string
        }
        Insert: {
          confidence?: string | null
          created_at?: string
          evidence?: Json | null
          id?: string
          owner_id?: string
          rating?: string | null
          report_id: string
          seat_id?: string | null
          text: string
          type?: string | null
          updated_at?: string
        }
        Update: {
          confidence?: string | null
          created_at?: string
          evidence?: Json | null
          id?: string
          owner_id?: string
          rating?: string | null
          report_id?: string
          seat_id?: string | null
          text?: string
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "findings_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "board_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_cards: {
        Row: {
          archetype: string | null
          avatar_key: string | null
          badges: string[] | null
          created_at: string
          favourite_seat: string | null
          founder_number: number | null
          id: string
          image_key: string | null
          is_public: boolean
          kryptonite: string | null
          owner_id: string
          rarity: string | null
          seed: string | null
          signature_move: string | null
          stats: Json | null
          theme: string | null
          toughest_seat: string | null
          updated_at: string
          visible_fields: string[] | null
        }
        Insert: {
          archetype?: string | null
          avatar_key?: string | null
          badges?: string[] | null
          created_at?: string
          favourite_seat?: string | null
          founder_number?: number | null
          id?: string
          image_key?: string | null
          is_public?: boolean
          kryptonite?: string | null
          owner_id?: string
          rarity?: string | null
          seed?: string | null
          signature_move?: string | null
          stats?: Json | null
          theme?: string | null
          toughest_seat?: string | null
          updated_at?: string
          visible_fields?: string[] | null
        }
        Update: {
          archetype?: string | null
          avatar_key?: string | null
          badges?: string[] | null
          created_at?: string
          favourite_seat?: string | null
          founder_number?: number | null
          id?: string
          image_key?: string | null
          is_public?: boolean
          kryptonite?: string | null
          owner_id?: string
          rarity?: string | null
          seed?: string | null
          signature_move?: string | null
          stats?: Json | null
          theme?: string | null
          toughest_seat?: string | null
          updated_at?: string
          visible_fields?: string[] | null
        }
        Relationships: []
      }
      founder_profiles: {
        Row: {
          archetype: string | null
          background: string | null
          blind_spots: Json | null
          business_model: string | null
          company_stage: string | null
          created_at: string
          default_strictness: string | null
          detail_level: string | null
          experience_years: number | null
          goals: string[] | null
          id: string
          is_repeat_founder: boolean | null
          jargon_level: string | null
          main_challenge: string | null
          name: string | null
          onboarding_completed: boolean
          owner_id: string
          recommended_seats: string[] | null
          recurring_risks: string[] | null
          regions: string[] | null
          role: string | null
          sector: string | null
          strengths: string[] | null
          success_definition: string | null
          summary: string | null
          team_roles_covered: string[] | null
          team_size: number | null
          updated_at: string
        }
        Insert: {
          archetype?: string | null
          background?: string | null
          blind_spots?: Json | null
          business_model?: string | null
          company_stage?: string | null
          created_at?: string
          default_strictness?: string | null
          detail_level?: string | null
          experience_years?: number | null
          goals?: string[] | null
          id?: string
          is_repeat_founder?: boolean | null
          jargon_level?: string | null
          main_challenge?: string | null
          name?: string | null
          onboarding_completed?: boolean
          owner_id?: string
          recommended_seats?: string[] | null
          recurring_risks?: string[] | null
          regions?: string[] | null
          role?: string | null
          sector?: string | null
          strengths?: string[] | null
          success_definition?: string | null
          summary?: string | null
          team_roles_covered?: string[] | null
          team_size?: number | null
          updated_at?: string
        }
        Update: {
          archetype?: string | null
          background?: string | null
          blind_spots?: Json | null
          business_model?: string | null
          company_stage?: string | null
          created_at?: string
          default_strictness?: string | null
          detail_level?: string | null
          experience_years?: number | null
          goals?: string[] | null
          id?: string
          is_repeat_founder?: boolean | null
          jargon_level?: string | null
          main_challenge?: string | null
          name?: string | null
          onboarding_completed?: boolean
          owner_id?: string
          recommended_seats?: string[] | null
          recurring_risks?: string[] | null
          regions?: string[] | null
          role?: string | null
          sector?: string | null
          strengths?: string[] | null
          success_definition?: string | null
          summary?: string | null
          team_roles_covered?: string[] | null
          team_size?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      learned_rules: {
        Row: {
          category: string | null
          created_at: string
          id: string
          owner_id: string
          rule_text: string
          seat_id: string
          source_type: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          rule_text: string
          seat_id: string
          source_type?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          rule_text?: string
          seat_id?: string
          source_type?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meetings: {
        Row: {
          agenda: Json | null
          brief: Json | null
          created_at: string
          current_speaker: string | null
          entry_id: string | null
          error: string | null
          founder_interjections: number
          id: string
          last_step_at: string | null
          lease_until: string | null
          mode: string | null
          model_calls: number | null
          next_topic: string | null
          owner_id: string
          reveal_end: string | null
          run_state: Json | null
          stage: string | null
          state: string | null
          step_count: number
          tokens_in: number | null
          tokens_out: number | null
          updated_at: string
          version_id: string
          wait_until: string | null
        }
        Insert: {
          agenda?: Json | null
          brief?: Json | null
          created_at?: string
          current_speaker?: string | null
          entry_id?: string | null
          error?: string | null
          founder_interjections?: number
          id?: string
          last_step_at?: string | null
          lease_until?: string | null
          mode?: string | null
          model_calls?: number | null
          next_topic?: string | null
          owner_id?: string
          reveal_end?: string | null
          run_state?: Json | null
          stage?: string | null
          state?: string | null
          step_count?: number
          tokens_in?: number | null
          tokens_out?: number | null
          updated_at?: string
          version_id: string
          wait_until?: string | null
        }
        Update: {
          agenda?: Json | null
          brief?: Json | null
          created_at?: string
          current_speaker?: string | null
          entry_id?: string | null
          error?: string | null
          founder_interjections?: number
          id?: string
          last_step_at?: string | null
          lease_until?: string | null
          mode?: string | null
          model_calls?: number | null
          next_topic?: string | null
          owner_id?: string
          reveal_end?: string | null
          run_state?: Json | null
          stage?: string | null
          state?: string | null
          step_count?: number
          tokens_in?: number | null
          tokens_out?: number | null
          updated_at?: string
          version_id?: string
          wait_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "proposal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      memory_chunks: {
        Row: {
          created_at: string
          embedding: string | null
          id: string
          owner_id: string
          source_id: string | null
          source_type: string
          text: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          embedding?: string | null
          id?: string
          owner_id?: string
          source_id?: string | null
          source_type: string
          text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          embedding?: string | null
          id?: string
          owner_id?: string
          source_id?: string | null
          source_type?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "memory_chunks_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_changes: {
        Row: {
          created_at: string
          field: string
          id: string
          new_value: string | null
          old_value: string | null
          owner_id: string
          source: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          field: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          owner_id?: string
          source?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          field?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          owner_id?: string
          source?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      proposal_versions: {
        Row: {
          created_at: string
          diff_from_previous: Json | null
          entry_id: string
          extracted_text: string | null
          file_name: string | null
          gaps: Json | null
          id: string
          owner_id: string
          rich_text: string | null
          s3_key: string | null
          sections: Json | null
          source_type: string | null
          summary: string | null
          updated_at: string
          version_number: number
          word_count: number | null
        }
        Insert: {
          created_at?: string
          diff_from_previous?: Json | null
          entry_id: string
          extracted_text?: string | null
          file_name?: string | null
          gaps?: Json | null
          id?: string
          owner_id?: string
          rich_text?: string | null
          s3_key?: string | null
          sections?: Json | null
          source_type?: string | null
          summary?: string | null
          updated_at?: string
          version_number: number
          word_count?: number | null
        }
        Update: {
          created_at?: string
          diff_from_previous?: Json | null
          entry_id?: string
          extracted_text?: string | null
          file_name?: string | null
          gaps?: Json | null
          id?: string
          owner_id?: string
          rich_text?: string | null
          s3_key?: string | null
          sections?: Json | null
          source_type?: string | null
          summary?: string | null
          updated_at?: string
          version_number?: number
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_versions_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
        ]
      }
      seat_reviews: {
        Row: {
          created_at: string
          id: string
          initial_scores: Json | null
          issues: Json | null
          meeting_id: string | null
          owner_id: string
          questions: Json | null
          recommendations: Json | null
          risks: Json | null
          scores: Json | null
          seat_id: string
          summary: string | null
          swot: Json | null
          updated_at: string
          version_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          initial_scores?: Json | null
          issues?: Json | null
          meeting_id?: string | null
          owner_id?: string
          questions?: Json | null
          recommendations?: Json | null
          risks?: Json | null
          scores?: Json | null
          seat_id: string
          summary?: string | null
          swot?: Json | null
          updated_at?: string
          version_id: string
        }
        Update: {
          created_at?: string
          id?: string
          initial_scores?: Json | null
          issues?: Json | null
          meeting_id?: string | null
          owner_id?: string
          questions?: Json | null
          recommendations?: Json | null
          risks?: Json | null
          scores?: Json | null
          seat_id?: string
          summary?: string | null
          swot?: Json | null
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seat_reviews_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seat_reviews_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "proposal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          created_at: string
          decision: string | null
          id: string
          meeting_id: string | null
          owner_id: string
          reason: string | null
          seat_id: string
          updated_at: string
          version_id: string
        }
        Insert: {
          created_at?: string
          decision?: string | null
          id?: string
          meeting_id?: string | null
          owner_id?: string
          reason?: string | null
          seat_id: string
          updated_at?: string
          version_id: string
        }
        Update: {
          created_at?: string
          decision?: string | null
          id?: string
          meeting_id?: string | null
          owner_id?: string
          reason?: string | null
          seat_id?: string
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "proposal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      match_memories: {
        Args: {
          p_entry: string
          p_k?: number
          p_min_similarity?: number
          p_owner: string
          p_query: string
        }
        Returns: {
          id: string
          similarity: number
          source_id: string
          text: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalAmplify">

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
