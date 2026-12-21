import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface ProjectDraft {
  id: string;
  title: string;
  location: string;
  serviceId: string;
  description: string;
}

interface DraftRow {
  id: string;
  title: string;
  location: string;
  service_id: string;
  description: string;
}

let client: SupabaseClient | undefined;

export function getDashboardClient() {
  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    );
  }
  return client;
}

export async function checkMembership(userId: string) {
  const { data, error } = await getDashboardClient()
    .from("project_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function readSharedDrafts(): Promise<ProjectDraft[]> {
  const { data, error } = await getDashboardClient()
    .from("project_drafts")
    .select("id,title,location,service_id,description")
    .order("created_at", { ascending: true })
    .returns<DraftRow[]>();
  if (error) throw error;
  return data.map(({ service_id, ...draft }) => ({
    ...draft,
    serviceId: service_id,
  }));
}

export async function writeSharedDraft(draft: ProjectDraft) {
  const { serviceId, ...fields } = draft;
  const { error } = await getDashboardClient()
    .from("project_drafts")
    .upsert({ ...fields, service_id: serviceId })
    .select("id")
    .single();
  if (error) throw error;
}
