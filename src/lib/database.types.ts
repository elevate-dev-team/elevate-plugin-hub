export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      plugins: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          icon_url: string | null;
          status: "draft" | "published";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description: string;
          icon_url?: string | null;
          status?: "draft" | "published";
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          icon_url?: string | null;
          status?: "draft" | "published";
          created_at?: string;
        };
      };
      plugin_versions: {
        Row: {
          id: string;
          plugin_id: string;
          version: string;
          release_notes: string | null;
          file_url: string;
          file_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          plugin_id: string;
          version: string;
          release_notes?: string | null;
          file_url: string;
          file_type: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          plugin_id?: string;
          version?: string;
          release_notes?: string | null;
          file_url?: string;
          file_type?: string;
          created_at?: string;
        };
      };
      plugin_docs: {
        Row: {
          id: string;
          plugin_id: string;
          installation_md: string | null;
          usage_md: string | null;
        };
        Insert: {
          id?: string;
          plugin_id: string;
          installation_md?: string | null;
          usage_md?: string | null;
        };
        Update: {
          id?: string;
          plugin_id?: string;
          installation_md?: string | null;
          usage_md?: string | null;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
