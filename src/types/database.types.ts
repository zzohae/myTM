/**
 * DB schema types — see SETUP.md §4.3. Edit when schema changes.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      groups: {
        Row: {
          id: number;
          main_category: "개인" | "학교" | "회사";
          sub_category: string;
          color_code: string;
          symbol: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          main_category: "개인" | "학교" | "회사";
          sub_category: string;
          color_code?: string;
          symbol?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          main_category?: "개인" | "학교" | "회사";
          sub_category?: string;
          color_code?: string;
          symbol?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      schedules: {
        Row: {
          id: number;
          group_id: number | null;
          title: string;
          description: string | null;
          start_time: string;
          end_time: string;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          group_id?: number | null;
          title: string;
          description?: string | null;
          start_time: string;
          end_time: string;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          group_id?: number | null;
          title?: string;
          description?: string | null;
          start_time?: string;
          end_time?: string;
          created_at?: string | null;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: number;
          group_id: number | null;
          title: string;
          description: string | null;
          deadline: string;
          is_completed: boolean;
          completed_at: string | null;
          is_recurring: boolean;
          recurrence_type: "daily" | "weekly" | "monthly" | null;
          recurrence_days: number[] | null;
          recurrence_date: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          group_id?: number | null;
          title: string;
          description?: string | null;
          deadline: string;
          is_completed?: boolean;
          completed_at?: string | null;
          is_recurring?: boolean;
          recurrence_type?: "daily" | "weekly" | "monthly" | null;
          recurrence_days?: number[] | null;
          recurrence_date?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          group_id?: number | null;
          title?: string;
          description?: string | null;
          deadline?: string;
          is_completed?: boolean;
          completed_at?: string | null;
          is_recurring?: boolean;
          recurrence_type?: "daily" | "weekly" | "monthly" | null;
          recurrence_days?: number[] | null;
          recurrence_date?: number | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
