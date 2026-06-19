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
          user_id: string;
          main_category: string;
          sub_category: string;
          color_code: string;
          symbol: string | null;
          is_active: boolean;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          user_id?: string;
          main_category: string;
          sub_category: string;
          color_code?: string;
          symbol?: string | null;
          is_active?: boolean;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          user_id?: string;
          main_category?: string;
          sub_category?: string;
          color_code?: string;
          symbol?: string | null;
          is_active?: boolean;
          created_at?: string | null;
        };
        Relationships: [];
      };
      schedules: {
        Row: {
          id: number;
          user_id: string;
          group_id: number | null;
          title: string;
          description: string | null;
          start_time: string;
          end_time: string;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          user_id?: string;
          group_id?: number | null;
          title: string;
          description?: string | null;
          start_time: string;
          end_time: string;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          user_id?: string;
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
          user_id: string;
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
          user_id?: string;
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
          user_id?: string;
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
      memos: {
        Row: {
          id: number;
          user_id: string;
          type: "text" | "image";
          body: string | null;
          image_path: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: number;
          user_id?: string;
          type: "text" | "image";
          body?: string | null;
          image_path?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: number;
          user_id?: string;
          type?: "text" | "image";
          body?: string | null;
          image_path?: string | null;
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
