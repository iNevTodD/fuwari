import { createClient } from "@/utils/supabase/client";
import { Settings } from "@/types/Settings";

export const getSettings = async (): Promise<Settings | null> => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const saveSettings = async (
  settings: Omit<Settings, "user_id">,
): Promise<void> => {
  const supabase = createClient();
  const { error } = await supabase.from("settings").upsert(settings);
  if (error) throw error;
};
