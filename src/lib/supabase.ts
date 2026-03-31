import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface Plugin {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon_url: string | null;
  status: "draft" | "published";
  created_at: string;
}

export interface PluginVersion {
  id: string;
  plugin_id: string;
  version: string;
  release_notes: string | null;
  file_url: string;
  file_type: string;
  created_at: string;
}

export interface PluginDoc {
  id: string;
  plugin_id: string;
  installation_md: string | null;
  usage_md: string | null;
}
